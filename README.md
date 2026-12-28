# 火羽团子 · Hinome Dango

给火羽ひのめ做的一颗小团子。点一下，它会蹦起来，山茶花下的流苏也会跟着晃。打开「显示小猪」，头顶就多了一颗小团子。

<p align="center">
  <img src="docs/hinome.png" width="540" alt="戴山茶花的火羽团子，头顶叠着一只系绿领巾的小猪">
</p>

**[下载离线版](https://github.com/konohana-saku8/hinome-dango/releases/latest/download/hinome-dango.html)** · [全部版本](https://github.com/konohana-saku8/hinome-dango/releases)

保存 `hinome-dango.html` 后，用支持 WebGL 2 的浏览器打开。无需安装，断网也能玩。左右拖动旋转，轻点弹跳，双击回正。

## 表情

| 日常 | 开心 | 眨眼 |
| :---: | :---: | :---: |
| ![日常](docs/face-0.png) | ![开心](docs/face-1.png) | ![眨眼](docs/face-2.png) |

| 星星眼 | 气鼓鼓 | 犯困 |
| :---: | :---: | :---: |
| ![星星眼](docs/face-3.png) | ![气鼓鼓](docs/face-4.png) | ![犯困](docs/face-5.png) |

## 在 Three.js 项目中使用

从 Releases 下载 `hinome-dango-版本号.tgz`，在项目里用 npm 安装本地包。以首版为例，运行 `npm install three@0.188.0 ./hinome-dango-1.0.0.tgz`。

模型用代码生成，五官通过着色器绘制，无需额外贴图。使用 Three.js 的 WebGLRenderer，在已有的场景和渲染循环中接入。

```js
import { makeHinome } from 'hinome-dango';

// style 可选 'first'（初代）、'second'（二代）、'camellia'（默认山茶花）
const pet = makeHinome({ style: 'first' });
scene.add(pet.root);
pet.showPig(true);

renderer.setAnimationLoop(ms => {
  const time = ms / 1000;
  pet.pose({ time, expression: 'happy', stride: time * 2, speed: 1 });
  renderer.render(scene, camera);
});

// 离开场景时停止循环，再调用 pet.dispose() 释放资源。
```

- `root` 的原点在底面中心，朝向 +Z。小猪默认隐藏，调用 `showPig(false)` 可再次隐藏。
- `pose({ time })` 使用秒数，默认呼吸和眨眼。`speed` 从 0 到 1 控制跳跃幅度，`stride` 每增加 2 完成一次跳跃。
- `expression` 按上图顺序可选 `normal`、`happy`、`wink`、`sparkle`、`pout`、`sleepy`。

## 本地构建与发布

使用 Node.js 24 和 npm。执行 `npm ci`、`npm run build`，然后打开 `dist/hinome-dango.html`。安装 Chrome 后可运行 `npm test` 验证离线交互，或运行 `npm run preview` 更新上方的截图。

向 main 推送或发起 PR 时，GitHub Actions 会构建、测试并保存产物。发布时更新 package.json 和锁文件中的版本号，推送对应的 `vX.Y.Z` 标签。工作流会创建 GitHub Release，附上离线 HTML、模型包和 SHA-256 校验文件。完整源码可从同一页面下载。

本项目为非官方同人作品。Three.js 的许可见 [THREE-LICENSE.txt](THREE-LICENSE.txt)。
