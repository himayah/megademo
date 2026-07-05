# demo03: Starfield + Vector Logo

![demo03 screenshot](./screenshots/demo03.png)

## 概要

奥から手前に流れる3Dスターフィールドと、中央で回転するベクターロゴ(線画)を組み合わせたデモです。

- 各星は `(x, y, z)` を持ち、`z`(奥行き)を毎フレーム `starSpeed` の分だけ減算して手前に近づけます。`z` が閾値を下回ったら画面奥の乱数位置にリセットすることで、無限に流れ続けるフィールドを表現しています。`gl.POINTS` で描画し、頂点シェーダー側で `z` に応じて点のサイズを変化させることで遠近感を出しています。
- 中央のロゴは `logoShape`(星形・ひし形・三角形)の頂点列を `rotate2D` で回転させながら `LINE_LOOP` で描画するシンプルなベクターグラフィックです。

実装ファイル: `demos/demo03/`

## パラメータ(`Demo03Params`)

| パラメータ | 型 | 説明 |
|---|---|---|
| `starCount` | `number` (150〜350) | 星の数 |
| `starSpeed` | `number` (0.25〜0.85) | 星が手前に流れる速さ |
| `starTint` | `[r,g,b]` (0〜1) | 星の色合い |
| `logoShape` | `'star' \| 'diamond' \| 'triangle'` | 中央に表示するベクターロゴの形状 |
| `logoRotationSpeed` | `number` (0.3〜1.5) | ロゴの回転速度 |
| `logoScale` | `number` (0.35〜0.6) | ロゴの表示サイズ |
| `logoColor` | `[r,g,b]` (0〜1) | ロゴの線の色 |
