# 格兰之森网页版

游戏位于 [dnf.remi.run](https://dnf.remi.run/)，由独立 Vercel 项目 `gran-sword-mobile` 托管。原先的本地单文件版不受网页发布影响。公开访问无需账号，任何能打开链接的人都能访问游戏素材。角色保存在浏览器中。更换浏览器、设备或从电脑的本地单文件版迁移时，可在选人页导出 JSON 档案，再选择空位导入。

## 恢复

`outputs/格兰之森-网页部署包.zip` 含 142 个线上资源和 `vercel.json` 配置。文件均已逐项核验。还原当前版本时，在该独立项目中重新部署解压后的静态站点即可。`index.html` 位于站点根目录。正式域名已绑定到这个项目，无须变更 DNS。还可在 Vercel 项目内选择现有部署版本进行回退。新部署后检查正式域名返回的网页与引用的游戏脚本，并用无痕窗口进入选人页。

## 构建

从 `work/game` 目录运行。需要现有工程依赖、Node.js 和 FFmpeg。`mobile/split.mjs` 按校验值读取已经交付的个人版 HTML，只取成品中的运行资源。所有中间产物放在 `work/proof/mobile`。新版本使用其他成品时，先核对路径、来源、版本及校验值。

```powershell
$env:FFMPEG = (Resolve-Path -LiteralPath '../tooling/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe').ProviderPath
node mobile/split.mjs
node mobile/audio.mjs
node mobile/images.mjs
node mobile/pack.mjs
node mobile/build.mjs
```

只改界面和程序时，最后一步即可。`patch.mjs` 只在网页打包时适配程序。`boot.js` 负责图片分批加载和重试。`webAudio.js` 负责配乐流式播放及音频兼容。`browser.css` 适配手机。静态资源通过文件名区分版本。

发布时只取 `work/proof/mobile/files.json` 列出的 `site` 文件。该目录同时用于本地测试，直接整目录发布会带入测试页面与旧文件。`mobile/verify.mjs` 从正式域名逐个读取文件并核对内容和音频分段请求。`mobile/backup.ps1` 读取这份核验记录生成并复核 ZIP，保留已存在的备份。`online.json` 保留了核验结果。

## 验证

`mobile/lab.mjs` 使用隔离浏览器。测试程序通过 `CHROME_PATH` 指定运行文件，默认由回环地址加载本地测试页。设置 `REL=1` 检查正式构建，或设置 `LIVE=https://dnf.remi.run/` 检查正式域名。为每次运行设置不同的 `NAME` 保存截图和记录。`motion.mjs` 检查多指操作与存档迁移，`targets.mjs` 检查 18 种屏幕布局，`talk.mjs` 测试任务和页面暂停，`retry.mjs` 在本地模拟网络中断与下载不完整。`raid.mjs` 和 `film.mjs` 使用此前真实游玩的 3 级进度，通过游戏的导入按钮进入领主战。`encode.mjs` 对齐画面与游戏声音并加章节字幕。实际测试覆盖 Chromium 与 Windows WebKit 浏览器模拟，未连接实体手机。
