# demo01: Copper Bars + Sinus Scroller

![demo01 screenshot](./screenshots/demo01.png)

## 概要

AMIGA デモの定番効果である「コッパーバー」(画面を横切る色帯)と、正弦波で上下に揺れる横スクロールテキストを組み合わせたデモです。

- 背景には `barCount` 本のグラデーションバーが上下方向に流れ、`uPalette` テクスチャ(8色)を時間とともに読み出し位置をずらしてサンプリングすることで色帯が流れているように見せています。
- 手前には `message` 文字列を Canvas 2D で描画したテクスチャを貼り付けたスクロールが重なり、`sin` 波で振幅 `scrollAmplitude` ・周波数 `scrollFreq` の縦揺れを加えています。
- 音楽はベース(square波)とリード(triangle波)による単純なアルペジオで、`barSpeed` に連動してテンポが変わります。

実装ファイル: `demos/demo01/`(`index.ts` / `shaders.ts` / `params.ts` / `music.ts`)

## パラメータ(`Demo01Params`)

| パラメータ | 型 | 説明 |
|---|---|---|
| `palette` | `[r,g,b][]` (8色) | コッパーバーの配色。ベース色相からHSLで等間隔に8色生成 |
| `barCount` | `number` (4〜7) | 画面に表示するコッパーバーの本数 |
| `barSpeed` | `number` (0.4〜1.8) | バーが流れる速さ。音楽のテンポ計算にも使われる |
| `scrollSpeed` | `number` (0.6〜2.0) | スクロールテキストが横に流れる速さ |
| `scrollAmplitude` | `number` (0.05〜0.2) | スクロールの縦揺れの振幅 |
| `scrollFreq` | `number` (2〜6) | スクロールの縦揺れの周波数 |
| `message` | `string` | スクロール表示するメッセージ文字列(候補からランダム選択) |
