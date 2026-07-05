# demo14: Particle Fireworks

![demo14 screenshot](./screenshots/demo14.png)

## 概要

打ち上げ花火のように、放射状に飛び散るパーティクルが連続して打ち上がるエフェクトです。

- 最大 `maxParticles` 個分のパーティクル状態(位置・速度・寿命・色)を `Float32Array` として `init()` で一度だけ確保し、以後は使い回します(毎フレームの `new` は行いません)。
- `burstInterval` 秒ごとに画面中央付近のランダムな位置から `particlesPerBurst` 個のパーティクルを一斉発生させます。空きスロットを探す代わりに、リングバッファ的に次のインデックスへ書き込み続けることで割り当てコストをゼロにしています。
- 各パーティクルは重力(`gravity`)と空気抵抗(`drag`)を受けながら運動し、寿命(`life`)が尽きるとサイズ・不透明度が0になって自然に消えます。
- 描画は `gl.POINTS` + 加算合成(`ONE, ONE`)で、重なったパーティクルほど明るく輝きます。

実装ファイル: `demos/demo14/`

## パラメータ(`Demo14Params`)

| パラメータ | 型 | 説明 |
|---|---|---|
| `palette` | `[r,g,b][]` (6色) | 花火の色候補(パーティクルごとにランダム選択) |
| `maxParticles` | `number` (360固定) | 同時に存在できるパーティクルの最大数 |
| `particlesPerBurst` | `number` (55〜85) | 1回の打ち上げで発生するパーティクル数 |
| `burstInterval` | `number` (0.45〜0.8秒) | 打ち上げの間隔 |
| `gravity` | `number` (0.7〜1.1) | 重力加速度 |
| `drag` | `number` (0.985固定) | 毎フレームの速度減衰率 |
| `speedMin` / `speedMax` | `number` | 発生時の初速範囲 |
| `lifeMin` / `lifeMax` | `number` (秒) | パーティクルの寿命範囲 |
| `bpm` | `number` (168〜192) | 音楽のテンポ |
