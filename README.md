简体中文 · [English](README.en.md) · [参与贡献](CONTRIBUTING.md)

<p align="center"><img src="previews/idle.webp" width="270" alt="十四坐着收爪、眯眼、轻轻张嘴"></p>

<h1 align="center">Clawd Cat · Fourteen</h1>
<p align="center"><strong>十四 · 写实桌宠</strong><br>把你家的猫，变成一只活在桌面上的写实桌宠。</p>

<p>这是十四。看它慢慢收起前爪，再眯一下眼睛。上面的待机动画有 190 帧，每轮约 10.9 秒。</p>

<h2>十四的动作册</h2>

<p>这些动图来自十四完整版主题的 AI 生成片段。首页为方便观看循环播放。工具支持多状态打包、挥爪回应和脚底线对齐。你需要自行准备每个动作的透明 PNG 序列。完整版的随机动作池、四击和拖动交互未包含在本版。</p>

<table>
<tr><td align="center"><img src="previews/01-wave.webp" width="152" alt="十四挥爪打招呼"><br>挥爪打招呼</td><td align="center"><img src="previews/02-blink.webp" width="152" alt="十四收爪眯眼"><br>收爪眯眼</td><td align="center"><img src="previews/03-stretch.webp" width="152" alt="十四伸懒腰"><br>伸懒腰</td><td align="center"><img src="previews/04-pounce.webp" width="152" alt="十四扑击"><br>扑击</td></tr>
<tr><td align="center"><img src="previews/05-type.webp" width="152" alt="十四陪你打字"><br>陪你打字</td><td align="center"><img src="previews/06-roll.webp" width="152" alt="十四露肚皮"><br>露肚皮</td><td align="center"><img src="previews/07-meow.webp" width="152" alt="十四张嘴回应"><br>张嘴回应</td><td align="center"><img src="previews/08-wash.webp" width="152" alt="十四洗脸"><br>洗脸</td></tr>
<tr><td align="center"><img src="previews/09-yawn.webp" width="152" alt="十四打哈欠"><br>打哈欠</td><td align="center"><img src="previews/10-watch.webp" width="152" alt="十四窝着看剧"><br>窝着看剧</td><td align="center"><img src="previews/12-shake.webp" width="152" alt="十四甩头"><br>甩头</td><td align="center"><img src="previews/13-lie-down.webp" width="152" alt="十四侧躺"><br>侧躺</td></tr>
</table>

<details>
<summary>再看两个动作 · 玩耍匍伏和打瞌睡</summary>
<table><tr><td align="center"><img src="previews/14-play.webp" width="152" alt="十四玩耍匍伏"><br>玩耍匍伏</td><td align="center"><img src="previews/16-doze.webp" width="152" alt="十四打瞌睡"><br>打瞌睡</td></tr></table>
</details>

## 工具能做什么

把一组或多组透明 PNG 做成可导入 Clawd on Desk 的桌宠主题。打包时逐帧核对透明度、边界和播放时长，保留半透明毛发，避免上一帧残影。

## 一分钟试跑

需要 Node.js 22.20 或更高版本 和 npm。已在 macOS 和 Clawd on Desk 1.7.0 上做隔离导入测试。

```sh
npm ci --registry=https://registry.npmjs.org
npm test
npm run demo
```

最后一行打印 ZIP 路径。示例是上下浮动的青绿色圆球，24 帧循环一秒。打开 Clawd on Desk → 设置 → 主题 → 用户主题 → 导入 Clawd 主题包，选择 ZIP 并启用。将默认待机动画设为「主题默认」。

## 离线检查动作

下载源码后，用新版 Chrome 或 Edge 打开本地 [preview.html](preview.html)。点击「选择 WebP 文件」，从 previews 或打包输出的 assets 目录多选动作。空格播放或暂停，左右键逐帧查看。切换棋盘格、深浅底和桌宠尺寸检查毛边。文件只在本机解码。预览器显示单个动画原画，不模拟应用中的布局偏移和交互。

## 换成自己的宠物

将已抠好的图片放在 frames 目录，按 0001.png、0002.png 顺序命名，执行

```sh
npm run build -- ./frames my-pet 24
```

第二个参数是主题 ID 和显示名，使用 2–40 位小写字母、数字或连字符，以字母开头。最后一个参数是整数帧率，范围 1–60，默认 24。每次新建 clawd-cat-fourteen-output- 开头的目录，包含解包文件和 ZIP。请用不同 ID 区分多只宠物。

## 一次打包多个动作

在 frames/idle、frames/wave、frames/working 中分别放入待机、挥爪和打字序列。按需修改 [示例配置](pet.config.json)，运行

```sh
npm run build -- pet.config.json --out ./dist
```

idle 为必填，其他目录缺少时请删去对应配置。未配置的状态沿用待机。工具会估算每段动作的脚底线，也支持手动指定。工具不含视频生成或自动抠像。只处理自己信任的素材。详见[制作教程](WORKFLOW.md)。

## 十四的制作案例

十四是这套工具的原型。主人用自己拍摄的照片在 Google Flow 生成动作，再做抠像、剪辑和编码。完整主题用 14 段生成动作，默认待机选取收爪、眯眼、睁眼和轻张嘴等 190 帧，循环约 10.9 秒。制作时先按脚底线对齐，再剪去长时间静止的部分。仓库仅附展示用动图，原始照片、视频和完整主题未随包提供。

## 授权

代码和配置采用 [MIT](LICENSE)。中英文 README、贡献指南和制作教程的正文（不含动图）采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)，署名 dubo0111 / Clawd Cat · Fourteen。详见[第三方组件](THIRD_PARTY_NOTICES.md)。十四的媒体素材另见[素材说明](ASSETS_LICENSE.md)。本项目由社区独立开发，与 Anthropic 及 Clawd on Desk 开发者无隶属关系，未经其官方认证。相关商标归各自权利人所有。
