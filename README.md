# Side Chat

**Select a phrase and ask about it in the sidebar.** Keep the main thread on topic; the sidebar shows just the follow-up conversation.

[Install](#install) · [Usage](#usage) · [简体中文](./README.zh-CN.md)

![Example: select “Add jitter” in the main chat and ask why the delay should be randomized in the sidebar.](./docs/side-chat-overview.svg)

## Usage

- **Ask about a phrase:** Select text and choose **Ask in side chat**. The selection appears as a quote in your sidebar draft. Nothing is sent until you submit it.
- **Explore a related question:** Type `/side` in the main conversation, or choose **＋ → Side chat** in the right sidebar.
- **Branch at an earlier reply:** Use the branch button under that reply. Later messages are not included.

## Install

```sh
git clone https://github.com/chaixy1/dsh-side-chat.git
```

In DeepSeek Harness, open **Plugins → Add plugin**, select the cloned `dsh-side-chat` directory and enable it. No `npm install` or build step is needed. Keep the directory after installation.

Used on **macOS · DSH Desktop 0.4.0-rc.1**. Other platforms have not been fully tested.

<details>
<summary><strong>Context, usage costs and session management</strong></summary>

- **Context:** The sidebar hides inherited messages, but the model can still use the main thread's context at the branch point. Later messages do not sync between sessions.
- **Model and workspace:** A side chat uses your configured DSH model and may incur separate usage charges. The sessions share a workspace, not isolated filesystems.
- **Sessions:** Reopen used side chats from the session panel. Closing an unused side tab archives it automatically. The `side_chat` agent tool can also create, list and archive side sessions.
- **Local development copy:** Do not enable this plugin alongside the local `@local/side-chat` version.

</details>

A community plugin for DeepSeek Harness, not an official DeepSeek product.
