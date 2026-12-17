# 中文健身动作目录维护指南

[返回 FitGuide](../../README.md) · [修改译名和步骤](#修改译名和步骤) · [增删动作](#增删动作) · [更新图片和动图](#更新图片和动图)

当前 v3 目录包含 1324 个动作、7619 条中文步骤。小程序随包加载动作文字，联网读取 JPG 和 GIF。只改译名或步骤时，无需重新上传媒体，也无需启动后端或 MySQL。

## 在 Mac 上生成并同步

在终端进入仓库根目录 `FitGuide/`。以下命令适用于 macOS、Windows 和 Linux，使用 Node.js 18 或更高版本，无需安装 npm 依赖。只预览小程序可以跳过这一步。

```bash
node --version
node assets/exercises-dataset/scripts/build-exercises-zh.mjs --offline --refresh-names --sync
node assets/exercises-dataset/scripts/test-exercises-zh.mjs
```

这组命令只使用本地词表，适合校对后验证。测试通过后，在微信开发者工具中重新编译，搜索改过的动作并查看详情。要让已安装的小程序使用新文字，还需发布新版本。

| 构建参数 | 作用 |
| --- | --- |
| `--offline` | 禁用在线翻译。缺少可用译名时，列出待补充的 ID 和英文名并退出。 |
| `--refresh-names` | 忽略上次构建的名称缓存，仍优先采用中英词表。与 `--offline` 一起用可检查词表是否完整。 |
| `--sync` | 生成中文目录后同步到小程序，并自动运行 [sync-exercises.js](../../fit-guide-miniprogram/scripts/sync-exercises.js)。省略时仅生成数据集目录下的中文 JSON。 |

普通构建先查词表，再查上次生成的同 ID 名称。未指定 `--offline` 且仍缺译名时，脚本会把经过术语替换的缺失英文名称发送给 Google 翻译。在线结果只用于生成目录，校对后需手动写回词表。脚本不会在线翻译动作步骤。

## 修改译名和步骤

| 要修改的内容 | 编辑位置 | 校对要点 |
| --- | --- | --- |
| 动作名称 | [exercise-names.zh.json](data/exercise-names.zh.json) | 按字符串 ID 找到动作，保留前导零和英文原名，只改 `zh`。 |
| 某个动作的步骤 | [reviewed-steps.mjs](scripts/reviewed-steps.mjs) | 在 `reviewedSteps` 中按 ID 写完整步骤数组。已有 63 个动作采用此方式，优先于通用规则。 |
| 多个动作共用的术语 | [localize-steps.mjs](scripts/localize-steps.mjs) | 基于源数据的 `instruction_steps.zh`，按器械、动作和握法调整用词。改规则后抽查同类动作。 |
| 部位、器械、肌群 | [build-exercises-zh.mjs](scripts/build-exercises-zh.mjs) | 新增分类时补充对应映射。单个动作的标签错误可在 `labelCorrections` 中按 ID 修正。 |

例如，词表中的过顶深蹲保留了原始动作 ID 和英文名。

```json
{
  "0069": { "en": "barbell overhead squat", "zh": "杠铃过顶深蹲" }
}
```

校对时对照[源数据](data/exercises.json)中的英文步骤和对应 GIF，重点看起始姿势、掌心方向、动作轨迹和器械附件。以下几组译法可以用来判断是否需要单独处理。

- `0080` 的 `barbell reverse curl` 译为“杠铃正握弯举”，`0118` 的 `barbell reverse grip bent over row` 译为“杠铃反握俯身划船”。同一个 `reverse` 要结合动作判断握法。
- `0339` 的 `lying` 结合演示译为“俯卧”，名称“哑铃俯卧腿弯举”和步骤中的起始姿势要一致。
- 绳索训练中的 `cable` 通常译为“绳索”，描述手握的附件时根据演示写“拉杆”或“手柄”。

构建会覆盖 [exercises-zh.json](data/exercises-zh.json)。同步脚本直接从这份中文目录生成小程序的 [exercises.js](../../fit-guide-miniprogram/data/exercises.js)，不再往小程序目录复制整份 JSON。运行模块按动作分行保存，并提取图片和动图的公共路径。请在上表列出的源文件里修改，并将两份生成结果一并保存。

## 增删动作

收藏和训练计划通过 ID 引用动作。已有动作改名时保留 ID，新增动作使用新 ID，避免旧记录指向其他动作。

1. 在 [data/exercises.json](data/exercises.json) 中按现有结构补齐动作字段、中文步骤和媒体相对路径。同步维护中英词表和单独校订的步骤。
2. 增删动作时递增构建脚本里的 `CATALOG_VERSION`。先生成候选目录，暂不加 `--sync`。`--current` 会读取小程序当前的 `exercises.js` 作为对比基线。

```bash
node assets/exercises-dataset/scripts/build-exercises-zh.mjs --offline --refresh-names
node fit-guide-miniprogram/scripts/check-exercise-id-stability.js --current assets/exercises-dataset/data/exercises-zh.json
```

检查 `added` 和 `removed` 是否符合预期。同一 ID 的图片和 GIF 地址同时变化会列入 `identityChanged` 并触发报错。仅更换域名也会触发此检查，需逐项核对相对路径与实际动作，单独提高版本号无法消除这类报错。

确认变更后，再执行[生成并同步命令](#在-mac-上生成并同步)。如果先运行了 `--sync`，请从上一个发布版本取出 `assets/exercises-dataset/data/exercises-zh.json`，用旧文件路径替换 `--current` 做对比。

## 更新图片和动图

当前构建脚本的 `mediaBase` 为 `https://7072-prod-d3gyc5oxj48cb819e-1466119943.tcb.qcloud.la/exercises-dataset/`。脚本将它与源数据中的 `image` 和 `gif_url` 拼接，生成 HTTPS 地址。

将本目录的 [images](images/) 和 [videos](videos/) 上传到云存储的 `exercises-dataset/` 下。以动作 `0001` 为例，云端路径应为以下结构。

```text
exercises-dataset/
├── images/0001-2gPfomN.jpg
└── videos/0001-2gPfomN.gif
```

保留文件名中的大小写和随机后缀。若控制台限制单次上传数量，可按每批 99 个文件分别上传到对应目录，云端路径中不要增加批次目录或 `assets/`。构建和同步命令仅写入本地文件，媒体需要单独上传。

更换云环境时，修改构建脚本中的 `mediaBase`，保留末尾的 `/exercises-dataset/`，重新生成并同步。发布前运行以下检查。

```bash
node fit-guide-miniprogram/scripts/check-media.js
```

该检查只验证 2648 个媒体地址的格式与后缀。[中文目录测试](scripts/test-exercises-zh.mjs)还会核对 HTTPS 路径、典型译名，以及运行模块还原的数据和中文 JSON 是否一致。两项检查均不访问云端。请在微信体验版中打开动作详情，确认静态图和动图均能加载。
