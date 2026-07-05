# MegaDemo WebGL Player

AMIGA 時代の **MegaDemo**(1980〜90年代のデモシーンで作られていた、リアルタイムCG+チップチューン音楽のショーケース作品)を、現代のブラウザで **WebGL1 + TypeScript** のみを使って再現したプレーヤーです。

外部ライブラリを一切使わず、ブラウザ標準の WebGL1 API と Web Audio API だけで、Copper Bars・Plasma・Starfield・Bump Mapping・3D ワイヤーフレームといった定番エフェクトと、それに同期したチップチューン風BGMを生成します。起動のたびにデモとパラメータ(色・速度・形状など)がランダムに選ばれ、一定時間ごとに次のデモへ自動的に切り替わります。画面を右クリックすると、再生中のデモ名の確認とマスターボリュームの調整ができます。

## 目的

- AMIGA MegaDemo 文化(コード・グラフィック・音楽が一体となったリアルタイム表現)を、特別なプラグインやゲームエンジンなしに **ブラウザだけ** で体験できるようにすること
- WebGL1(GLSL ES 1.00)という制約のある環境の中で、当時の代表的な視覚効果をどう近似・再現するかを示すリファレンス実装とすること
- プレーヤー本体とデモ本体を疎結合に保ち、新しいデモモジュールを追加しやすい構成にすること

## スクリーンショット

| Copper Bars + Sinus Scroller | Plasma | Starfield + Vector Logo |
|---|---|---|
| カラーバーとバウンドするスクロールテキスト | 古典的なプラズマ + カラーサイクリング | 遠近感のある星と回転ベクターロゴ |

## 必要環境・依存ライブラリ

**ランタイム(ブラウザで実行されるコード)に外部ライブラリは一切ありません。** WebGL1 と Web Audio API のみで動作します。

開発・ビルド用のツールとして、以下のみを使用します。

| 用途 | ツール | 備考 |
|---|---|---|
| TypeScript → JavaScript(ES Modules)への変換 | [TypeScript](https://www.typescriptlang.org/)(`tsc`) | 唯一の devDependency |
| 開発用の静的ファイル配信 | `scripts/serve.mjs` | Node.js 標準の `node:http` / `node:fs` のみで実装した自作サーバ(npmパッケージ不使用) |

動作確認済みブラウザ: 最新版の Chrome / Edge / Firefox / Safari(WebGL1 が有効であること)

## インストール手順

```bash
# 1. 依存関係のインストール(typescript のみ)
npm install
```

Node.js(v18以降推奨)がインストールされている環境であれば、これだけで準備は完了します。

## 起動手順

```bash
# 2. TypeScript をビルド(dist/ に ES Modules として出力)
npm run build

# 3. 開発用サーバを起動(既定で http://localhost:8080)
npm run serve
```

ブラウザで `http://localhost:8080` を開き、`CLICK OR PRESS ANY KEY TO START` の画面をクリック(またはキー入力)すると再生が始まります。

その他のスクリプト:

```bash
# ソース変更を監視して自動再ビルド(開発中に別ターミナルで実行)
npm run watch
```

### 特定のデモを指定して起動する(デバッグ用)

クエリパラメータ `?demo=demoXX` を付けると、ランダム選択を無視して指定したデモを強制的に起動できます。

```
http://localhost:8080/?demo=demo03
```

### 音量調整・再生中デモの確認

画面上で **右クリック**(コンテキストメニュー)すると、以下を表示するパネルが開きます。

- 現在再生中のデモ名
- マスターボリュームスライダー(0〜150%、既定100%)

スライダーで調整した音量は `localStorage` に保存され、次回アクセス時にも引き継がれます。パネルの外側をクリックするか `Esc` キーで閉じます。

## プログラム構成

```
03_megademo/
├── index.html                 # エントリーHTML(canvas + スタート画面 + 右クリックメニュー)
├── docs/
│   └── DEMO_MODULE_INTERFACE.md  # プレーヤー ⇔ デモ本体の IF仕様書(第三者向け)
├── shared/
│   └── types.ts                # DemoModule インターフェース(player/demos 共通の契約)
├── player/
│   ├── Player.ts                # 起動処理・GL/Audio初期化・rAFループ・自動サイクル・
│   │                            # コンテキストロスト対応・自己回復・マスターボリューム制御
│   ├── DemoLoader.ts            # ランダム選択 + 動的 import のラッパー
│   └── manifest.ts              # demos/ 配下の静的登録リスト
├── demos/
│   ├── common/
│   │   ├── gl-helpers.ts        # シェーダー/テクスチャ生成などの共有ユーティリティ(demo側専用)
│   │   └── mat4.ts              # 自前の最小限の行列・回転関数
│   └── demo01/ …demo05/         # 各デモ本体(index.ts / shaders.ts / params.ts / music.ts)
└── scripts/
    └── serve.mjs                # 依存ゼロの静的ファイルサーバ
```

依存の向きは一方向のみです。

```mermaid
flowchart LR
    shared["shared/types.ts<br/>(DemoModule)"]
    player["player/<br/>Player.ts / DemoLoader.ts / manifest.ts"]
    demos["demos/demoXX/<br/>index.ts / shaders.ts / params.ts / music.ts"]
    common["demos/common/<br/>gl-helpers.ts / mat4.ts"]

    player -->|imports interface| shared
    demos -->|implements interface| shared
    player -.->|"動的 import() のみ<br/>(静的importなし)"| demos
    demos -->|opt-in利用| common

    style player fill:#264653,color:#fff
    style demos fill:#2a9d8f,color:#fff
    style shared fill:#e9c46a,color:#000
    style common fill:#2a9d8f,color:#fff
```

- `player` は `demos/demoXX` を**動的 `import()`** でしか参照しません(どのデモがあるかは `manifest.ts` にのみ列挙され、特定デモへの静的依存は存在しません)。
- `demos/demoXX` は `player` に一切依存しません。依存するのは中立の契約である `shared/types.ts` と、demo側だけの共有ユーティリティ `demos/common/` です。

### 各モジュールの役割

| ファイル | 役割 |
|---|---|
| `shared/types.ts` | `DemoModule` インターフェース(`name` / `resolution` / `init()` / `render()` / `dispose()`)を定義。player と demos の唯一の共通契約。詳細は [IF仕様書](./docs/DEMO_MODULE_INTERFACE.md) を参照。 |
| `player/manifest.ts` | 5つのデモを `{ id, importFn }` の静的配列として登録。ブラウザには `fs.readdir` 相当がないため、「自動列挙」はこの手書きマニフェストで代替。 |
| `player/DemoLoader.ts` | マニフェストからランダムに1件選ぶ `pickRandomEntry()` と、選ばれた1件だけを動的 import する `loadDemo()`。 |
| `player/Player.ts` | 起動シーケンス全体(後述)、WebGLコンテキストロストからの自動復旧、連続失敗時の自己回復(別デモへの切替リトライ)、マスターボリューム(`GainNode`)と右クリックメニューUIの制御を行うエントリーポイント。 |
| `demos/common/gl-helpers.ts` | シェーダーコンパイル・プログラムリンク・フルスクリーンクアッド・テクスチャ生成(`UNPACK_FLIP_Y_WEBGL` 設定済み)・HSL→RGB変換など、各デモが共通で使うWebGLユーティリティ。 |
| `demos/common/mat4.ts` | 依存ライブラリなしで実装した最小限の4x4/2D回転行列関数(`rotateX`/`rotateY`/`perspective`/`multiply` など)。 |
| `demos/demoXX/index.ts` | `DemoModule` を実装するファクトリ関数(デフォルトエクスポート)と、ランダムパラメータ生成関数 `generateRandomParams`(名前付き再エクスポート)。 |
| `demos/demoXX/shaders.ts` | GLSL ES 1.00 のシェーダーソース文字列。 |
| `demos/demoXX/params.ts` | 色・速度・周波数・形状などをランダム生成する関数。 |
| `demos/demoXX/music.ts` | Web Audio の `OscillatorNode` 等ネイティブノードのみで組んだチップチューン風ループ再生。マスターボリューム制御を効かせるため、必ずプレーヤーから渡される `audioDestination` に接続する。 |

## プレーヤー ⇔ デモ本体 インターフェース概要

新しいデモモジュールをサードパーティが追加できるよう、プレーヤーとデモ本体の契約を仕様書として切り出しています。**詳細な規約・チェックリストは [docs/DEMO_MODULE_INTERFACE.md](./docs/DEMO_MODULE_INTERFACE.md) を参照してください。** ここでは概要のみ示します。

```ts
// shared/types.ts
export interface DemoModule {
  name: string;
  resolution: { width: number; height: number };
  init(
    gl: WebGLRenderingContext,
    audioContext: AudioContext,
    audioDestination: AudioNode,   // 必ずここに音声を接続する(audioContext.destination には直接繋がない)
    params: any
  ): Promise<void>;
  render(time: number): void;      // time は init() からの相対経過秒数
  dispose(): void;                 // 生成した GL リソース・音声を確実に解放する
}
```

- 各デモの `index.ts` は、この `DemoModule` を生成するファクトリ関数を **デフォルトエクスポート**し、ランダムパラメータ生成関数 `generateRandomParams` を **名前付きエクスポート**する。
- デモは `player/` の何も import してはいけない(依存してよいのは `shared/types.ts` と `demos/common/` のみ)。プレーヤーは逆に、`player/manifest.ts` に列挙されたデモを動的 `import()` でロードするだけで、デモの内部実装を一切知らない。
- `audioDestination` はプレーヤーが保持するマスターボリューム用の `GainNode`。ここに接続することで、右クリックメニューの音量スライダーが全デモに一様に効く。
- `dispose()` は次のデモの `init()` が呼ばれる直前に必ず呼ばれる。GLリソースの解放に加え、自分が変更したグローバルGL状態(`DEPTH_TEST` の有効化など)は `render()` の冒頭で毎フレーム明示的に設定し直すことが推奨される(前のデモの残留状態に依存しないため)。

## 処理フロー

### 起動シーケンス

```mermaid
sequenceDiagram
    participant User as ユーザー
    participant HTML as index.html
    participant Player as player/Player.ts
    participant Loader as DemoLoader / manifest
    participant Demo as demos/demoXX

    User->>HTML: ページを開く
    HTML->>Player: <script type="module"> で読み込み
    Player->>User: スタートオーバーレイを表示
    User->>Player: クリック / キー入力
    Player->>Player: AudioContext を生成 & resume()<br/>(自動再生ポリシー対応)
    Player->>Player: masterGain(GainNode) を生成し destination に接続<br/>保存済みボリュームを localStorage から復元
    Player->>Player: canvas.getContext('webgl') で WebGL1 初期化<br/>webglcontextlost/restored リスナーを登録
    Player->>Loader: pickRandomEntry() でデモをランダム選択
    Loader->>Demo: import() で動的ロード
    Player->>Demo: generateRandomParams() でパラメータ生成
    Player->>Demo: init(gl, audioCtx, masterGain, params)
    Demo->>Demo: シェーダー/テクスチャ/音楽グラフ(masterGain に接続)を構築
    loop 毎フレーム (requestAnimationFrame)
        Player->>Demo: render(time)
    end
    Note over Player: 約25秒後、自動サイクル
    Player->>Demo: dispose()(GLリソース解放・音声停止)
    Player->>Player: 頂点属性配列(enableVertexAttribArray)を全て無効化<br/>(前のデモの残留状態が次のデモに影響しないようにする)
    Player->>Loader: 次のデモをランダム選択(直前と重複しないよう除外)
    Player->>Demo: 次のデモを init()
```

右クリックでコンテキストメニューを開くと、`currentDemo.name` と `masterGain.gain.value` がその場で読み出されて表示されます。音量スライダーの変更は `masterGain.gain.value` に即時反映され、`localStorage` にも保存されます。

### デモ切替(自動サイクル・エラー回復)の内部状態

```mermaid
stateDiagram-v2
    [*] --> Waiting: ページロード
    Waiting --> Initializing: ユーザー操作でスタート
    Initializing --> Running: init() 成功
    Running --> Disposing: 約25秒経過(自動サイクル)
    Disposing --> Initializing: dispose→頂点属性リセット→次デモ init()
    Running --> Recovering: render() で例外
    Initializing --> Recovering: init() で例外
    Recovering --> Disposing: 失敗回数 < 3<br/>0.3秒後に別デモへ切替
    Recovering --> FatalError: 失敗回数 >= 3 連続<br/>(エラーオーバーレイ表示・停止)
    Running --> ContextLost: webglcontextlost イベント
    ContextLost --> Initializing: webglcontextrestored イベント<br/>(GLリソースを再構築)
```

**自己回復の仕組み**: `render()` や `init()` が例外を投げても、プレーヤーは即座に停止しません。失敗したデモを `dispose()` してから0.3秒後に別のランダムなデモへの切替を試み、3回連続で失敗した場合にのみエラーオーバーレイを表示して停止します。また、GPUドライバのリセットやタブのバックグラウンド化などで WebGL コンテキスト自体が失われた場合(`webglcontextlost`)も、復旧イベント(`webglcontextrestored`)を検知して自動的にデモを再初期化します。

## 技術的な特徴・配慮した事項

- **WebGL1 固定・GLSL ES 1.00 のみ**:`gl.getContext('webgl')` を優先し、失敗時のみ `experimental-webgl` にフォールバック。シェーダーは `attribute`/`varying`/`texture2D` のみで記述し、WebGL2固有のAPI(`in`/`out`、`texelFetch` 等)は一切使用していません。
- **依存ライブラリゼロ**:行列演算(`mat4.ts`)やパレット生成(HSL→RGB)まで全て自前実装。npm パッケージはビルド用の `typescript` のみ。
- **Player/Demo の疎結合**:`shared/types.ts` の `DemoModule` インターフェースのみを共通契約とし、Player は各デモを動的 `import()` でロードするため、デモ側は Player の実装を一切知る必要がありません。デモの追加は `manifest.ts` に1行足すだけです。
- **自動再生ポリシーへの対応**:ブラウザはユーザー操作なしに音声再生を許可しないため、明示的な「クリックで開始」オーバーレイを挟み、そのイベントハンドラ内で `AudioContext` を生成・`resume()` しています。
- **レトロな見た目の再現**:各デモは 320×200〜384×240 程度の低解像度で描画し、CSS の `image-rendering: pixelated` と整数倍スケーリングで、ドットの効いたクリスプな拡大表示を実現しています。
- **リソースライフサイクルの統一パターン**:各デモは `init()` で生成した WebGL プログラム/バッファ/テクスチャと、`music.ts` が返す `{ stop() }` ハンドルを `dispose()` で確実に解放します。Player は必ず「前のデモの `dispose()` → 次のデモの `init()`」の順で呼ぶため、デモ切替時に音声が重複したり GL リソースがリークしたりしません。
- **WebGL1 制約下でのエフェクト近似**:実機のような走査線単位のラスター操作(Copper List)は WebGL1 では不可能なため、フラグメントシェーダーの sin波合成とパレットテクスチャ参照で視覚的に近い効果を再現しています(`demo01`/`demo02`)。同様に Starfield の奥行き表現は頂点シェーダーでの透視除算、3Dワイヤーフレームは自前の行列演算によるMVP変換で実現しています。
- **エラーハンドリングと自己回復**:シェーダーのコンパイル/リンクエラーは `gl.getShaderInfoLog` / `gl.getProgramInfoLog` を含めて例外化し、コンソールとオンページのエラーオーバーレイ双方に表示します。`render()`/`init()` の例外や WebGL コンテキストロスト(`webglcontextlost`)からは自動的に復旧を試み、画面が真っ暗のまま固まらないようにしています(詳細は後述)。
- **デモ切替時のGLグローバル状態の完全リセット**:あるデモが `gl.enableVertexAttribArray()` で有効化した頂点属性は、`dispose()` を呼んでも自動的には無効化されません。次のデモがそのスロットにバッファをバインドしないまま `drawArrays` すると `INVALID_OPERATION` で描画が失敗し、画面が真っ暗になります。Player はデモ切替のたびに `gl.disableVertexAttribArray()` を全スロットに対して呼び、この種の状態リークを防いでいます。
- **マスターボリューム制御**:`AudioContext.destination` に直接つなぐと音量調整の手段がなくなるため、Player が生成する `GainNode`(`audioDestination`)を全デモの音声グラフの出力先として共通化し、右クリックメニューのスライダーで一括制御できるようにしています。設定値は `localStorage` に永続化されます。

## 使用上の注意事項

- **音声はユーザー操作なしに再生されません**。ページを開いただけでは無音・無描画の状態で待機し、スタート画面のクリック/キー入力が必須です。
- **WebGL1 非対応環境では動作しません**。`getContext('webgl')` / `getContext('experimental-webgl')` の両方が失敗した場合、エラーオーバーレイを表示して停止します。
- ソースはあくまで `.ts` であり、**ブラウザは直接実行できません**。必ず `npm run build` で `dist/` に生成した ES Modules 経由で読み込んでください(`index.html` は `dist/player/Player.js` を参照します)。
- `.js` に対して正しい `Content-Type`(`application/javascript`)を返さないサーバで配信すると、モジュールとして読み込まれずエラーになります。同梱の `scripts/serve.mjs` はこれに対応済みです。他の静的サーバを使う場合は MIME タイプの設定に注意してください。
- 自動サイクルの間隔は `player/Player.ts` の `AUTO_CYCLE_SECONDS`(既定 25秒)で調整できます。`AUTO_CYCLE` を `false` にすると、ランダムに選ばれた1つのデモのみを表示し続けます。
- 音量スライダーは 0〜150% の範囲で調整可能です。100% を超える値はブースト(増幅)であり、デモの内容によっては音割れ(クリッピング)する場合があります。
- 同一デモが3回連続で `init()`/`render()` に失敗した場合、または WebGL コンテキストが失われたまま復旧しない場合は、自動復旧を諦めてエラーオーバーレイを表示し停止します。この場合はページの再読み込みが必要です。
- 新しいデモモジュールを自作・追加する場合の詳細な規約(音声の接続先、GL状態の後始末、パラメータ生成の作法など)は [docs/DEMO_MODULE_INTERFACE.md](./docs/DEMO_MODULE_INTERFACE.md) を参照してください。

## ライセンス

本プロジェクトは [Apache License 2.0](./LICENSE) のもとで公開されています。
