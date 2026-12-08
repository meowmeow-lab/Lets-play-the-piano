<p align="center">
  <img src="./assets/readme/banner.png" width="100%" alt="Piano Atelier · 洛可可钢琴瀑布流">
</p>

<div align="center">

[![在线试玩](https://img.shields.io/badge/在线试玩-GitHub%20Pages-a56673?style=flat-square)](https://meowmeow-lab.github.io/Lets-play-the-piano/)
![静态网页](https://img.shields.io/badge/HTML%20%2B%20CSS%20%2B%20JavaScript-静态网页-d2a96d?style=flat-square)
![MIDI](https://img.shields.io/badge/MIDI-本地导入-8d697b?style=flat-square)

</div>

---

## 1. 它是什么

Piano Atelier 是一个浏览器钢琴和 MIDI 瀑布流可视化器。我想把看音符、听旋律和自己试弹放在同一个界面里，于是给它做了一个洛可可风格的琴房。下落的音符到达键盘时，对应的琴键会亮起。

- 页面打开后可以播放《窗边练习曲》，也可以点琴键直接试音。
- 导入自己的 `.mid` 或 `.midi` 文件后，可以调整播放速度、音量和混响。
- 设置里可以选择左手、右手或双手练习。画面可切换为洛可可或简笔画风格。

## 2. 效果预览

![Piano Atelier 播放《窗边练习曲》时的界面](./assets/readme/preview.png)

[打开在线演示](https://meowmeow-lab.github.io/Lets-play-the-piano/)，点页面底部的播放按钮。用右上角的齿轮打开演奏设置，再展开「曲库、音源与更多设置」即可切换示例编配。

## 3. 工作原理

![MIDI 从解析到画面与声音的流程](./assets/readme/flow.png)

浏览器解析 MIDI 的音高、时值和时间戳。播放器按同一时间轴安排 Web Audio 发声和 Canvas 绘制，播放速度变化时，声音和下落的音符一起更新。本地导入的 MIDI 由浏览器读取。

## 4. 快速开始

```bash
git clone https://github.com/meowmeow-lab/Lets-play-the-piano.git
cd Lets-play-the-piano
python -m http.server 8740 --bind 127.0.0.1
```

用浏览器打开 `http://127.0.0.1:8740/`。页面通过 HTTP 读取曲库清单，因此本地也从静态服务器访问。

| 路径 | 用途 |
|---|---|
| `index.html` | 界面、MIDI 解析、播放和 Canvas 绘制 |
| `demo-data.js` | 《窗边练习曲》的单手旋律和带伴奏编配 |
| `midis/index.json` | 可扩充的本地曲库清单 |
| `assets/` | 运行时装饰素材及 README 图片 |

## 5. 素材与授权

公开版内置《窗边练习曲》作为演示。默认使用浏览器合成音色，设置中可选从 [Tone.js 托管的 Salamander 采样](https://tonejs.github.io/audio/salamander/)加载在线音色。仓库目前未声明统一的开源许可证。
