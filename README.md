# DSH Side Chat · 侧边对话

在 DeepSeek Harness 的右侧栏独立追问，不打断主对话。旁路会话默认继承**创建时**主对话已有的上下文，但右侧只展示旁路问答；之后两边的消息不会自动同步。

A community plugin for DeepSeek Harness. Ask follow-up questions in a separate sidebar session with the main conversation's context at the branch point, without repeating the main transcript in the sidebar.

## 安装 / Install

已在 DeepSeek Harness Desktop `0.4.0-rc.1`（macOS）上开发和使用。未在其他系统上做完整验证。

```sh
git clone https://github.com/chaixy1/dsh-side-chat.git
```

在 DSH 的「插件 → 添加插件」中选择克隆后的 `dsh-side-chat` 目录，并启用插件。无需安装 npm 依赖，也无需单独构建。安装本地目录后请保留该目录。如果此前安装了 `@local/side-chat` 本地开发版，请勿同时启用两份插件。

In **Plugins → Add plugin**, select the cloned directory and enable it. Keep the directory after installation. No separate build or npm install is needed.

## 使用 / Usage

- 在主对话输入 `/side`，或在右侧栏「+」引导页选择「侧边对话」。
- 选中一段文字，点「侧边追问」：选区会作为右侧输入框里的引用，不会自动发送。
- 从特定位置追问：点击某条助手回复下的分支按钮。可以从会话面板重新打开之前用过的旁路。

## 上下文与权限

界面隐藏继承的消息，**不代表模型看不到这些内容**。发送旁路问题时会使用 DSH 配置的模型，并可能产生独立的模型费用。旁路是一个新会话，但共享工作区，不是文件系统隔离环境。关闭未使用的旁路标签会触发自动归档；插件也提供 `side_chat` 工具用于创建、列出和归档旁路会话。

本项目是社区插件，不是 DeepSeek 官方出品。
