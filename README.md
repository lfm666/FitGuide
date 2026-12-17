<div align="center">

# FitGuide

**面向健身新手的微信小程序，从查动作、看演示到按计划逐组训练。**

<p>
  <img src="https://img.shields.io/badge/WeChat-Mini_Program-07C160?logo=wechat&logoColor=white" alt="WeChat Mini Program">
  <img src="https://img.shields.io/badge/Exercises-1324-C7F24A" alt="1324 exercises">
  <img src="https://img.shields.io/badge/动作目录-v3-20639B" alt="动作目录 v3">
</p>

</div>

FitGuide 内置 **1324 个中文健身动作**，覆盖 **10 个训练部位**和 **30 种器械类型（含自重）**。可以从动作详情直接创建训练计划，训练时查看演示、填写重量和次数，并使用组间休息计时器。

**收藏和计划保存在本机，训练进度仅在本次运行期间保留。** 换设备不会同步，清除小程序数据会移除本机收藏和计划。训练结束后可查看本次总结，离开总结页后不保存历史记录。

[界面预览](#界面预览) · [运行小程序](#运行小程序) · [数据存放位置](#数据存放位置) · [发布前检查](#发布前检查) · [维护中文动作目录](assets/exercises-dataset/README.md) · [旧版后端](fit-guide-backend/README.md)

> [!IMPORTANT]
> 动作数据与媒体来自 [hasaneyldrm/exercises-dataset](https://github.com/hasaneyldrm/exercises-dataset)。来源项目的代码与数据采用 MIT License。图片、GIF 等媒体版权归 [GymVisual](https://gymvisual.com/) 所有，不属于 MIT 授权范围。

## 微信扫码体验

<div align="center">
  <img src="screenshots/fitguide-mini-program-code.jpg" alt="FitGuide 微信小程序码" width="180">
  <p><strong>微信扫一扫，打开 FitGuide 已发布版本</strong></p>
  <p>线上版本可能与仓库中的开发版不同。</p>
</div>

## 界面预览

以下预览由仓库中的小程序页面模板渲染，省略了微信系统导航栏。图中的计划、重量和次数均为示例。

### 查找动作并加入计划

在「动作库」选择训练部位和器械，点开动作查看演示。点「加入计划」可新建计划，也可以选择已有计划并设置组数。

<table>
  <tr>
    <th align="center">动作库</th>
    <th align="center">组合筛选</th>
    <th align="center">动作详情</th>
  </tr>
  <tr>
    <td align="center"><img src="screenshots/v2/library.png" alt="按部位浏览动作并快速收藏" width="260"></td>
    <td align="center"><img src="screenshots/v2/filters.png" alt="筛选训练部位和器械并查看匹配数量" width="260"></td>
    <td align="center"><img src="screenshots/v2/detail.png" alt="哑铃卧推动作演示、步骤和加入计划入口" width="260"></td>
  </tr>
</table>

### 按计划逐组训练

在「计划」中点「开始训练」。重量和次数可以留空。点「完成本组」后，如果还有下一组，会自动开始 60 秒休息倒计时。每次可增减 15 秒，也可以跳过休息。

<table>
  <tr>
    <th align="center">计划详情</th>
    <th align="center">逐组训练</th>
    <th align="center">组间休息</th>
  </tr>
  <tr>
    <td align="center"><img src="screenshots/v2/plan.png" alt="上肢训练计划的动作顺序和组数" width="260"></td>
    <td align="center"><img src="screenshots/v2/training.png" alt="查看当前组数并填写单只哑铃重量和次数" width="260"></td>
    <td align="center"><img src="screenshots/v2/rest.png" alt="调整组间休息时间或撤销上一组" width="260"></td>
  </tr>
</table>

## 运行小程序

准备[微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)和小程序 AppID。首次获取代码时执行以下命令。

```bash
git clone https://github.com/lfm666/FitGuide.git
cd FitGuide
```

在微信开发者工具中导入 [fit-guide-miniprogram](fit-guide-miniprogram/) 目录，填写 AppID 后编译。仓库已包含中文动作目录，直接预览无需安装 npm 依赖、运行翻译脚本或部署旧版 Spring Boot 服务和 MySQL。图片和 GIF 通过 HTTPS 从腾讯云文件存储加载，需要网络连接。

## 主要功能

- **动作库**支持按动作名、器械和肌群搜索，也可组合筛选训练部位与器械。
- **动作详情**支持切换动图与静态图、查看步骤和参与肌群，直接新建计划或加入已有计划。重复添加时可以更新组数。
- **收藏**可在动作列表和详情页添加或取消，收藏列表只显示本机记录。
- **训练计划**支持新建、编辑、排序动作和设置组数。每台设备最多保存 50 个计划，每个计划可选 1 至 50 个不同动作，每个动作可设 1 至 99 组。
- **逐组训练**可随时查看演示或撤销上一组。中途返回计划页后，点「继续训练」可恢复进度。训练期间修改计划，下次新开训练时生效。
- **分享**支持微信好友和朋友圈，分享入口指向动作库首页。

## 数据存放位置

| 内容 | 读取位置 | 更新方式 |
| --- | --- | --- |
| 动作名称、分类、肌群和步骤 | [小程序内置目录](fit-guide-miniprogram/data/exercises.js) | 重新生成目录并发布小程序 |
| 收藏 | [本机存储](fit-guide-miniprogram/utils/favorites.js)中的 `favoriteExerciseIds` | 添加或取消收藏时写入动作 ID |
| 训练计划 | [本机存储](fit-guide-miniprogram/utils/api.js)中的 `trainingPlans` | 保存计划 ID、名称、动作顺序和组数，最近保存的计划排在前面 |
| 进行中的训练 | [运行内存](fit-guide-miniprogram/utils/workout.js) | 同一运行期间可从计划继续训练。结束训练、离开总结或小程序进程被回收后清除，不写入历史 |
| JPG 和 GIF | 腾讯云文件存储 | [按原始相对路径上传](assets/exercises-dataset/README.md#更新图片和动图) |

收藏和计划通过动作 ID 关联目录。仅修改译名时请保留 ID，用户已有的记录就能显示新名称。

### 从旧版切换到本机存储

旧版通过微信云托管和 MySQL 保存用户数据。仅在云端的收藏和计划不会自动迁移到手机。若还在使用旧版，停服前请备份数据，确认用户已切换到本机版。停用旧版服务时需保留图片所在的云环境、存储和读取权限。

[旧版后端说明](fit-guide-backend/README.md)保留了独立启动方法、配置和 API。旧版 SQL 数据与[首版 60 个动作](assets/exercises.md)配套，当前小程序使用下面的 v3 目录。

## 更新中文动作目录

动作目录 v3 收录 1324 个动作和 7619 条步骤。全部动作都有按 ID 维护的中英文名称，其中 63 个动作单独校订了步骤。其余步骤以源数据的中文说明为基础，按器械、握法和训练术语统一用词。

在仓库根目录使用 Node.js 18 或更高版本运行以下命令。macOS、Windows 和 Linux 使用同一组命令。

```bash
node assets/exercises-dataset/scripts/build-exercises-zh.mjs --offline --refresh-names --sync
node assets/exercises-dataset/scripts/test-exercises-zh.mjs
```

第一条命令离线生成[中文目录](assets/exercises-dataset/data/exercises-zh.json)，并同步为小程序的 [exercises.js](fit-guide-miniprogram/data/exercises.js)。第二条检查词表、典型译名、媒体路径以及小程序加载的数据与中文目录是否一致。

为控制主包体积，完整中文 JSON 保留在数据集目录，小程序只生成一份运行模块。图片和动图的公共路径各保存一次，加载时还原完整地址。修改译名请编辑[中英词表](assets/exercises-dataset/data/exercise-names.zh.json)。新增动作、校订步骤和切换媒体域名请参阅[动作数据维护指南](assets/exercises-dataset/README.md)。

## 发布前检查

从仓库根目录运行小程序检查。

```bash
node fit-guide-miniprogram/scripts/sync-exercises.js --check
node fit-guide-miniprogram/scripts/check-media.js
node fit-guide-miniprogram/scripts/test-api.js
node fit-guide-miniprogram/scripts/test-favorites.js
node fit-guide-miniprogram/scripts/test-training-plans.js
node fit-guide-miniprogram/scripts/test-interactions.js
node fit-guide-miniprogram/scripts/test-sharing.js
```

训练计划测试会模拟本机空间不足，出现对应的保存失败日志属于预期行为。请确认脚本最后输出“检查通过”。

在微信开发者工具中完整编译，打开「代码质量」并点击「重新扫描」，确认主包小于 1.5 MB。可在「详情 → 基本信息 → 代码依赖分析」查看文件占用。

自动化测试不请求腾讯云文件。发布前用微信体验版检查以下行为。

- 搜索“过顶深蹲”，打开详情，检查 JPG 和 GIF 能否正常加载。
- 收藏一个动作，创建训练计划并调整组数，重新打开小程序后确认修改仍在。
- 完成一组后切到后台再返回，检查剩余休息时间。跨动作撤销一组，确认重量和次数恢复。
- 验证取消收藏、编辑和删除计划，以及好友和朋友圈分享入口。

## 数据来源与版权

数据集来自 [hasaneyldrm/exercises-dataset](https://github.com/hasaneyldrm/exercises-dataset)，来源项目代码与数据采用 MIT License。媒体资源由 [GymVisual](https://gymvisual.com/) 保留所有权利，请在使用、分发或部署前确认授权要求。

训练内容仅供一般健身参考。如有伤病、疼痛或其他身体不适，请先咨询医生或专业教练。
