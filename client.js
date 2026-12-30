window.__ModuleLoader__.load({
  id: '@chaixy1/dsh-side-chat',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState } = React

    const PACKAGE_ID = '@chaixy1/dsh-side-chat'
    const TAB_KIND = 'local-side-chat'
    const PROTOCOL = 'local-sidechat'
    const ADDRESS_PREFIX = 'dsh-resource://local-sidechat/session/'
    const CHILD_SLOT = 'local-side-chat.conversation'
    const ACTIVITY_ID = 'local-side-chat'
    const SHORTCUT_ID = 'local-side-chat.open'
    const NS = 'localSideChat'

    const ROUTE_FORK = 'local-side-chat/fork'
    const ROUTE_LIST = 'local-side-chat/list'
    const ROUTE_ARCHIVE_UNUSED = 'local-side-chat/archive-unused'
    const ROUTE_ARCHIVE = 'local-side-chat/archive'

    const EN = {
      'title.default': 'Side chat',
      'title.prefix': 'Side chat',
      'guide.ask': 'A new conversation that knows this one, shown in the right Sidebar',
      'guide.askAria': 'Open a side chat that carries this conversation as context',
      'command.askDescription': 'Start a side chat in the right Sidebar that carries this conversation as context',
      'command.askLabel': 'Side chat',
      'header.opening': 'Opening side chat…',
      'selection.ask': 'Ask in side chat',
      'message.branch': 'Branch to side chat',
      'guide.title': 'Side chat',
      'guide.description': 'Branch the current conversation into the right Sidebar',
      'command.label': 'Side chat',
      'command.description': 'Branch the current conversation into a side chat in the right Sidebar',
      'shortcut.label': 'Open side chat',
      'shortcut.unavailable': 'Open a main conversation to start a side chat',
      'menu.openMain': 'Open in main view',
      'menu.archive': 'Archive side chat',
      'tab.rename': 'Rename side chat',
      'tab.loading': 'Loading side chat…',
      'tab.error': 'Could not open side chat.',
      'empty.title': 'New side question',
      'empty.hint': 'Ask a follow-up without interrupting the main conversation',
      'empty.context': 'Main conversation context is available to the assistant',
      'tab.forking': 'Branching with history…',
      'panel.title': 'Side chats',
      'panel.openAside': 'Open in right Sidebar',
      'panel.openAsideAria': 'Open {label} in right Sidebar',
      'panel.detail.running': 'Side chat · Running',
      'panel.detail.idle': 'Side chat · Click to open in right Sidebar',
      'error.forkFailed': 'Could not start side chat: {message}',
      'error.archiveFailed': 'Could not archive side chat: {message}',
      'error.invalidSource': 'Cannot start a side chat from another side chat or subagent.',
    }

    const ZH = {
      'title.default': '侧边对话',
      'title.prefix': '侧边对话',
      'guide.ask': '新建一个了解当前对话的侧边对话，显示在右侧栏',
      'guide.askAria': '开启带上当前对话上下文的侧边对话',
      'command.askDescription': '在右侧栏开启侧边对话，默认带上当前对话的上下文',
      'command.askLabel': '侧边对话',
      'header.opening': '正在开启侧边对话…',
      'selection.ask': '侧边追问',
      'message.branch': '从此处分支侧边对话',
      'guide.title': '侧边对话',
      'guide.description': '将当前对话分支到右侧栏中独立追问',
      'command.label': '侧边对话',
      'command.description': '将当前对话分支到右侧栏开启独立侧边对话',
      'shortcut.label': '开启侧边对话',
      'shortcut.unavailable': '请先打开一个主对话再开启侧边对话',
      'menu.openMain': '在主对话中打开',
      'menu.archive': '归档侧边对话',
      'tab.rename': '重命名侧边对话',
      'tab.loading': '正在加载侧边对话…',
      'tab.error': '无法打开此侧边对话。',
      'empty.title': '新建旁路提问',
      'empty.hint': '在不打断主会话的情况下发起旁路提问',
      'empty.context': '已带入主会话上下文，仅显示旁路问答',
      'tab.forking': '正在复制对话历史…',
      'panel.title': '侧边对话',
      'panel.openAside': '在右侧栏打开',
      'panel.openAsideAria': '在右侧栏打开 {label}',
      'panel.detail.running': '侧边对话 · 运行中',
      'panel.detail.idle': '侧边对话 · 点击在右侧栏中打开',
      'error.forkFailed': '开启侧边对话失败：{message}',
      'error.archiveFailed': '归档侧边对话失败：{message}',
      'error.invalidSource': '无法从侧边对话或子智能体再次发起侧边对话。',
    }

    const STYLES = `
.lsc-tab-root {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
}

/* These rules are confined to our embedded occurrence, not the main Chat. */
.lsc-side-body {
  position: relative;
  display: flex;
  flex-direction: column;
  flex: 1;
  width: 100%;
  height: 100%;
  min-height: 0;
  min-width: 0;
}
.lsc-side-body [data-chat-flow-kind="inherited-history"] { display: none; }
.lsc-side-heading {
  position: absolute;
  top: 16px;
  inset-inline: 24px;
  color: var(--dsw-alias-label-primary);
  font-size: 14px;
  font-weight: 500;
  pointer-events: none;
}
.lsc-side-empty {
  position: absolute;
  inset: 56px 24px 160px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 12px;
  color: var(--dsw-alias-label-secondary);
  font-size: 14px;
  line-height: 22px;
  text-align: center;
  pointer-events: none;
}
.lsc-side-empty small { font-size: 12px; }

.lsc-tab-state {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  padding: 24px;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  line-height: 20px;
}

.lsc-selection-wrap {
  display: inline-flex;
  align-items: center;
}

.lsc-selection-sep {
  width: 0.5px;
  height: 12px;
  background: var(--dsw-alias-border-l2);
  flex: none;
}

.lsc-selection-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 5px 10px;
  border: 0;
  border-radius: 0;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: var(--dsw-font-xs-13, 13px/18px inherit);
  white-space: nowrap;
  cursor: pointer;
}

.lsc-selection-btn:disabled {
  cursor: default;
  opacity: 0.5;
}

.lsc-selection-btn:focus-visible {
  background: var(--dsw-alias-button-floating-hover, var(--dsw-alias-interactive-bg-hover));
  outline: none;
}

@media (hover: hover) {
  .lsc-selection-btn:hover:not(:disabled) {
    background: var(--dsw-alias-button-floating-hover, var(--dsw-alias-interactive-bg-hover));
  }
}

.lsc-msg-action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: calc(28px + var(--dsh-content-font-delta, 0px));
  height: calc(28px + var(--dsh-content-font-delta, 0px));
  padding: 6px;
  border: none;
  border-radius: var(--dsw-radius-sm, 6px);
  background: transparent;
  color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary));
  cursor: pointer;
}

.lsc-msg-action svg {
  flex: none;
  width: calc(16px + var(--dsh-content-font-delta, 0px));
  height: calc(16px + var(--dsh-content-font-delta, 0px));
}

@media (hover: hover) {
  .lsc-msg-action:hover:not(:disabled) {
    background: var(--dsw-alias-interactive-bg-hover, rgba(127, 127, 127, 0.12));
    color: var(--dsw-alias-label-secondary);
  }
}

.lsc-msg-action:disabled {
  cursor: default;
  opacity: 0.4;
}

.lsc-title-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  position: relative;
  color: var(--dsw-alias-label-secondary);
}

.lsc-running-dot {
  position: absolute;
  right: -2px;
  bottom: -1px;
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: var(--dsw-alias-brand-primary);
  box-shadow: 0 0 0 1.5px var(--dsw-alias-bg-base);
  animation: lsc-pulse 1.4s ease-in-out infinite;
}

@keyframes lsc-pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.45; transform: scale(0.85); }
}

@media (prefers-reduced-motion: reduce) {
  .lsc-running-dot { animation: none; }
}

.lsc-title-text {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.lsc-title-input {
  width: 120px;
  min-width: 52px;
  max-width: 100%;
  padding: 0 4px;
  color: inherit;
  font: inherit;
  background: var(--dsw-alias-bg-layer-1);
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-sm, 6px);
  outline: none;
}

.lsc-guide-card {
  position: relative;
  display: flex;
  gap: 14px;
  align-items: center;
  box-sizing: border-box;
  width: 380px;
  max-width: 100%;
  min-height: 56px;
  padding: 14px 16px 14px 20px;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  text-align: left;
  background: var(--dsw-alias-bg-layer-1);
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-xl, 20px);
  overflow: hidden;
}

.lsc-guide-main {
  position: absolute;
  inset: 0;
  border: none;
  background: transparent;
  cursor: pointer;
  padding: 0;
}

@media (hover: hover) {
  .lsc-guide-card:has(.lsc-guide-main:hover) {
    background: var(--dsw-alias-interactive-bg-hover, var(--dsw-alias-bg-layer-2));
  }
}

.lsc-guide-main:focus-visible {
  outline: 1.5px solid var(--dsw-alias-brand-primary);
  outline-offset: -2px;
  border-radius: var(--dsw-radius-xl, 20px);
}

.lsc-guide-icon {
  position: relative;
  z-index: 1;
  pointer-events: none;
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  color: var(--dsw-alias-label-secondary);
}

.lsc-guide-text {
  position: relative;
  z-index: 1;
  pointer-events: none;
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.lsc-guide-title {
  overflow: hidden;
  font-size: 14px;
  line-height: 1.4;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.lsc-guide-desc {
  overflow: hidden;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  line-height: 1.4;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.lsc-guide-shortcut {
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  line-height: 16px;
  letter-spacing: 0.02em;
  pointer-events: none;
  white-space: nowrap;
}

.lsc-menu-sep {
  height: 0.5px;
  margin: 4px 6px;
  background: var(--dsw-alias-border-l1);
}

.lsc-menu-item {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  min-height: var(--dsh-menu-row-height, 34px);
  padding: 6px 8px;
  border: none;
  border-radius: var(--dsw-radius-md, 8px);
  background: transparent;
  cursor: pointer;
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-label-primary);
  text-align: left;
  box-sizing: border-box;
}

@media (hover: hover) {
  .lsc-menu-item:hover:not(:disabled) {
    background: var(--dsw-alias-interactive-bg-hover, var(--dsw-alias-bg-layer-2));
  }
}

.lsc-menu-item:focus-visible {
  background: var(--dsw-alias-interactive-bg-hover, var(--dsw-alias-bg-layer-2));
  outline: none;
}

.lsc-menu-item-danger {
  color: var(--dsw-alias-state-error-primary);
}

.lsc-toast-anchor {
  position: fixed;
  left: 50%;
  bottom: 24px;
  transform: translateX(-50%);
  z-index: 1200;
  pointer-events: none;
}

.lsc-toast {
  pointer-events: auto;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  max-width: min(460px, calc(100vw - 32px));
  padding: 10px 14px;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-md, 10px);
  background: var(--dsw-alias-bg-overlay);
  color: var(--dsw-alias-label-primary);
  box-shadow: var(--dsw-elevation-prominent, 0 8px 24px rgba(0, 0, 0, 0.22));
  font-size: 13px;
  line-height: 18px;
}

.lsc-toast-dot {
  width: 7px;
  height: 7px;
  border-radius: 999px;
  flex: none;
  background: var(--dsw-alias-state-error-primary);
}

.lsc-toast-close {
  border: none;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
  padding: 2px 4px;
  font-size: 14px;
  line-height: 1;
}

.lsc-toast-close:hover {
  color: var(--dsw-alias-label-primary);
}
`

    // ── Crisp inline SVG glyphs (currentColor, theme-safe) ────────────────────
    function GuideBubble({ size = 24, className }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 24 24',
        className, 'aria-hidden': true, fill: 'none', stroke: 'currentColor', strokeWidth: 1.7,
        strokeLinejoin: 'round' }, h('path', {
          d: 'M7 4h10a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4h-6l-5 3v-3.13A4 4 0 0 1 3 14V8a4 4 0 0 1 4-4Z',
        }))
    }

    function SideChatGlyph({ size = 16, className }) {
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 16 16',
        fill: 'none',
        className,
        'aria-hidden': true,
      },
      h('rect', {
        x: 1.75,
        y: 2.25,
        width: 12.5,
        height: 11.5,
        rx: 2.25,
        stroke: 'currentColor',
        strokeWidth: 1.3,
      }),
      h('line', {
        x1: 9.25,
        y1: 2.6,
        x2: 9.25,
        y2: 13.4,
        stroke: 'currentColor',
        strokeWidth: 1.25,
      }),
      h('path', {
        d: 'M4.1 6.2H7.2M4.1 8.8H6.5',
        stroke: 'currentColor',
        strokeWidth: 1.2,
        strokeLinecap: 'round',
      }),
      h('path', {
        d: 'M11.15 6.45H12.45M11.15 8.85H12.15',
        stroke: 'currentColor',
        strokeWidth: 1.2,
        strokeLinecap: 'round',
      }))
    }

    function BranchGlyph({ size = 16, className }) {
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 16 16',
        fill: 'none',
        className,
        'aria-hidden': true,
      },
      h('path', {
        d: 'M3.2 3.2H9.6C10.59 3.2 11.4 4.01 11.4 5V6.6',
        stroke: 'currentColor',
        strokeWidth: 1.3,
        strokeLinecap: 'round',
      }),
      h('path', {
        d: 'M3.2 3.2C2.21 3.2 1.4 4.01 1.4 5V8.6C1.4 9.59 2.21 10.4 3.2 10.4H4.2V12.2L6.4 10.4H6.8',
        stroke: 'currentColor',
        strokeWidth: 1.3,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      }),
      h('rect', {
        x: 7.4,
        y: 6.8,
        width: 7.2,
        height: 5.8,
        rx: 1.8,
        stroke: 'currentColor',
        strokeWidth: 1.3,
      }),
      h('path', {
        d: 'M9.4 9.7H12.6',
        stroke: 'currentColor',
        strokeWidth: 1.2,
        strokeLinecap: 'round',
      }))
    }

    function OpenMainGlyph({ size = 14 }) {
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 16 16',
        fill: 'none',
        'aria-hidden': true,
      },
      h('path', {
        d: 'M6.5 3.5H3.75C3.06 3.5 2.5 4.06 2.5 4.75V12.25C2.5 12.94 3.06 13.5 3.75 13.5H11.25C11.94 13.5 12.5 12.94 12.5 12.25V9.5',
        stroke: 'currentColor',
        strokeWidth: 1.3,
        strokeLinecap: 'round',
      }),
      h('path', {
        d: 'M9 2.5H13.5V7M13.5 2.5L7.75 8.25',
        stroke: 'currentColor',
        strokeWidth: 1.3,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      }))
    }

    function ArchiveGlyph({ size = 14 }) {
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 16 16',
        fill: 'none',
        'aria-hidden': true,
      },
      h('rect', {
        x: 2,
        y: 2.5,
        width: 12,
        height: 3,
        rx: 1,
        stroke: 'currentColor',
        strokeWidth: 1.3,
      }),
      h('path', {
        d: 'M3.2 5.5V12C3.2 12.72 3.78 13.3 4.5 13.3H11.5C12.22 13.3 12.8 12.72 12.8 12V5.5',
        stroke: 'currentColor',
        strokeWidth: 1.3,
      }),
      h('path', {
        d: 'M6.5 8.75H9.5',
        stroke: 'currentColor',
        strokeWidth: 1.3,
        strokeLinecap: 'round',
      }))
    }

    function ChevronRightGlyph({ size = 14 }) {
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 16 16',
        fill: 'none',
        'aria-hidden': true,
      },
      h('path', {
        d: 'M6 3.5L10.5 8L6 12.5',
        stroke: 'currentColor',
        strokeWidth: 1.4,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      }))
    }

    // ── Address helpers ───────────────────────────────────────────────────────
    function buildAddress(sideSessionId, parentSessionId) {
      const base = ADDRESS_PREFIX + encodeURIComponent(sideSessionId)
      if (!parentSessionId) return base
      return base + '?parent=' + encodeURIComponent(parentSessionId)
    }

    function parseAddress(value) {
      if (typeof value !== 'string') return undefined
      let url
      try {
        url = new URL(value)
      } catch {
        return undefined
      }
      if (url.protocol !== 'dsh-resource:' || url.hostname.toLowerCase() !== PROTOCOL) {
        return undefined
      }
      const parts = url.pathname.split('/').filter(Boolean)
      if (parts.length !== 2 || parts[0] !== 'session') return undefined
      let sessionId
      try {
        sessionId = decodeURIComponent(parts[1])
      } catch {
        return undefined
      }
      if (!sessionId) return undefined
      const parentSessionId = url.searchParams.get('parent') || undefined
      return { sessionId, parentSessionId }
    }

    function waitForAbort(signal) {
      if (signal.aborted) return Promise.resolve()
      return new Promise((resolve) => {
        signal.addEventListener('abort', () => resolve(), { once: true })
      })
    }

    // The Session list reaches the browser asynchronously, so a freshly created
    // or page-restored side chat can be unknown for a moment. Wait for it rather
    // than failing the resource; resolve early on abort.
    function whenSessionListed(sessions, sessionId, signal) {
      if (sessions.list.getSnapshot().byId[sessionId] !== undefined) return Promise.resolve(true)
      if (signal.aborted) return Promise.resolve(false)
      return new Promise((resolve) => {
        let done = false
        let timer
        let unsubscribe = () => {}
        const finish = (listed) => {
          if (done) return
          done = true
          clearTimeout(timer)
          signal.removeEventListener('abort', onAbort)
          unsubscribe()
          resolve(listed)
        }
        const check = () => {
          if (sessions.list.getSnapshot().byId[sessionId] !== undefined) finish(true)
        }
        const onAbort = () => { finish(false) }
        timer = setTimeout(() => { finish(sessions.list.getSnapshot().byId[sessionId] !== undefined) }, 15000)
        unsubscribe = sessions.list.subscribe(check)
        signal.addEventListener('abort', onAbort, { once: true })
        check()
      })
    }

    // ── Tiny observable store helper (zero external deps) ─────────────────────
    function createStore(initial) {
      let value = initial
      const listeners = new Set()
      return {
        getSnapshot: () => value,
        set(next) {
          if (Object.is(value, next)) return
          value = next
          for (const fn of listeners) fn()
        },
        subscribe(fn) {
          listeners.add(fn)
          return () => { listeners.delete(fn) }
        },
      }
    }

    // ── Fixed Chat View wrapper for embedded Conversation Factory ─────────────
    function FixedChatView(props) {
      return h(Fragment, null, props.renderSlot('conversation.session', { view: 'chat' }))
    }

    return {
      inject: [
        'slots',
        'locale',
        'sessions',
        'uiWorkspace',
        'sidebarRight',
        'sidebarRightTabs',
        'resources',
        'uiConversation',
      ],

      apply(ctx) {
        let disposed = false
        ctx.effect(() => () => { disposed = true }, 'local-side-chat: client lifecycle')

        // Stylesheet injection with clean effect disposal.
        if (typeof document !== 'undefined') {
          ctx.effect(() => {
            const style = document.createElement('style')
            style.setAttribute('data-plugin', PACKAGE_ID)
            style.textContent = STYLES
            document.head.appendChild(style)
            return () => { style.remove() }
          }, 'local-side-chat: styles')
        }

        // Bilingual dictionary registration.
        ctx.effect(() => {
          const offEn = ctx.locale.register(NS, 'en', EN)
          const offZh = ctx.locale.register(NS, 'zh', ZH)
          return () => {
            offZh()
            offEn()
          }
        }, 'local-side-chat: locale')
        const t = ctx.locale.bind(NS)

        // Track known side chats created/opened in this window (instant UI guard).
        const knownSideIds = new Set()
        // Pending quote text queued by "Ask in side chat" selection pill.
        const pendingQuotes = new Map()
        // Track archived side chats immediately so UI never flickers stale rows.
        const locallyArchivedIds = new Set()
        // Per-parent cached Host list snapshots for Session panel & header badge.
        const hostListsByParent = new Map()
        const hostListsVersion = createStore(0)
        const bumpHostLists = () => { hostListsVersion.set(hostListsVersion.getSnapshot() + 1) }

        // Toast error state.
        const toastStore = createStore(null)
        let toastTimer = null
        function clearToast() {
          if (toastTimer !== null) {
            clearTimeout(toastTimer)
            toastTimer = null
          }
          toastStore.set(null)
        }
        function showToast(message) {
          if (disposed) return
          if (toastTimer !== null) clearTimeout(toastTimer)
          toastStore.set({ message, seq: Date.now() })
          toastTimer = setTimeout(() => {
            toastTimer = null
            if (!disposed) toastStore.set(null)
          }, 4200)
        }
        ctx.effect(() => () => {
          if (toastTimer !== null) clearTimeout(toastTimer)
        }, 'local-side-chat: toast timer')

        // Busy state per parent session so rapid double-clicks don't duplicate forks.
        const busyStore = createStore(new Set())
        function setBusy(key, active) {
          const next = new Set(busyStore.getSnapshot())
          if (active) next.add(key)
          else next.delete(key)
          busyStore.set(next)
        }

        // ── Host API helpers ──────────────────────────────────────────────────
        async function postJson(route, payload) {
          const response = await fetch(route, {
            method: 'POST',
            headers: { 'content-type': 'application/json', accept: 'application/json' },
            body: JSON.stringify(payload),
          })
          let data = null
          try {
            data = await response.json()
          } catch {
            // Non-JSON error body handled below.
          }
          if (!response.ok) {
            const err = new Error(data?.message || `HTTP ${response.status}`)
            err.code = data?.code || 'http-error'
            throw err
          }
          return data
        }

        const inflightListFetches = new Map()
        async function refreshSideChatsFor(parentSessionId) {
          if (disposed || !parentSessionId) return
          const existing = inflightListFetches.get(parentSessionId)
          if (existing) return existing
          const req = fetch(`${ROUTE_LIST}?parentSessionId=${encodeURIComponent(parentSessionId)}`, {
            headers: { accept: 'application/json' },
          })
            .then(async (res) => {
              if (!res.ok) return
              const data = await res.json()
              if (disposed || !Array.isArray(data?.items)) return
              for (const item of data.items) {
                if (item?.sessionId) knownSideIds.add(item.sessionId)
              }
              hostListsByParent.set(parentSessionId, data.items)
              bumpHostLists()
            })
            .catch(() => {
              // Silent background sync failure; live ctx.sessions.list still provides active rows.
            })
            .finally(() => {
              if (inflightListFetches.get(parentSessionId) === req) {
                inflightListFetches.delete(parentSessionId)
              }
            })
          inflightListFetches.set(parentSessionId, req)
          return req
        }

        function isEligibleMainSession(sessionId) {
          if (!sessionId) return false
          if (knownSideIds.has(sessionId)) return false
          const list = ctx.sessions.list.getSnapshot()
          const summary = list.byId[sessionId]
          if (summary && (summary.origin === 'side' || summary.origin === 'subagent')) return false
          const binding = ctx.sessions.binding(sessionId)
          if (binding) {
            const snap = binding.session.getSnapshot()
            if (snap.removed || snap.subagent !== null) return false
          }
          return true
        }

        function openExistingSideChat(parentSessionId, sideSessionId, options = {}) {
          knownSideIds.add(sideSessionId)
          const address = buildAddress(sideSessionId, parentSessionId)
          const openOpts = { kind: TAB_KIND }
          if (options.replaceTab) {
            openOpts.replaceTab = options.replaceTab
          } else if (options.paneId) {
            openOpts.paneId = options.paneId
          } else if (options.preferNewPane) {
            openOpts.preferNewPane = true
          } else {
            openOpts.destination = 'sidebar'
          }
          if (options.tabActions) {
            options.tabActions.openResource(address, {
              kind: TAB_KIND,
              replaceTab: Boolean(options.replaceSelf),
            })
            return
          }
          ctx.sidebarRight.openResource(address, openOpts)
        }

        async function startSideChat({
          sessionId,
          messageId,
          mode = 'fork',
          quote,
          tabActions,
          replaceSelf = false,
          preferNewPane = false,
          busyKey,
        }) {
          if (disposed || !sessionId) return
          if (!isEligibleMainSession(sessionId)) {
            showToast(t('error.invalidSource'))
            return
          }
          const lockKey = busyKey || sessionId
          if (busyStore.getSnapshot().has(lockKey)) return
          setBusy(lockKey, true)
          try {
            const result = await postJson(ROUTE_FORK, {
              sessionId,
              ...(messageId ? { messageId } : {}),
              mode,
              titlePrefix: t('title.prefix'),
            })
            if (disposed) return
            const childId = result.sessionId
            knownSideIds.add(childId)
            locallyArchivedIds.delete(childId)
            if (typeof quote === 'string' && quote.trim() !== '') {
              pendingQuotes.set(childId, quote)
            }
            // Optimistically add to parent cache before background refresh completes.
            const prev = hostListsByParent.get(sessionId) ?? []
            if (!prev.some(item => item.sessionId === childId)) {
              const now = Date.now()
              hostListsByParent.set(sessionId, [
                {
                  sessionId: childId,
                  parentSessionId: sessionId,
                  title: result.title || t('title.default'),
                  createdAt: now,
                  updatedAt: now,
                  running: false,
                  used: false,
                },
                ...prev,
              ])
              bumpHostLists()
            }
            openExistingSideChat(sessionId, childId, {
              tabActions,
              replaceSelf,
              preferNewPane,
            })
            void refreshSideChatsFor(sessionId)
          } catch (error) {
            if (disposed) return
            if (error?.code === 'side-chat/invalid-source') {
              showToast(t('error.invalidSource'))
            } else {
              showToast(t('error.forkFailed', {
                message: error instanceof Error ? error.message : String(error),
              }))
            }
          } finally {
            setBusy(lockKey, false)
          }
        }

        async function archiveSideChatFromUi(parentSessionId, sideSessionId, tabId) {
          try {
            await postJson(ROUTE_ARCHIVE, { sessionId: sideSessionId, stopActivity: true })
            locallyArchivedIds.add(sideSessionId)
            if (parentSessionId) {
              const prev = hostListsByParent.get(parentSessionId) ?? []
              hostListsByParent.set(parentSessionId, prev.filter(item => item.sessionId !== sideSessionId))
              bumpHostLists()
            }
            if (tabId) {
              try { ctx.sidebarRight.close(tabId) } catch { /* ignore if already closed */ }
            }
          } catch (error) {
            showToast(t('error.archiveFailed', {
              message: error instanceof Error ? error.message : String(error),
            }))
          }
        }

        // ── 1. Resource provider for `local-sidechat` ─────────────────────────
        ctx.effect(() => ctx.resources.register({
          protocol: PROTOCOL,
          async *open(resourceAddress, { signal }) {
            const parsed = parseAddress(resourceAddress)
            let reference
            try {
              if (!parsed) throw new Error('Invalid side chat address')
              const listed = await whenSessionListed(ctx.sessions, parsed.sessionId, signal)
              if (!listed) {
                if (!signal.aborted) {
                  yield { ok: false, error: {
                    code: 'local-side-chat/not-found', message: 'This side chat is no longer available.', details: {},
                  } }
                }
                return
              }
              reference = ctx.sessions.retain(parsed.sessionId, {
                source: 'localSidechat',
                facets: { conversation: true },
                signal,
              })
              knownSideIds.add(parsed.sessionId)
            } catch (error) {
              if (!signal.aborted) yield { ok: false, error: {
                code: 'local-side-chat/open-failed', message: String(error), details: {},
              } }
              return
            }
            try {
              // Establish the display cut BEFORE mounting Chat. Setting it in a
              // component effect was too late: the transcript had already loaded
              // and could request older inherited pages on its first render.
              const conversationBinding = ctx.uiConversation.binding(reference.binding)
              conversationBinding.setInheritedHistoryFolded(true)
              await reference.ready
              if (signal.aborted) return
              conversationBinding.setInheritedHistoryFolded(true)
              yield {
                ok: true,
                value: {
                  sessionId: parsed.sessionId,
                  parentSessionId: parsed.parentSessionId,
                  reference,
                },
              }
              await waitForAbort(signal)
            } catch (error) {
              if (!signal.aborted) yield { ok: false, error: {
                code: 'local-side-chat/open-failed', message: String(error), details: {},
              } }
            } finally {
              reference.release()
            }
          },
        }), 'local-side-chat: resource provider')

        // ── 2. Right Sidebar tab type registration ────────────────────────────
        ctx.effect(() => ctx.sidebarRightTabs.register({
          id: PACKAGE_ID,
          kind: TAB_KIND,
          patterns: [ADDRESS_PREFIX + '**'],
          priority: 'extension',
          canOpen: (address) => parseAddress(address) !== undefined,
          title: (address) => {
            const parsed = parseAddress(address)
            if (!parsed) return t('title.default')
            const list = ctx.sessions.list.getSnapshot()
            const summary = list.byId[parsed.sessionId]
            if (summary?.displayTitle) return summary.displayTitle
            if (parsed.parentSessionId) {
              const cached = (hostListsByParent.get(parsed.parentSessionId) ?? [])
                .find(item => item.sessionId === parsed.sessionId)
              if (cached?.title) return cached.title
            }
            return t('title.default')
          },
          guide: [{
            id: 'new',
            order: 5,
            commandId: SHORTCUT_ID,
            title: () => t('guide.title'),
            description: () => t('guide.description'),
            icon: GuideBubble,
          }],
        }), 'local-side-chat: tab type')

        // Auto-archive unused side chats when their tab is explicitly closed.
        ctx.effect(() => ctx.sidebarRight.registerCloseHandler(TAB_KIND, (parentSessionId, tab) => {
          const parsed = parseAddress(tab.contentId)
          if (!parsed) return
          const targetId = parsed.sessionId
          void postJson(ROUTE_ARCHIVE_UNUSED, { sessionId: targetId })
            .then((res) => {
              if (res?.archived) {
                locallyArchivedIds.add(targetId)
                const ownerParent = parsed.parentSessionId || parentSessionId
                if (ownerParent) {
                  const prev = hostListsByParent.get(ownerParent) ?? []
                  hostListsByParent.set(ownerParent, prev.filter(item => item.sessionId !== targetId))
                  bumpHostLists()
                }
              }
            })
            .catch(() => {
              // Best-effort cleanup; never block tab closing.
            })
        }), 'local-side-chat: close cleanup')

        // ── 3. Tab body & embedded Conversation host ──────────────────────────
        function SideChatConversationPanel({
          sessionId,
          useSession,
          useConversation,
          useChat,
          useSessions,
          inputActions,
          renderFactorySlot,
          openWorkspace,
          t: translate,
        }) {
          const session = useSession(value => value)
          const conversation = useConversation(value => value)
          const hasOwnExchange = useChat(snapshot => snapshot.order.some(key => {
            const node = snapshot.nodes.get(key)
            return node && ['user', 'assistant', 'steering', 'command', 'tool'].includes(node.kind)
          }))
          // The main conversation reaches the model as context but is not drawn in
          // the side tab, which shows only this side chat's own exchange.
          useLayoutEffect(() => {
            const owner = ctx.sessions.binding(sessionId)
            if (!owner) return
            ctx.uiConversation.binding(owner).setInheritedHistoryFolded(true)
          }, [sessionId, session.openState])
          const active = conversation.activeTargets.size > 0
            || (!session.blank && !session.awaitingFirstTurn)
            || session.running
          const shellPhase = active ? 'active' : session.promptAttempted ? 'engaging' : 'blank'
          const summaryBlank = useSessions(state => state.byId[sessionId]?.blank)
          const settling = (shellPhase === 'blank' && session.openState === 'loading' && summaryBlank !== true)
          const hero = shellPhase === 'blank' && (session.openState === 'open' || summaryBlank === true)
          const phase = settling ? 'settling' : hero ? 'hero' : 'active'

          // Apply any pending quote queued from the text-selection pill ("Ask in side chat").
          useEffect(() => {
            const quote = pendingQuotes.get(sessionId)
            if (!quote) return
            if (session.openState !== 'open') return
            let cancelled = false
            let attempts = 0
            const tryInsert = () => {
              if (cancelled) return
              const pending = pendingQuotes.get(sessionId)
              if (!pending) return
              const inserted = typeof inputActions?.insertQuote === 'function'
                ? inputActions.insertQuote(pending)
                : false
              if (inserted) {
                pendingQuotes.delete(sessionId)
                return
              }
              attempts += 1
              if (attempts < 8) {
                setTimeout(tryInsert, 60)
              } else {
                pendingQuotes.delete(sessionId)
                if (typeof inputActions?.setDraft === 'function') {
                  const quoted = pending.split('\n').map(line => `> ${line}`).join('\n') + '\n\n'
                  inputActions.setDraft(quoted)
                }
              }
            }
            const timer = setTimeout(tryInsert, 40)
            return () => {
              cancelled = true
              clearTimeout(timer)
            }
          }, [sessionId, session.openState, inputActions])

          if (session.openState === 'error' || session.removed) {
            return h('div', { className: 'lsc-tab-state', role: 'alert' }, translate('tab.error'))
          }
          const body = renderFactorySlot('conversation.content', {
            variant: 'embedded',
            phase: session.openState === 'open' ? 'active' : 'settling',
            hero: false,
            onWorkspaceSelected: openWorkspace,
          }, {
            slots: { views: FixedChatView },
          })
          return h('div', { className: 'lsc-side-body' }, body,
            !hasOwnExchange && !session.running && session.openState === 'open'
              ? h(Fragment, null,
                h('div', { className: 'lsc-side-heading' }, translate('empty.title')),
                h('div', { className: 'lsc-side-empty' },
                  h(BranchGlyph, { size: 24 }),
                  h('span', null, translate('empty.hint')),
                  conversation.inheritedHistoryFolded
                    ? h('small', null, translate('empty.context')) : null,
                )) : null,
          )
        }

        function SideChatResourceBody({ contentId, useResource, SessionProvider, renderSlot, translate }) {
          // The URL selects the provider. Its protocol is not a runtime argument.
          const resource = useResource(contentId)
          return h('div', { className: 'lsc-tab-root', 'data-local-side-chat': '' },
            resource.status === 'failed' || resource.status === 'none'
              ? h('div', { className: 'lsc-tab-state', role: 'alert' }, translate('tab.error'))
              : resource?.value === undefined
                ? h('div', { className: 'lsc-tab-state', role: 'status' }, translate('tab.loading'))
                : h(SessionProvider, { session: resource.value.reference },
                  renderSlot(CHILD_SLOT, {})),
          )
        }

        function SideChatPageLauncher({ sessionId, tab, translate }) {
          const launchedRef = useRef(false)
          useEffect(() => {
            if (launchedRef.current) return
            launchedRef.current = true
            void startSideChat({
              sessionId,
              mode: 'fork',
              tabActions: tab.actions,
              replaceSelf: true,
              busyKey: `page:${tab.id}`,
            })
          }, [sessionId, tab.id, tab.actions])
          return h('div', { className: 'lsc-tab-root', 'data-local-side-chat': '' },
            h('div', { className: 'lsc-tab-state', role: 'status' }, translate('header.opening')),
          )
        }

        function SideChatTabBody({ sessionId, useResource, useTabInfo, SessionProvider, renderSlot, t: translate }) {
          const { tab } = useTabInfo()
          const parsed = parseAddress(tab.contentId)
          if (!parsed) {
            return h(SideChatPageLauncher, { sessionId, tab, translate })
          }
          return h(SideChatResourceBody, {
            contentId: tab.contentId,
            useResource,
            SessionProvider,
            renderSlot,
            translate,
          })
        }

        const childInjected = {
          openWorkspace: (workspaceId, adopt) => ctx.uiWorkspace.openWorkspace(workspaceId, adopt),
        }

        ctx.effect(() => ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register({
          name: 'sidebar.right.pane.tab',
          key: PACKAGE_ID,
          locale: NS,
          children: {
            [CHILD_SLOT]: { kind: 'single', scope: 'session', inject: childInjected },
          },
        }, SideChatTabBody)), 'local-side-chat: tab body')

        ctx.effect(() => ctx.slots.inject(CHILD_SLOT, () => ctx.slots.register({
          name: CHILD_SLOT, locale: NS,
        }, SideChatConversationPanel)), 'local-side-chat: embedded conversation')

        // ── 4. Live tab title with running indicator & double-click rename ────
        function SideChatTabTitle({ useTabInfo, useSessions, t: translate }) {
          const { tab } = useTabInfo()
          const parsed = parseAddress(tab.contentId)
          const sideId = parsed?.sessionId
          const liveTitle = useSessions(s => (sideId ? s.byId[sideId]?.displayTitle : undefined))
          const running = useSessions(s => Boolean(sideId && s.byId[sideId]?.running))
          const displayTitle = liveTitle || tab.title || translate('title.default')

          const [editing, setEditing] = useState(false)
          const inputRef = useRef(null)
          const labelRef = useRef(null)
          const cancelledRef = useRef(false)

          useLayoutEffect(() => {
            if (editing || !sideId) return
            const chip = labelRef.current?.closest('[data-dockkit-tab], [data-dockkit-float-grip]')
            if (!chip) return
            const onDblClick = (event) => {
              event.stopPropagation()
              cancelledRef.current = false
              setEditing(true)
            }
            chip.addEventListener('dblclick', onDblClick)
            return () => { chip.removeEventListener('dblclick', onDblClick) }
          }, [editing, sideId])

          useLayoutEffect(() => {
            if (!editing) return
            inputRef.current?.focus()
            inputRef.current?.select()
          }, [editing])

          const commitRename = useCallback((raw) => {
            setEditing(false)
            const next = raw.trim()
            if (cancelledRef.current || !next || next === displayTitle || !sideId) return
            const binding = ctx.sessions.binding(sideId)
            if (binding?.session?.rename) {
              void binding.session.rename(next)
            }
          }, [displayTitle, sideId])

          return h(Fragment, null,
            h('span', { className: 'lsc-title-icon', 'aria-hidden': true },
              h(SideChatGlyph, { size: 15 }),
              running ? h('span', { className: 'lsc-running-dot' }) : null,
            ),
            editing
              ? h('input', {
                ref: inputRef,
                className: 'lsc-title-input',
                defaultValue: displayTitle,
                maxLength: 120,
                'aria-label': translate('tab.rename'),
                onPointerDown: (e) => { e.stopPropagation() },
                onClick: (e) => { e.stopPropagation() },
                onDoubleClick: (e) => { e.stopPropagation() },
                onBlur: (e) => { commitRename(e.currentTarget.value) },
                onKeyDown: (e) => {
                  e.stopPropagation()
                  if (e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229) return
                  if (e.key === 'Escape') {
                    cancelledRef.current = true
                    e.currentTarget.blur()
                  } else if (e.key === 'Enter') {
                    e.currentTarget.blur()
                  }
                },
              })
              : h('span', { ref: labelRef, className: 'lsc-title-text' }, displayTitle),
          )
        }

        ctx.effect(() => ctx.slots.inject('sidebar.right.pane.tab.title', () => ctx.slots.register({
          name: 'sidebar.right.pane.tab.title',
          key: PACKAGE_ID,
          locale: NS,
        }, SideChatTabTitle)), 'local-side-chat: tab title')

        // ── 5. Tab context menu actions (Open in main view / Archive) ─────────
        function SideChatTabMenuItems({ tab, dismiss, sessionId, t: translate }) {
          if (!tab || tab.kind !== TAB_KIND) return null
          const parsed = parseAddress(tab.contentId)
          if (!parsed) return null
          const sideId = parsed.sessionId
          const parentId = parsed.parentSessionId || sessionId
          return h(Fragment, null,
            h('div', { className: 'lsc-menu-sep', role: 'separator' }),
            h('button', {
              type: 'button',
              role: 'menuitem',
              className: 'lsc-menu-item',
              onClick: () => {
                dismiss()
                ctx.uiWorkspace.openSession(sideId)
              },
            },
            h(OpenMainGlyph, { size: 14 }),
            h('span', null, translate('menu.openMain'))),
            h('button', {
              type: 'button',
              role: 'menuitem',
              className: 'lsc-menu-item lsc-menu-item-danger',
              onClick: () => {
                dismiss()
                void archiveSideChatFromUi(parentId, sideId, tab.id)
              },
            },
            h(ArchiveGlyph, { size: 14 }),
            h('span', null, translate('menu.archive'))),
          )
        }

        ctx.effect(() => ctx.slots.inject('sidebar.right.tab.menu.item', () => ctx.slots.register({
          name: 'sidebar.right.tab.menu.item',
          id: 'local-side-chat-actions',
          order: 10,
          locale: NS,
        }, SideChatTabMenuItems)), 'local-side-chat: tab menu')

        // ── 6. Right Sidebar `+` Guide card ──────────────────
        function SideChatGuideCard({
          title, description, kind, sessionId, useTabInfo, useBusy, useShortcuts, t: translate,
        }) {
          const { tab } = useTabInfo()
          const busy = useBusy(set => set.has(`guide:${sessionId}`))
          const shortcutText = typeof useShortcuts === 'function'
            ? useShortcuts((entries) => {
              const found = Array.isArray(entries) ? entries.find(e => e.id === SHORTCUT_ID) : undefined
              return found?.keys?.length ? found.keys.join('') : ''
            })
            : ''

          // Card body: a side chat that carries this conversation as context.
          const handleWithContext = useCallback(() => {
            void startSideChat({
              sessionId,
              mode: 'fork',
              tabActions: tab.actions,
              replaceSelf: true,
              busyKey: `guide:${sessionId}`,
            })
          }, [sessionId, tab.actions])

          if (!isEligibleMainSession(sessionId)) return null

          return h('div', { className: 'lsc-guide-card', 'data-sidebar-right-guide-entry': kind },
            h('button', {
              type: 'button',
              className: 'lsc-guide-main',
              disabled: busy,
              'aria-label': translate('guide.askAria'),
              title: translate('guide.askAria'),
              onClick: handleWithContext,
            }),
            h('span', { className: 'lsc-guide-icon', 'aria-hidden': true },
              h(GuideBubble, { size: description ? 24 : 20 })),
            h('span', { className: 'lsc-guide-text' },
              h('span', { className: 'lsc-guide-title' }, busy ? translate('header.opening') : title),
              h('span', { className: 'lsc-guide-desc' }, translate('guide.ask')),
            ),
            shortcutText ? h('span', { className: 'lsc-guide-shortcut' }, shortcutText) : null,
          )
        }

        ctx.effect(() => ctx.slots.inject('sidebar.right.tab.guide.entry', () => ctx.slots.register({
          name: 'sidebar.right.tab.guide.entry',
          key: PACKAGE_ID,
          locale: NS,
          inject: () => ({
            hooks: {
              busy: busyStore,
              ...(ctx.get('shortcuts')?.catalog ? { shortcuts: ctx.get('shortcuts').catalog } : {}),
            },
          }),
        }, SideChatGuideCard)), 'local-side-chat: guide card')

        function archivedIdSetFromWorkspaces(workspacesSnapshot) {
          const list = workspacesSnapshot?.archivedSessionIds
          return Array.isArray(list) ? new Set(list) : new Set()
        }

        // ── 8. Floating text-selection pill (`conversation.chat.selection-actions`)
        function SelectionAskSideChat({
          readText, clearSelection, dismiss, sessionId, useSession, useSessions, useBusy, t: translate,
        }) {
          const allowed = useSession(s => !s.removed && s.subagent === null)
          const origin = useSessions(s => s.byId[sessionId]?.origin)
          const busy = useBusy(set => set.has(`sel:${sessionId}`))
          if (!allowed || origin === 'side' || origin === 'subagent' || knownSideIds.has(sessionId)) {
            return null
          }
          return h('span', { className: 'lsc-selection-wrap' },
            h('span', { className: 'lsc-selection-sep', 'aria-hidden': true }),
            h('button', {
              type: 'button',
              className: 'lsc-selection-btn',
              disabled: busy,
              'aria-label': translate('selection.ask'),
              onPointerDown: (event) => { event.preventDefault() },
              onClick: () => {
                const text = readText()
                if (!text || text.trim() === '') {
                  dismiss()
                  return
                }
                clearSelection()
                dismiss()
                void startSideChat({
                  sessionId,
                  mode: 'fork',
                  quote: text,
                  busyKey: `sel:${sessionId}`,
                })
              },
            },
            h(GuideBubble, { size: 13 }),
            h('span', null, translate('selection.ask'))),
          )
        }

        ctx.effect(() => ctx.slots.inject('conversation.chat.selection-actions', () => ctx.slots.register({
          name: 'conversation.chat.selection-actions',
          id: 'local-side-chat-ask',
          order: 10,
          locale: NS,
          inject: () => ({ hooks: { busy: busyStore } }),
        }, SelectionAskSideChat)), 'local-side-chat: selection action')

        // ── 9. Assistant message action (`conversation.chat.assistant-actions`)
        function AssistantBranchSideChat({
          messageId, sessionId, useSession, useSessions, useBusy, t: translate,
        }) {
          const allowed = useSession(s => !s.removed && s.subagent === null)
          const origin = useSessions(s => s.byId[sessionId]?.origin)
          const lockKey = `msg:${sessionId}:${messageId}`
          const busy = useBusy(set => set.has(lockKey))
          if (!allowed || origin === 'side' || origin === 'subagent' || knownSideIds.has(sessionId)) {
            return null
          }
          const label = translate('message.branch')
          return h('button', {
            type: 'button',
            className: 'lsc-msg-action',
            disabled: busy,
            title: label,
            'aria-label': label,
            'data-action-ongoing': busy ? '' : undefined,
            onClick: () => {
              void startSideChat({
                sessionId,
                messageId,
                mode: 'fork',
                busyKey: lockKey,
              })
            },
          }, h(BranchGlyph, { size: 16 }))
        }

        ctx.effect(() => ctx.slots.inject('conversation.chat.assistant-actions', () => ctx.slots.register({
          name: 'conversation.chat.assistant-actions',
          id: 'local-side-chat-branch',
          order: 20,
          locale: NS,
          inject: () => ({ hooks: { busy: busyStore } }),
        }, AssistantBranchSideChat)), 'local-side-chat: assistant message action')

        // ── 10. Session panel activity section (`order: 220`) & island icon ──
        function SideChatIslandIcon() {
          return h(SideChatGlyph, { size: 16 })
        }

        ctx.effect(() => ctx.slots.inject('conversation.session.panel.activity.icon', () => ctx.slots.register({
          name: 'conversation.session.panel.activity.icon',
          key: ACTIVITY_ID,
        }, SideChatIslandIcon)), 'local-side-chat: island icon')

        function SideChatPanelRowAction({ itemId, sessionId, dismissOverlay, useSessions, t: translate }) {
          const label = useSessions(s => s.byId[itemId]?.displayTitle) || itemId
          return h('button', {
            type: 'button',
            title: translate('panel.openAside'),
            'aria-label': translate('panel.openAsideAria', { label }),
            onClick: () => {
              openExistingSideChat(sessionId, itemId, { preferNewPane: true })
              dismissOverlay()
            },
          }, h(ChevronRightGlyph, { size: 14 }))
        }

        ctx.effect(() => ctx.slots.inject('conversation.session.panel.activity.item.actions', () => ctx.slots.register({
          name: 'conversation.session.panel.activity.item.actions',
          key: ACTIVITY_ID,
          locale: NS,
        }, SideChatPanelRowAction)), 'local-side-chat: panel row action')

        ctx.inject(['sessionPanelActivities'], (scope) => {
          scope.effect(() => scope.sessionPanelActivities.register({
            id: ACTIVITY_ID,
            order: 220,
            showOnIsland: false,
            title: () => t('panel.title'),
            observe: (parentSessionId) => {
              void refreshSideChatsFor(parentSessionId)

              let lastList
              let lastStatus
              let lastWs
              let lastHostRev = -1
              let lastLocaleRev = -1
              let cachedItems = []

              const openHandlers = new Map()
              const stopHandlers = new Map()

              const getOpenHandler = (sideId) => {
                let fn = openHandlers.get(sideId)
                if (!fn) {
                  fn = () => { openExistingSideChat(parentSessionId, sideId, { preferNewPane: false }) }
                  openHandlers.set(sideId, fn)
                }
                return fn
              }

              const getStopHandler = (sideId) => {
                let fn = stopHandlers.get(sideId)
                if (!fn) {
                  fn = async () => {
                    const binding = ctx.sessions.binding(sideId)
                    if (!binding) return false
                    const res = await binding.session.cancel()
                    return Boolean(res?.ok)
                  }
                  stopHandlers.set(sideId, fn)
                }
                return fn
              }

              const buildItems = () => {
                if (!isEligibleMainSession(parentSessionId)) return []
                const list = ctx.sessions.list.getSnapshot()
                const statusMap = ctx.get('uiSession')?.sessionStatus?.getSnapshot?.()
                const wsState = ctx.get('workspaces')?.state?.getSnapshot?.()
                  ?? ctx.get('workspaces')?.list?.getSnapshot?.()
                const archived = archivedIdSetFromWorkspaces(wsState)
                const hostItems = hostListsByParent.get(parentSessionId) ?? []
                const merged = new Map()

                for (const item of hostItems) {
                  if (!item?.sessionId || locallyArchivedIds.has(item.sessionId) || archived.has(item.sessionId)) continue
                  merged.set(item.sessionId, {
                    id: item.sessionId,
                    title: item.title || item.sessionId,
                    updatedAt: item.updatedAt || item.createdAt || Date.now(),
                    running: Boolean(item.running),
                    used: Boolean(item.used),
                  })
                }

                for (const row of Object.values(list.byId)) {
                  if (row.origin !== 'side' || row.parentId !== parentSessionId) continue
                  if (locallyArchivedIds.has(row.id) || archived.has(row.id)) continue
                  knownSideIds.add(row.id)
                  const prev = merged.get(row.id)
                  merged.set(row.id, {
                    id: row.id,
                    title: row.displayTitle || prev?.title || t('title.default'),
                    updatedAt: Math.max(row.updatedAt || 0, prev?.updatedAt || 0) || Date.now(),
                    running: Boolean(row.running),
                    used: prev?.used ?? !row.blank,
                  })
                }

                const result = []
                for (const entry of merged.values()) {
                  const statusInfo = statusMap?.get?.(entry.id)
                  const running = Boolean(statusInfo?.running ?? entry.running)
                  const needsAttention = Boolean(statusInfo?.pendingInteraction)
                  const itemStatus = needsAttention ? 'attention'
                    : running ? 'running'
                    : entry.used ? 'done' : 'inactive'
                  result.push({
                    id: entry.id,
                    status: itemStatus,
                    text: entry.title,
                    time: entry.updatedAt,
                    action: { kind: 'goto', onClick: getOpenHandler(entry.id) },
                    ...(running ? { onStop: getStopHandler(entry.id) } : {}),
                    details: {
                      title: entry.title,
                      description: [t(running ? 'panel.detail.running' : 'panel.detail.idle')],
                    },
                  })
                }
                result.sort((a, b) => {
                  const rank = s => (s === 'attention' ? 0 : s === 'running' ? 1 : 2)
                  const diff = rank(a.status) - rank(b.status)
                  return diff !== 0 ? diff : (b.time || 0) - (a.time || 0)
                })
                return result
              }

              return {
                getSnapshot: () => {
                  const list = ctx.sessions.list.getSnapshot()
                  const status = ctx.get('uiSession')?.sessionStatus?.getSnapshot?.()
                  const ws = ctx.get('workspaces')?.state?.getSnapshot?.()
                    ?? ctx.get('workspaces')?.list?.getSnapshot?.()
                  const hostRev = hostListsVersion.getSnapshot()
                  const localeRev = ctx.locale.getSnapshot().revision
                  if (
                    list !== lastList
                    || status !== lastStatus
                    || ws !== lastWs
                    || hostRev !== lastHostRev
                    || localeRev !== lastLocaleRev
                  ) {
                    lastList = list
                    lastStatus = status
                    lastWs = ws
                    lastHostRev = hostRev
                    lastLocaleRev = localeRev
                    cachedItems = buildItems()
                  }
                  return cachedItems
                },
                subscribe: (listener) => {
                  const offs = [
                    ctx.sessions.list.subscribe(listener),
                    hostListsVersion.subscribe(listener),
                    ctx.locale.subscribe(listener),
                  ]
                  const statusSource = ctx.get('uiSession')?.sessionStatus
                  if (statusSource?.subscribe) {
                    offs.push(statusSource.subscribe(listener))
                  }
                  const wsSource = ctx.get('workspaces')?.state ?? ctx.get('workspaces')?.list
                  if (wsSource?.subscribe) {
                    offs.push(wsSource.subscribe(listener))
                  }
                  return () => {
                    for (const off of offs) off()
                  }
                },
              }
            },
          }), 'local-side-chat: session panel activity')
        })

        // ── 11. Slash command `/side` ─────────────────────────────────────────
        ctx.inject(['commandUi'], (scope) => {
          scope.effect(() => scope.commandUi.register({
            name: 'side',
            label: () => t('command.label'),
            description: () => t('command.askDescription'),
            icon: SideChatGlyph,
            available: ({ sessionId }) => isEligibleMainSession(sessionId),
            ui: {
              kind: 'action',
              run: ({ sessionId }) => {
                void startSideChat({ sessionId, mode: 'fork' })
              },
            },
          }), 'local-side-chat: /side command')
        })

        // ── 12. Keyboard shortcut (`Alt+Shift+S`) ─────────────────────────────
        ctx.inject(['shortcuts'], (scope) => {
          scope.effect(() => scope.shortcuts.register({
            id: SHORTCUT_ID,
            label: () => t('shortcut.label'),
            aliases: ['side chat', 'branch side conversation', '侧边对话'],
            defaults: {
              'desktop:macos': { code: 'KeyS', modifiers: ['primary', 'alt'] },
              'desktop:windows': { code: 'KeyS', modifiers: ['primary', 'alt'] },
              'desktop:linux': { code: 'KeyS', modifiers: ['primary', 'alt'] },
              'web:macos': { code: 'KeyS', modifiers: ['primary', 'alt'] },
              'web:windows': { code: 'KeyS', modifiers: ['primary', 'alt'] },
            },
            regions: ['page', 'editable'],
            modals: [],
            resolve: () => {
              const mountedId = ctx.sidebarRight.mounted.getSnapshot()
              if (!mountedId || !isEligibleMainSession(mountedId)) {
                return { status: 'blocked', reason: t('shortcut.unavailable') }
              }
              return {
                status: 'handled',
                run: () => { void startSideChat({ sessionId: mountedId, mode: 'fork' }) },
              }
            },
          }), 'local-side-chat: shortcut')
        })

        // ── 13. Lightweight error toast overlay (`shell.overlay`) ─────────────
        function SideChatToast({ useToast }) {
          const toast = useToast(v => v)
          if (!toast) return null
          return h('div', { className: 'lsc-toast-anchor' },
            h('div', { className: 'lsc-toast', role: 'status', 'aria-live': 'polite' },
              h('span', { className: 'lsc-toast-dot', 'aria-hidden': true }),
              h('span', null, toast.message),
              h('button', {
                type: 'button',
                className: 'lsc-toast-close',
                'aria-label': 'Close',
                onClick: clearToast,
              }, '×'),
            ),
          )
        }

        ctx.effect(() => ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay',
          id: 'local-side-chat.toast',
          order: 90,
          inject: () => ({ hooks: { toast: toastStore } }),
        }, SideChatToast)), 'local-side-chat: toast overlay')
      },
    }
  },
})
