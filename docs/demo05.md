# demo05: 3D Wireframe + Shade Bands

![demo05 screenshot](./screenshots/demo05.png)

## 概要

WebGL1 の行列演算(`demos/common/mat4.ts`)だけで実装したシンプルな3Dポリゴン表示デモです。

- `cube` / `octahedron` / `pyramid` のいずれかの立体を `rotateX` × `rotateY` × `perspective` で変換し、面ごとに固定の陰影バンド(`bandCount` 段階のトーンダウン)で塗りつぶします。セルシェーディングのような、段階的な明暗表現になっています。
- 同じ頂点データをもう一度、色を変えて `LINE_LOOP` 系のワイヤーフレームとしても描画し、面の陰影の上に輪郭線が重なるレトロな見た目にしています。

実装ファイル: `demos/demo05/`

## パラメータ(`Demo05Params`)

| パラメータ | 型 | 説明 |
|---|---|---|
| `shape` | `'cube' \| 'octahedron' \| 'pyramid'` | 表示する立体の種類 |
| `rotSpeedX` / `rotSpeedY` | `number` | X軸・Y軸回転速度(Y軸速度は音楽のテンポにも反映) |
| `bandCount` | `number` (3〜6) | 陰影を何段階のバンドに分けるか |
| `baseColor` | `[r,g,b]` (0〜1) | 面の基本色 |
| `wireColor` | `[r,g,b]` (0〜1) | ワイヤーフレームの色 |
| `lightDir` | `[x,y,z]` | 陰影計算に使う疑似ライト方向 |
