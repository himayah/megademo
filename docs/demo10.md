# demo10: Bouncing Boing Balls

![demo10 screenshot](./screenshots/demo10.png)

## 概要

AMIGA デモシーンの象徴とも言える「Boing Ball」(赤白/任意2色チェッカー柄の球体が弾む)デモへのオマージュです。

- ボール表面のチェッカー柄は、`init()` 内で Canvas 2D の `ImageData` を1ピクセルずつ計算して生成しています。円内の各画素を球面(正射影)とみなし、`atan2` で経度・`acos` で緯度相当の値を求め、経度・緯度それぞれのバンド番号の偶奇でチェッカーを塗り分け、さらに球の奥行き `z` に応じた簡易シェーディングを加えています。
- 物理シミュレーションはJS側で毎フレーム実行し、重力・床/壁との反発(`restitution`)・横移動に応じた回転(`spin`)を計算します。
- 各ボールは同じ矩形ジオメトリを使い回し、`uCenter` / `uRadius` / `uSpin` をボールごとに変えて複数回 `drawArrays` することで描画しています(スピンは頂点シェーダーではなくフラグメントシェーダーでUVを回転させる方式)。

実装ファイル: `demos/demo10/`

## パラメータ(`Demo10Params`)

| パラメータ | 型 | 説明 |
|---|---|---|
| `colorA` / `colorB` | `[r,g,b]` | ボール表面のチェッカー配色(`colorB` は白固定) |
| `ballCount` | `number` (5〜8) | ボールの個数 |
| `gravity` | `number` (2.6〜4.0) | 重力加速度 |
| `restitution` | `number` (0.78〜0.92) | 反発係数(壁・床にあたった時の速度保持率) |
| `initialBalls` | `BallState[]` | 各ボールの初期位置・速度・半径・回転速度 |
| `bpm` | `number` (170〜200) | 音楽のテンポ |
