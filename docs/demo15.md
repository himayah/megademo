# demo15: Moire Rings + Strobe

![demo15 screenshot](./screenshots/demo15.png)

## 概要

2組の同心円リングパターンを重ね合わせて生じる「モアレ(干渉縞)」模様に、周期的なストロボフラッシュを加えた、非常にテンポの速いエフェクトです。

- 画面上の2点(中心が `uDriftSpeed` でゆっくり互いに逆方向へ漂う)からの距離を使い、それぞれ `sin(distance * freq - time * speed)` のリングパターンを計算します。
- 2つのリング値を乗算(`ring1 * ring2`)することで干渉縞(モアレ)を作り、その値をパレットテクスチャの読み出し位置として使うことで虹色に発色させています。
- `uStrobeRate` の周期で `fract(time * rate)` が一定値を超えた瞬間だけ画面全体を白側に寄せる(`mix(color, white, strobe)`)ことで、フラッシュのようなストロボ効果を加えています。

実装ファイル: `demos/demo15/`

## パラメータ(`Demo15Params`)

| パラメータ | 型 | 説明 |
|---|---|---|
| `palette` | `[r,g,b][]` (8色) | モアレ模様の発色に使うグラデーション |
| `freq1` / `freq2` | `number` (26〜42) | 2つのリングパターンの空間周波数(値が近いほど粗いモアレになる) |
| `speed1` / `speed2` | `number` | 2つのリングパターンが広がる速さ(符号違いで逆位相) |
| `driftSpeed` | `number` (0.3〜0.8) | リング中心が漂う速さ |
| `driftAmount` | `number` (0.15〜0.3) | リング中心が漂う範囲 |
| `cycleSpeed` | `number` (0.2〜0.6) | 色が変化していく速さ |
| `strobeRate` | `number` (2.5〜5.0 Hz相当) | ストロボが光る頻度 |
| `strobeStrength` | `number` (0.35〜0.6) | ストロボで白に寄る強さ |
| `bpm` | `number` (170〜200) | 音楽のテンポ |
