# 《归风战记》先导预告制作

本目录是影片制作源文件，运行环境为 Node.js 24 与 Windows。各命令在 work/game/promo 执行。成品可直接播放，观看不需要本项目的构建工具。

## 素材

- 横版《天黑前就回来》长 52 秒，竖版《这次你选谁？》长 21.6 秒。edit.mjs 用 60 fps 时间码保存入点、出点、构图与特效触发帧。投技镜头含游戏本身的慢放。
- 素材使用 work/film/takeAH 与 work/film/rawAG 里的单镜头 MP4 和同名双声道 PCM 文件。绘图使用 work/gen 中的原始 PNG。没有控制游戏或重新录制桌面的步骤。
- audio/manifest.json 位于父目录。sample.mjs 读取该表和 work/orchestra 下的原始录音，生成校准后的 48 kHz 乐器库。music.mjs 编排旋律与声效，studio.mjs 处理混响、动态和响度。
- 依赖上级项目的 sharp、work/tooling 中的 FFmpeg 和 FFprobe Windows 安装包。标题字体见 fonts 目录和 Windows 字体目录中的思源宋体。两个手写字体各自的许可保存在 fonts。
- 输出到 work/teaser、outputs/宣传片 及 outputs。发布包需要 outputs 中已有游戏、手册及参考说明。

## 生成流程

1. 在本目录安装锁定的 Node 依赖，准备 work/teaser 和 outputs/宣传片 文件夹。
2. 执行 node sample.mjs、node music.mjs、node music.mjs short。
3. 执行 node build.mjs film full 和 node build.mjs film short full。
4. 执行 node publish.mjs ship 0 1 和 node publish.mjs web 0 1 生成高清、轻量版。
5. 执行 node poster.mjs、node page.mjs、node loop.mjs、node bundle.mjs。执行 zip.ps1 可创建并校验离线包。
6. 执行 node qc.mjs 全片解码并检查视频帧、时长、音量与静音段。播放入口的离线交互检查为 node page-test.mjs 和 node page-test.mjs pocket，使用模拟的媒体事件，不操作实际浏览器。review.mjs 按帧号从完成编码的视频抽查画面。

全程不调用桌面浏览器，不移动指针，不自动打开游戏，不上传任何文件。
