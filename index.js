/**
 * Host half of @chaixy1/dsh-side-chat: creates forked or blank side conversations
 * (`origin: 'side'`), lists a parent's active side chats, silently archives
 * unused side chats on tab close, adds concise side-chat prompt guidance for
 * `origin: 'side'` sessions only, and shares the same operations between
 * owner-only HTTP routes and the `side_chat` agent tool.
 */

export const name = 'local-side-chat'

export const inject = [
  'sessionController',
  'sessionQuery',
  'sessions',
  'agents',
  'workspaceRegistry',
  'systemPrompt',
  'webServer',
]

const ROUTE_FORK = '/local-side-chat/fork'
const ROUTE_LIST = '/local-side-chat/list'
const ROUTE_ARCHIVE_UNUSED = '/local-side-chat/archive-unused'
const ROUTE_ARCHIVE = '/local-side-chat/archive'

const MAX_BODY_BYTES = 64 * 1024
const USAGE_EVENT_TYPES = new Set([
  'turn/start',
  'user/message',
  'command/run',
  'compaction/summary',
])

const NO_STARTED_TURN = Symbol('local-side-chat:no-started-turn')

class SideChatError extends Error {
  constructor(code, message, status = 400) {
    super(message)
    this.name = 'SideChatError'
    this.code = code
    this.status = status
  }
}

function sendJson(res, status, payload) {
  res.statusCode = status
  res.setHeader('content-type', 'application/json; charset=utf-8')
  res.setHeader('cache-control', 'no-store')
  res.end(JSON.stringify(payload))
}

function sendMethodNotAllowed(res, allow) {
  res.statusCode = 405
  res.setHeader('allow', allow)
  res.end()
}

async function readJsonBody(req) {
  const contentType = String(req.headers['content-type'] ?? '').split(';', 1)[0].trim().toLowerCase()
  if (contentType !== 'application/json') {
    throw new SideChatError('unsupported-media-type', 'Content-Type must be application/json', 415)
  }
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.byteLength
    if (size > MAX_BODY_BYTES) {
      req.resume()
      throw new SideChatError('payload-too-large', 'Request body is too large', 413)
    }
    chunks.push(chunk)
  }
  const text = Buffer.concat(chunks, size).toString('utf8')
  let parsed
  try {
    parsed = JSON.parse(text)
  } catch {
    throw new SideChatError('bad-request', 'Request body must be valid JSON', 400)
  }
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new SideChatError('bad-request', 'Request body must be a JSON object', 400)
  }
  return parsed
}

function normalizeTitlePrefix(raw) {
  if (typeof raw !== 'string') return 'Side chat'
  const trimmed = raw.trim().replace(/\s+/g, ' ').slice(0, 60)
  return trimmed.length > 0 ? trimmed : 'Side chat'
}

function extractError(error) {
  if (error instanceof SideChatError) {
    return { status: error.status, code: error.code, message: error.message }
  }
  const code = typeof error?.code === 'string' ? error.code : 'side-chat/internal'
  const message = error instanceof Error ? error.message : String(error)
  const status = code === 'session/not-found' ? 404
    : code.startsWith('gateway/bad-request') || code.startsWith('side-chat/') ? 400
    : 500
  return { status, code, message }
}

function resolveMessageCutSeq(stored, messageId) {
  let index = -1
  for (let i = stored.length - 1; i >= 0; i -= 1) {
    const ev = stored[i]
    if (ev.type === 'assistant/message' && ev.data?.message?.id === messageId) {
      index = i
      break
    }
    if (ev.type === 'user/message' && ev.data?.id === messageId) {
      index = i
      break
    }
  }
  if (index === -1) return undefined

  let cutSeq = stored[index].seq
  // For an assistant message whose step/turn closed immediately afterwards,
  // include the closing step/end and turn/end so the child log stays clean.
  if (stored[index].type === 'assistant/message') {
    for (let i = index + 1; i < stored.length; i += 1) {
      const next = stored[i]
      if (
        next.type === 'turn/start'
        || next.type === 'step/start'
        || next.type === 'user/message'
        || next.type === 'assistant/message'
        || next.type === 'tool/call'
        || next.type === 'agent/inbox/spliced'
      ) {
        break
      }
      if (next.type === 'step/end' || next.type === 'turn/end') {
        cutSeq = next.seq
        if (next.type === 'turn/end') break
      }
    }
  }
  return cutSeq
}

function hasPostForkUsageEvents(events, inheritedEventCount) {
  for (const ev of events) {
    if (ev.seq < inheritedEventCount) continue
    if (USAGE_EVENT_TYPES.has(ev.type)) return true
  }
  return false
}

export function apply(ctx) {
  let disposed = false
  const sourceQueues = new Map()
  const activeOps = new Set()

  ctx.effect(() => () => {
    disposed = true
  }, 'local-side-chat: lifecycle')

  function assertLive() {
    if (disposed) {
      throw new SideChatError('side-chat/unloading', 'Side chat plugin is unloading', 503)
    }
  }

  function serializeForSource(sourceId, operation) {
    const previous = sourceQueues.get(sourceId) ?? Promise.resolve()
    const run = previous.then(operation, operation)
    const settled = run.then(() => undefined, () => undefined)
    sourceQueues.set(sourceId, settled)
    activeOps.add(settled)
    settled.finally(() => {
      activeOps.delete(settled)
      if (sourceQueues.get(sourceId) === settled) {
        sourceQueues.delete(sourceId)
      }
    })
    return run
  }

  function archivedSet() {
    try {
      return new Set(ctx.workspaceRegistry.archivedSessionIds ?? [])
    } catch {
      return new Set()
    }
  }

  function titleOfSession(header, liveSession) {
    const titleService = ctx.get('sessionTitle')
    if (liveSession !== undefined && titleService !== undefined) {
      const snap = titleService.get(liveSession)
      if (snap?.title) return snap.title
    }
    const projections = ctx.get('sessionProjections')
    if (projections !== undefined) {
      try {
        const cached = projections.getProjectionsFromCache(header, ['title'])
          ?? projections.getProjectionsFromCache(header, ['title'], { acceptLowerFormatVersion: true })
        const val = cached?.values?.title
        if (typeof val === 'string' && val.length > 0) return val
        if (typeof val?.title === 'string' && val.title.length > 0) return val.title
      } catch {
        // Ignore stale cache errors; fallback to id below.
      }
    }
    return undefined
  }

  function lastActivityOf(header, liveSession) {
    if (liveSession !== undefined) {
      try {
        const meta = ctx.sessionQuery.getListMetadata(liveSession)
        if (typeof meta?.lastPromptAt === 'number' && meta.lastPromptAt > 0) {
          return meta.lastPromptAt
        }
      } catch {
        // Ignore metadata failure.
      }
    }
    const projections = ctx.get('sessionProjections')
    if (projections !== undefined) {
      try {
        const cached = projections.getProjectionsFromCache(header, ['sessionListMetadata'])
        const meta = cached?.values?.sessionListMetadata
        if (typeof meta?.lastPromptAt === 'number' && meta.lastPromptAt > 0) {
          return meta.lastPromptAt
        }
      } catch {
        // Ignore cache failure.
      }
    }
    return header.createdAt ?? Date.now()
  }

  async function listSideChats(parentSessionId, signal) {
    assertLive()
    if (typeof parentSessionId !== 'string' || parentSessionId.trim() === '') {
      throw new SideChatError('side-chat/invalid-session', 'parentSessionId must be a non-empty string', 400)
    }
    const archived = archivedSet()
    const records = await ctx.sessionQuery.listSessions(signal)
    const items = []
    for (const record of records) {
      const header = record.header
      if (header.origin !== 'side' || header.parentSession !== parentSessionId) continue
      if (archived.has(header.id)) continue
      const liveSession = ctx.sessions.get(header.id)
      const liveAgent = ctx.agents.get(header.id)
      const title = titleOfSession(header, liveSession)
      const updatedAt = lastActivityOf(header, liveSession)
      let used = false
      if (liveSession !== undefined) {
        const own = liveSession.snapshotEvents(liveSession.inheritedEventCount)
        used = hasPostForkUsageEvents(own, liveSession.inheritedEventCount)
      } else if (typeof record.eventCount === 'number' && record.eventCount <= header.inheritedEventCount) {
        used = false
      } else {
        // A cold side chat that may hold messages stays listed; only a known-empty
        // one reports unused.
        used = true
      }
      items.push({
        sessionId: header.id,
        parentSessionId,
        title: title ?? header.id,
        createdAt: header.createdAt ?? updatedAt,
        updatedAt,
        running: liveAgent?.status === 'running',
        used,
      })
    }
    items.sort((a, b) => b.updatedAt - a.updatedAt || b.createdAt - a.createdAt)
    return { items }
  }

  async function allocateNextTitle(parentSessionId, prefix, signal) {
    const { items } = await listSideChats(parentSessionId, signal)
    const escaped = prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const re = new RegExp(`^${escaped}\\s+(\\d+)$`)
    let maxNum = 0
    for (const item of items) {
      const match = typeof item.title === 'string' ? re.exec(item.title.trim()) : null
      if (match) {
        const n = Number.parseInt(match[1], 10)
        if (Number.isSafeInteger(n) && n > maxNum) maxNum = n
      }
    }
    return `${prefix} ${maxNum + 1}`
  }

  async function observeSourceMetadata(sourceId) {
    const live = ctx.sessions.get(sourceId)
    if (live !== undefined) {
      const presets = ctx.get('agentPresets')
      return {
        header: live.header,
        presetId: presets?.presetForSession(live) ?? live.header.agentPreset,
      }
    }
    let obs
    try {
      obs = await ctx.sessionQuery.observeSession(sourceId)
    } catch {
      throw new SideChatError('session/not-found', `Session "${sourceId}" was not found`, 404)
    }
    try {
      const presetVal = obs.projections?.values?.agentPreset
      const presetId = typeof presetVal === 'string'
        ? presetVal
        : typeof presetVal?.preset === 'string'
          ? presetVal.preset
          : obs.header.agentPreset
      return { header: obs.header, presetId }
    } finally {
      obs?.[Symbol.dispose]?.()
    }
  }

  async function createBlankSideChat({ sessionId: sourceId, titlePrefix, signal }) {
    const { header, presetId } = await observeSourceMetadata(sourceId)
    if (header.origin === 'subagent' || header.origin === 'side') {
      throw new SideChatError(
        'side-chat/invalid-source',
        'A subagent or side conversation cannot spawn another side conversation',
        400,
      )
    }
    const workspace = ctx.workspaceRegistry.resolveBySession(sourceId)
    let cwd = header.cwd
    if (!cwd && workspace !== undefined) {
      try {
        cwd = ctx.workspaceRegistry.environments.mainDirectory(workspace.defaultEnvironmentId)
      } catch {
        // Fallback below.
      }
    }
    if (!cwd) {
      cwd = ctx.get('workingDirectory')?.defaultDirectory ?? process.cwd()
    }

    const presets = ctx.get('agentPresets')
    let resolvedPresetId
    if (presets !== undefined) {
      const resolved = await presets.resolve(presetId)
      resolvedPresetId = resolved.id
    }

    const defaultModel = ctx.get('agentDefaultModel')?.currentSelection()
    const title = await allocateNextTitle(sourceId, normalizeTitlePrefix(titlePrefix), signal)

    const handle = await ctx.agents.create({
      meta: {
        cwd,
        origin: 'side',
        parentSession: sourceId,
        ...(resolvedPresetId === undefined ? {} : { agentPreset: resolvedPresetId }),
      },
      agentOptions: defaultModel ? { ...defaultModel } : undefined,
      setup: resolvedPresetId !== undefined && presets !== undefined
        ? async (agentCtx) => {
          await presets.mount(agentCtx, resolvedPresetId)
        }
        : undefined,
      signal,
    })

    const childId = handle.agent.id
    if (workspace !== undefined) {
      await workspace.attachSession(childId)
    }
    return {
      sessionId: childId,
      parentSessionId: sourceId,
      // Display fallback only; the first prompt names the side chat.
      title,
      mode: 'blank',
    }
  }

  async function createSideChat({ sessionId: sourceId, messageId, mode = 'fork', titlePrefix, signal }) {
    assertLive()
    if (typeof sourceId !== 'string' || sourceId.trim() === '') {
      throw new SideChatError('side-chat/invalid-session', 'sessionId must be a non-empty string', 400)
    }
    if (mode !== 'fork' && mode !== 'blank') {
      throw new SideChatError('side-chat/invalid-mode', 'mode must be "fork" or "blank"', 400)
    }

    return serializeForSource(sourceId, async () => {
      assertLive()
      if (mode === 'blank') {
        return createBlankSideChat({ sessionId: sourceId, titlePrefix, signal })
      }

      const prefix = normalizeTitlePrefix(titlePrefix)
      const title = await allocateNextTitle(sourceId, prefix, signal)

      try {
        const result = await ctx.sessionController.forkSession(sourceId, async (source) => {
          if (source.header.origin === 'subagent' || source.header.origin === 'side') {
            throw new SideChatError(
              'side-chat/invalid-source',
              'A subagent or side conversation cannot be branched into another side conversation',
              400,
            )
          }
          const persistedCount = source.persistedEventCount ?? (source.cursor + 1)
          const stored = await source.data.readEvents(0, persistedCount)

          let cut
          if (typeof messageId === 'string' && messageId.trim() !== '') {
            const cutSeq = resolveMessageCutSeq(stored, messageId.trim())
            if (cutSeq === undefined) {
              throw new SideChatError(
                'side-chat/message-not-found',
                `Message "${messageId}" was not found in session "${sourceId}"`,
                404,
              )
            }
            cut = { kind: 'exact', seq: cutSeq }
          } else {
            const hasStartedTurn = stored.some(ev => ev.type === 'turn/start')
            if (!hasStartedTurn) {
              const sentinel = new Error('NO_STARTED_TURN')
              sentinel[NO_STARTED_TURN] = true
              throw sentinel
            }
            cut = { kind: 'latest-started' }
          }

          return {
            cut,
            meta: {
              origin: 'side',
              parentSession: sourceId,
            },
            afterPresetMount: (_agentCtx, agent) => {
              // Never execute queued or steering input inherited from the main session.
              try {
                agent.inbox.clear()
              } catch {
                // Ignore if inbox is already empty.
              }
            },
          }
        })

        return {
          sessionId: result.sessionId,
          parentSessionId: sourceId,
          // Display fallback only; the first prompt names the side chat.
          title,
          mode: 'fork',
        }
      } catch (error) {
        if (error && error[NO_STARTED_TURN] === true) {
          // Source session is still blank: gracefully create a blank side chat instead of failing.
          return createBlankSideChat({ sessionId: sourceId, titlePrefix: prefix, signal })
        }
        throw error
      }
    })
  }

  async function inspectSideChat(sessionId) {
    const live = ctx.sessions.get(sessionId)
    if (live !== undefined) {
      return {
        header: live.header,
        used: hasPostForkUsageEvents(
          live.snapshotEvents(live.inheritedEventCount),
          live.inheritedEventCount,
        ),
      }
    }
    let obs
    try {
      obs = await ctx.sessionQuery.observeSession(sessionId)
    } catch {
      throw new SideChatError('session/not-found', `Session "${sessionId}" was not found`, 404)
    }
    try {
      const count = obs.persistedEventCount ?? (obs.cursor + 1)
      const events = await obs.data.readEvents(obs.inheritedEventCount, count)
      return {
        header: obs.header,
        used: hasPostForkUsageEvents(events, obs.inheritedEventCount),
      }
    } finally {
      obs?.[Symbol.dispose]?.()
    }
  }

  async function archiveUnusedSideChat(sessionId) {
    assertLive()
    if (typeof sessionId !== 'string' || sessionId.trim() === '') {
      throw new SideChatError('side-chat/invalid-session', 'sessionId must be a non-empty string', 400)
    }
    if (archivedSet().has(sessionId)) {
      return { archived: true, reason: 'already-archived' }
    }
    if (ctx.agents.get(sessionId)?.status === 'running') {
      return { archived: false, reason: 'running' }
    }
    const info = await inspectSideChat(sessionId)
    if (info.header.origin !== 'side') {
      throw new SideChatError('side-chat/not-side-session', 'Only side conversations can be archived by this endpoint', 400)
    }
    if (info.used) {
      return { archived: false, reason: 'used' }
    }
    await ctx.workspaceRegistry.archiveSession(sessionId)
    return { archived: true }
  }

  async function archiveSideChat(sessionId, stopActivity = false) {
    assertLive()
    if (typeof sessionId !== 'string' || sessionId.trim() === '') {
      throw new SideChatError('side-chat/invalid-session', 'sessionId must be a non-empty string', 400)
    }
    const info = await inspectSideChat(sessionId)
    if (info.header.origin !== 'side') {
      throw new SideChatError('side-chat/not-side-session', 'Only side conversations can be archived by this endpoint', 400)
    }
    if (!archivedSet().has(sessionId)) {
      await ctx.workspaceRegistry.archiveSession(sessionId, { stopActivity: Boolean(stopActivity) })
    }
    return { archived: true }
  }

  // ── System prompt policy for `origin: 'side'` sessions only ─────────────────
  ctx.effect(() => ctx.systemPrompt.section({
    name: 'local-side-chat:policy',
    order: 750,
    interpolate: false,
    text: (assembleCtx) => {
      if (assembleCtx?.session?.header?.origin !== 'side') return ''
      return [
        'This is an independent side conversation branched from a main conversation.',
        'The user opened this side thread to ask a focused follow-up, clarify a detail, or explore an alternative without cluttering the main conversation.',
        'Answer the user\'s side question directly and concisely; do not resume unfinished tasks or queued work from the parent conversation unless the user explicitly asks.',
      ].join(' ')
    },
  }), 'local-side-chat: prompt policy')

  // ── Owner-only HTTP routes ──────────────────────────────────────────────────
  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    auth: 'required',
    path: ROUTE_FORK,
    handler: async (req, res, peer) => {
      if (peer?.principal?.kind !== 'owner') {
        sendJson(res, 403, { code: 'forbidden', message: 'Owner access required' })
        return
      }
      if (req.method !== 'POST') {
        sendMethodNotAllowed(res, 'POST')
        return
      }
      try {
        const body = await readJsonBody(req)
        const result = await createSideChat({
          sessionId: body.sessionId,
          messageId: body.messageId,
          mode: body.mode ?? 'fork',
          titlePrefix: body.titlePrefix,
        })
        sendJson(res, 200, result)
      } catch (error) {
        const err = extractError(error)
        sendJson(res, err.status, { code: err.code, message: err.message })
      }
    },
  }), `local-side-chat: POST ${ROUTE_FORK}`)

  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    auth: 'required',
    path: ROUTE_LIST,
    handler: async (req, res, peer) => {
      if (peer?.principal?.kind !== 'owner') {
        sendJson(res, 403, { code: 'forbidden', message: 'Owner access required' })
        return
      }
      if (req.method !== 'GET') {
        sendMethodNotAllowed(res, 'GET')
        return
      }
      try {
        const url = new URL(String(req.url ?? ''), 'http://localhost')
        const parentSessionId = url.searchParams.get('parentSessionId') ?? ''
        const result = await listSideChats(parentSessionId)
        sendJson(res, 200, result)
      } catch (error) {
        const err = extractError(error)
        sendJson(res, err.status, { code: err.code, message: err.message })
      }
    },
  }), `local-side-chat: GET ${ROUTE_LIST}`)

  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    auth: 'required',
    path: ROUTE_ARCHIVE_UNUSED,
    handler: async (req, res, peer) => {
      if (peer?.principal?.kind !== 'owner') {
        sendJson(res, 403, { code: 'forbidden', message: 'Owner access required' })
        return
      }
      if (req.method !== 'POST') {
        sendMethodNotAllowed(res, 'POST')
        return
      }
      try {
        const body = await readJsonBody(req)
        const result = await archiveUnusedSideChat(body.sessionId)
        sendJson(res, 200, result)
      } catch (error) {
        const err = extractError(error)
        sendJson(res, err.status, { code: err.code, message: err.message })
      }
    },
  }), `local-side-chat: POST ${ROUTE_ARCHIVE_UNUSED}`)

  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    auth: 'required',
    path: ROUTE_ARCHIVE,
    handler: async (req, res, peer) => {
      if (peer?.principal?.kind !== 'owner') {
        sendJson(res, 403, { code: 'forbidden', message: 'Owner access required' })
        return
      }
      if (req.method !== 'POST') {
        sendMethodNotAllowed(res, 'POST')
        return
      }
      try {
        const body = await readJsonBody(req)
        const result = await archiveSideChat(body.sessionId, body.stopActivity)
        sendJson(res, 200, result)
      } catch (error) {
        const err = extractError(error)
        sendJson(res, err.status, { code: err.code, message: err.message })
      }
    },
  }), `local-side-chat: POST ${ROUTE_ARCHIVE}`)

  // ── Shared Agent Tool (`side_chat`) backed by the exact same Host operations ─
  ctx.inject(['tools'], (scope) => {
    scope.effect(() => scope.tools.register({
      name: 'side_chat',
      description: 'Create, list, or archive side conversations branched from a main session.',
      parameters: {
        type: 'object',
        properties: {
          action: {
            type: 'string',
            enum: ['fork', 'list', 'archive_unused', 'archive'],
            description: 'Operation to perform: fork (branch or create blank side chat), list (list active side chats for a parent session), archive_unused (archive only if never used), or archive.',
          },
          sessionId: {
            type: 'string',
            description: 'Target session id. Defaults to the current agent session for fork/list; required for archive actions.',
          },
          messageId: {
            type: 'string',
            description: 'Optional message id to branch right after when action is "fork".',
          },
          mode: {
            type: 'string',
            enum: ['fork', 'blank'],
            description: 'For action "fork": "fork" (default) carries the main conversation as hidden context and falls back to blank when no turn started; "blank" creates a fresh side conversation without it.',
          },
          titlePrefix: {
            type: 'string',
            description: 'Optional title prefix for the new side conversation (e.g. "Side chat" or "侧边对话").',
          },
          stopActivity: {
            type: 'boolean',
            description: 'For action "archive": stop running work in the side conversation before archiving.',
          },
        },
        required: ['action'],
        additionalProperties: false,
      },
      output: {
        schema: {
          type: 'object',
          additionalProperties: true,
        },
        render: (_args, value) => [{
          type: 'text',
          text: JSON.stringify(value, null, 2),
        }],
      },
      async execute(rawArgs, exec) {
        const args = (typeof rawArgs === 'object' && rawArgs !== null) ? rawArgs : {}
        const action = args.action
        const defaultSessionId = exec?.agent?.id
        if (action === 'fork') {
          const targetId = typeof args.sessionId === 'string' && args.sessionId.trim() !== ''
            ? args.sessionId.trim()
            : defaultSessionId
          return await createSideChat({
            sessionId: targetId,
            messageId: args.messageId,
            mode: args.mode ?? 'fork',
            titlePrefix: args.titlePrefix,
            signal: exec?.signal,
          })
        }
        if (action === 'list') {
          const parentId = typeof args.sessionId === 'string' && args.sessionId.trim() !== ''
            ? args.sessionId.trim()
            : defaultSessionId
          return await listSideChats(parentId, exec?.signal)
        }
        if (action === 'archive_unused') {
          return await archiveUnusedSideChat(args.sessionId)
        }
        if (action === 'archive') {
          return await archiveSideChat(args.sessionId, args.stopActivity)
        }
        throw new SideChatError('side-chat/invalid-action', `Unsupported action "${String(action)}"`, 400)
      },
    }), 'local-side-chat: tool side_chat')
  })
}
