# demo13: Kaleidoscope

![demo13 screenshot](./screenshots/demo13.png)

## 概要

万華鏡のように模様が対称に折り返される、高速回転する幾何学模様のエフェクトです。

- 画面座標を極座標(半径 `r`・角度 `theta`)に変換し、`theta` を `uSegments` 分割した1ウェッジ内に `mod` で折りたたんだ上で `abs(a - wedge*0.5)` によって鏡映対称にします。この折りたたんだ角度と半径から改めて直交座標 `sp` を再構成することで、1つの模様が `uSegments` 枚の鏡に反射しているような見た目になります。
- `sp` を使って demo02 のプラズマに似た複数のサイン波を合成し、パレットテクスチャで発色させています。
- 折りたたみ後の角度に `uTime * uRotationSpeed` を加算することで模様全体を高速回転させ、`uCycleSpeed` でパレット読み出し位置もずらして色も同時に変化させています。

実装ファイル: `demos/demo13/`

## パラメータ(`Demo13Params`)

| パラメータ | 型 | 説明 |
|---|---|---|
| `palette` | `[r,g,b][]` (8色) | 模様の配色 |
| `segments` | `number` (5, 6, 8, 10, 12のいずれか) | 万華鏡の分割数(鏡の枚数) |
| `rotationSpeed` | `number` (±0.4〜1.2) | 模様の回転速度 |
| `freqA` / `freqB` / `freqC` | `number` | 元になるプラズマ模様の空間周波数 |
| `cycleSpeed` | `number` (0.2〜0.7) | 色が変化していく速さ |
| `bpm` | `number` (168〜196) | 音楽のテンポ |
