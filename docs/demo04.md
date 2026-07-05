# demo04: Bump Map + Texture Distortion

![demo04 screenshot](./screenshots/demo04.png)

## 概要

グレースケールの「ハイトマップ」テクスチャから法線を近似計算し、動くライトで陰影付けする「バンプマッピング」エフェクトです。

- ハイトマップ(`blobs` または `waves` パターン、`bumpCount` 個の凹凸)の隣接テクセルの高さの差分 (`hL - hR`, `hD - hU`) から擬似法線を求めます。
- その法線でベーステクスチャのUVをずらす(`distortedUv`)ことで、表面がうねって見えるディストーション効果を出しています。
- `uLightPos`(`lightSpeed` で周回移動)と法線の内積から拡散反射・鏡面反射を計算し、リアルタイムに陰影が動きます。

実装ファイル: `demos/demo04/`

## パラメータ(`Demo04Params`)

| パラメータ | 型 | 説明 |
|---|---|---|
| `bumpPattern` | `'blobs' \| 'waves'` | ハイトマップの模様の種類 |
| `bumpCount` | `number` (5〜10) | 凹凸(ブロブ)の数 |
| `lightRadius` | `number` (0.3〜0.55) | ライトが周回する軌道の半径 |
| `lightSpeed` | `number` (0.4〜1.2) | ライトが周回する速さ |
| `distortion` | `number` (0.03〜0.08) | 法線によるUVディストーションの強さ |
| `baseColorA` / `baseColorB` | `[r,g,b]` (0〜1) | ベーステクスチャのグラデーション両端の色 |
