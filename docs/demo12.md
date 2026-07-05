# demo12: Perspective Floor Flyby

![demo12 screenshot](./screenshots/demo12.png)

## 概要

地平線の上を高速に飛行するような、疑似3D市松模様の床エフェクトです(レイキャスト法を使わず、フラグメントシェーダーの除算だけで実現しています)。

- 画面上で水平線(`uHorizonY`)より上はグラデーションの空を描画します。
- 水平線より下の各ピクセルについて `dist = 1 / (uHorizonY - y)` を計算し、これを「奥行き」とみなして `worldX = x * dist + strafeX`、`worldZ = dist + time * speed` というワールド座標に変換します。画面下(手前)ほど `dist` が小さく、水平線に近いほど `dist` が大きくなる=遠くに見える、という透視変換の近似です。
- `worldX` / `worldZ` を `floor` した値の偶奇で市松模様を作り、`uStrafeSpeed` によるサイン波の左右移動(ストレイフ)を加えることで、まっすぐ進むだけでなく蛇行しながら飛んでいるような速いテンポの動きにしています。
- 奥行きに応じたフォグで遠方を空の色に馴染ませ、地平線が滲むような自然な繋がりにしています。

実装ファイル: `demos/demo12/`

## パラメータ(`Demo12Params`)

| パラメータ | 型 | 説明 |
|---|---|---|
| `floorColorA` / `floorColorB` | `[r,g,b]` | 床の市松模様の2色 |
| `skyColorTop` / `skyColorBottom` | `[r,g,b]` | 空のグラデーション色 |
| `speed` | `number` (2.2〜4.4) | 前進速度 |
| `strafeSpeed` | `number` (0.5〜1.3) | 左右への蛇行速度 |
| `strafeAmount` | `number` (0.6〜1.6) | 蛇行の振れ幅 |
| `cellScale` | `number` (0.7〜1.3) | 床タイルの細かさ |
| `horizonY` | `number` (0.05〜0.2) | 地平線の画面上の高さ(NDC座標) |
| `bpm` | `number` (172〜198) | 音楽のテンポ |
