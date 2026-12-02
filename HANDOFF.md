# TIDEMARK 交接记录

## 交付状态

原创离线单词游戏 **TIDEMARK** 已完成。本地分支为 `master`。游戏与 dossier 文件已提交到实现 commit `3304e3be8e64083650e5beff726256cb37cfebc0`；其父 commit 是官方 MIT 许可 commit `1ade5ee4f0f7fe94f2e8517c7a506bb83fc05d95`，更早保留官方 drand anchor commit `2118738cea2d7ee4fcd24086f97dcf13e02c4fc2`。此文档将作为只含交接记录的后续 commit；最终检查的确切 HEAD 记在下方 final check JSON。

没有创建 GitHub 仓库、push、签名、读取账户、提交比赛或付款。仓库外 keypair 在 `/data/work/makefun-keys/u-janzen-madsen-word-game.json`，权限为 `600`。公开 wallet 地址为 `DD8aLgFpAaYGQyjHSRXZPrVBH7qRCJLMbBdqMXA3GxUE`；私钥未输出、未加入仓库。

## 游戏与运行

TIDEMARK 有 671 个自编 everyday-English 四字母词，从 `MINT`、`SAND`、`COLD` 开始，每段六回合。每回合替换一个字母；每段第 3、6 回合为 echo gate，必须带回最近漂走的两个字母之一。提示、跳过、连胜、航程结算和本地最佳分数均已实现。词库来源和规则见 [README.md](README.md)。

桌面 Chrome 可直接打开 [game/index.html](game/index.html)，支持键盘和鼠标，离线运行。构建 dossier 可运行：

```sh
MAKEFUN_OUTPUT_DIR=/tmp/tidemark-output node main.ts
```

构建会复制 `game/`、`screenshots/` 并使用 kit 原样提供的 `vendor/makefun-game.ts`。输出上限为文本 163840 bytes、最多 4 张且每张 262144 bytes 的截图、game 最多 993 项/48 MiB、相对路径最多 1000 UTF-8 bytes。当前 dossier 为 500351 bytes。

## 验证结果

- **引擎流程：通过。** 671 个词、三条六步路线、echo gate 拒绝/成功、提示、pass 不扣成负分和全局结算均已验证。完美路线为 `MINT → MIND → MINE → DINE → DIVE → FIVE → FINE`、`SAND → BAND → BEND → SEND → SEED → SEER → SEEN`、`COLD → CORD → LORD → LARD → CARD → CARE → DARE`；每段 148 分，总分 444。
- **真实 Chrome 流程：通过。** `file://` 打开无页面错误或外网请求；未知词反馈、`MIND`、`MINE`、echo 拒绝 `MILE`、echo 成功 `DINE`、hint 扣分、两次 pass、三段航程、332 分结算和 replay 均通过。浏览器记录为 6 个本地请求、`externalRequests: []`、`errors: []`。回放回到 `MINT` 和 0 分。
- **截图：通过。** 四张均由 Chrome CDP 的真实页面渲染得到，尺寸均为 960×600：港口欢迎页、echo gate、成功捕获 echo、最终结算。最大文件 103159 bytes，均小于 256 KiB。OCR/DOM 边界确认接触表能呈现规则、671 词、计分、反馈和结算。当前模型不能直接查看图像，因此没有声称完成完整人工视觉审阅。
- **确定性构建：通过。** `/tmp/tidemark-build-c`、`-d`、`-e` 逐字节比较一致。dossier SHA256 为 `e8a906848be41df494bdfcbdca59e8f67722ae23bec58139dfd5c0e2cb62e1e3`；输出目录总计 887086 bytes。游戏 6 个文件共 56643 bytes，4 张截图共 330092 bytes。
- **离线依赖：通过。** 入口只按序加载本地 CSS 和经典脚本。静态扫描未发现游戏使用 `fetch`、`XMLHttpRequest`、`WebSocket` 或动态 `import`。`serve.ts` 只用于本机开发；游戏本身可直接由 `file://` 打开。
- **官方检查：实现 commit 通过。** 官方 CLI 对 `3304e3be8e64083650e5beff726256cb37cfebc0` 的 JSON 为 `ok: true`、`failed: []`。`competition_open`、`snapshot`、`license_osi`、`entrypoint`、`repo_created_after_open`、transcript 完整性、`thinking_in_window`、`thinking_fresh` 和作者归因检查均通过；亲手写归因 1529/1621 行（94.3%），137 个思考/文字回合，151 条 usage 记录均映射到已知模型，至少 40% 内部目标已满足。策略说明为比赛非必需而 skip。JSON 在 `/tmp/tidemark-check-implementation.json`，对应真实 transcript bundle 在 `/data/work/tidemark-evidence/transcripts-implementation.tar.gz`，SHA256 `bcc4eb92a84f7fb3e43e52dd507849aef538790e56601a07f32518416aa91fc7`。
- **最终 HEAD 检查：** HANDOFF commit 建立后，以干净 HEAD 重新生成 transcript bundle 并运行 `MAKEFUN_OFFLINE=1 ... check --commit <HEAD> --transcripts <bundle>`。bundle JSON、check JSON 和 transcript tarball 分别保存至 `/data/work/tidemark-evidence/bundle-final.json`、`/data/work/tidemark-evidence/check-final.json`、`/data/work/tidemark-evidence/transcripts-final.tar.gz`；最终 commit SHA 以 check JSON 的 `commit` 字段为准。离线模式按要求跳过 kit 在线版本和账户读取；它不代表完成签名或账户验证。

## 官方 kit 与后续事项

使用预置 kit，未重新下载：CLI `0.1.0+kit.94`，本地 build `2bbeaede449b`。本地 vendor 和 server 文件均与 kit 原件逐字节一致。较早的联网 review 曾提示同一 level 的服务端 CLI 已重建为 `b3b28235f8ae`；遵循“不重新下载 kit”的要求保留本地副本，最终官方检查使用 `MAKEFUN_OFFLINE=1`。云端如按其统一管线更新/选择 CLI，应核对其输出版本。

最终检查中 `repo_owner`、`source_bundle`、`duplicate_snapshot` 属于提交阶段状态，不是本地失败。云主机后续需确认 anchor wallet 已链接到提交账户，按官方流程生成并提交 Git source bundle，签署 transcript entry message，再执行 verify、submit-gate 和 submit。当前 transcript tarball 不等同于 Git source bundle。未进行在线重复快照查询；比赛服务器负责最终评分。

本地没有安装 gitleaks；官方 check 提示 transcript 仅经过内建规则的 redaction。keypair 在仓库外，当前交付源码未发现游戏外网依赖。最终线上重复检查和服务器评分仍由云端处理。

## 仓库文件清单与 SHA256

下列为实现 commit 的全部 17 个跟踪文件；本 HANDOFF 文件由后续文档 commit 加入。字节数与 SHA256 均在实现 commit 后计算。

| 路径 | 字节 | SHA256 |
|---|---:|---|
| `.makefun/freshness.json` | 287 | `eac517fb72a3d665e3e9eec370038ab0a4c89961cc42a637f2e7ff63ee8b69e7` |
| `LICENSE` | 1131 | `662aca8b8282f5ca66caad791780d88efd22be877379b5bb8a71937818595dcb` |
| `README.md` | 3264 | `fd30a6ac50860ac980c6380fb7eba1298fa3f8f173807bf2c8b08c3995cda2da` |
| `game/index.html` | 1264 | `a4113b0cee614bbf30afabf13f1817bd682e4638b3ab0e2990126e970687db1f` |
| `game/src/engine.js` | 7616 | `61be7f45a9adb1a17a58bdbf0c3a517a3978561d9b3b310dec71f0fa7d46bcb6` |
| `game/src/main.js` | 2879 | `b9acf2cd8f192354bc1925bf4ed14f5fc823a917c19e1ec4de7f70ede63f67d9` |
| `game/src/render.js` | 14242 | `68b23af6136f974a9f3cf6edd6a5d917aa7fe8901acb2ee1116b6e27e105bbd6` |
| `game/src/words.js` | 3729 | `8942314be98ed000cf26272a8d3fff56734c4b48c464fb2ab9fb4cc9ecb5fa51` |
| `game/style.css` | 26913 | `a7c267ff0c05262d7d5b6337d2690508947ab64558d6771b665d8c7905c4c288` |
| `main.ts` | 1121 | `1081baeaee62beab820c7c73ce6cfe8a49f9bcdabdda3a7f757425e31aa65269` |
| `screenshots/1-harbor.jpg` | 103159 | `0118add5f05b3e07effa9fe9723e15db115c24bd58b5d432ebb8cb0a077317ee` |
| `screenshots/2-echo-gate.jpg` | 81506 | `99d66d204985989134d9f154378f2c6612715a991159fef7a769d5c719f512bc` |
| `screenshots/3-echo-caught.jpg` | 78052 | `3ff55adfc427a4e07f0cd96b2c2493e3455d482ab250f360ff2b31f0f050eb80` |
| `screenshots/4-final-chart.jpg` | 67375 | `9e9a7fa728ae5439b182443d11422ab800be5ca63c953fa457a1b68fe22857ad` |
| `serve.ts` | 2612 | `f792cf3350c9b1789b2e576584b6db14000d20ab00cf05569fb4fe474b45522f` |
| `shots.json` | 222 | `f0e33c6030a71e019e653c0544ebb8c6f94bc64e628d07c7f60f8104126a8ac8` |
| `vendor/makefun-game.ts` | 56282 | `dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129` |

构建 dossier 的 SHA256 是 `e8a906848be41df494bdfcbdca59e8f67722ae23bec58139dfd5c0e2cb62e1e3`，不是仓库跟踪文件。

## 本会话用量快照

模型始终为 `xingchi/gpt-6.1-sol`，Pi `1.5.2`，reasoning effort `off`，MCP `none`。在 HANDOFF 撰写前的 Pi session 快照统计到 146 条 assistant usage 消息：input 3257604、cacheRead 7132904、output 234192、reasoning 149533、`totalTokens` 10624700。`totalTokens` 包括 input、cacheRead 和 output；reasoning 是 output 的子项。实现 commit 的官方 bundle 检查器报告 151 条可计价 usage 记录。以上是最终交接操作前的快照；HANDOFF commit、最终 bundle/check 等后续调用以 final transcript bundle 为完整记录。
