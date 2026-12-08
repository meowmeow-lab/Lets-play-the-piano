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

- 页面默认加载《Rush E》原版演奏版。曲库里还有 Impossible 极限版和原有的 MIDI 曲目，也可以点琴键直接试音。
- 导入自己的 `.mid` 或 `.midi` 文件后，可以调整播放速度、音量和混响。
- 设置里可以选择左手、右手或双手练习。画面可切换为洛可可或简笔画风格。

## 2. 效果预览

![Piano Atelier 播放《Rush E》时的界面](./assets/readme/preview.png)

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
| [`rush_e_playable.mid`](./rush_e_playable.mid) / [`rush_e.mid`](./rush_e.mid) | 《Rush E》演奏版与极限版 MIDI |
| [`midis/`](./midis/) / [`MIDI原文件/`](./MIDI原文件/) | 网页曲库及原始 MIDI 文件 |
| [`wuxianpu/`](./wuxianpu/) / [`assets/scores/`](./assets/scores/) | PDF 五线谱与网页使用的谱面素材 |
| [`samples/`](./samples/) | 默认音源使用的 30 个 Salamander 钢琴采样 |
| [`samples88/`](./samples88/) | 88 个独立琴键采样，可在音源设置中切换 |

要一次获取整套曲库、曲谱和音色，可下载 [仓库 ZIP](https://github.com/meowmeow-lab/Lets-play-the-piano/archive/refs/heads/main.zip)。

## 5. 素材与授权

默认使用「雅马哈 C7 · 明亮通透」音色预设。实际加载的 30 个 MP3 来自 Tone.js 分发的 [Salamander Grand Piano V3](https://sfzinstruments.github.io/pianos/salamander/)，原始采样由 Alexander Holm 录制于 Yamaha C5，适用 [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)。88 键音源取自 MusyngKite。

《Rush E》作品署名 Sheet Music Boss。曲目、曲谱与采样沿用各自的权利与许可，仓库目前未声明统一的开源许可证。
