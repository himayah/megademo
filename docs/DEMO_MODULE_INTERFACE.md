# デモモジュール インターフェース仕様書

MegaDemo WebGL Player に新しい「デモ本体」を追加したい第三者向けの仕様書です。プレーヤー(`player/`)のソースを読まなくても、この文書だけで動作するデモモジュールを実装できることを目指しています。

対象読者: `demos/demoXX/` に相当する新しいデモモジュールを実装する開発者。

## 1. 全体の契約

プレーヤーとデモ本体の間の契約は、たった1つのTypeScriptインターフェースです。

```ts
// shared/types.ts
export interface DemoModule {
  name: string;
  resolution: { width: number; height: number };
  init(
    gl: WebGLRenderingContext,
    audioContext: AudioContext,
    audioDestination: AudioNode,
    params: any
  ): Promise<void>;
  render(time: number): void;
  dispose(): void;
}
```

デモモジュールは、この `DemoModule` を生成する **ファクトリ関数** をデフォルトエクスポートする `index.ts` を持つ ES Module です。

```ts
// demos/demoXX/index.ts
export default function createDemo(): DemoModule {
  // このクロージャ内に WebGL/WebAudio のリソースを保持する
  return {
    name: '...',
    resolution: { width: 320, height: 200 },
    async init(gl, audioContext, audioDestination, params) { /* ... */ },
    render(time) { /* ... */ },
    dispose() { /* ... */ },
  };
}
```

**プレーヤーはこのファクトリ関数を動的 `import()` でロードするだけで、デモの内部実装には一切関与しません。** 逆に、デモモジュールは `player/` 配下のいかなるファイルも import してはいけません(下記「6. 疎結合の原則」を参照)。

## 2. `DemoModule` の各メンバー

### `name: string`

デモの表示名。右クリックメニューに表示される以外に、ログやエラーメッセージにも使われます。人間が読んで分かる短い英語名を推奨します(例: `'Plasma + Color Cycling'`)。

### `resolution: { width: number; height: number }`

このデモが描画する **論理解像度**(実ピクセル)です。AMIGA時代の質感を再現するため、320×200〜384×240程度の低解像度を想定しています。プレーヤーは `init()` を呼ぶ前にこの値を読み取って `canvas.width` / `canvas.height` をこのサイズに設定し、CSSで整数倍に拡大表示します(`image-rendering: pixelated`)。**`init()` の中でこの値を変更しても無視されます** — `resolution` は `init()` 呼び出し前に確定している必要があります(オブジェクトリテラルとして `return` する時点の値がそのまま使われます)。

### `init(gl, audioContext, audioDestination, params): Promise<void>`

デモの初期化を行います。プレーヤーは新しいデモに切り替えるたびに、**新しいファクトリ呼び出しで作った新しいインスタンス**に対して1回だけ `init()` を呼びます(インスタンスの使い回しはありません)。

| 引数 | 説明 |
|---|---|
| `gl` | プレーヤーが起動時に一度だけ生成した `WebGLRenderingContext`。**セッション全体で使い回される同一インスタンス**です。デモ側で新しいコンテキストを作成してはいけません。 |
| `audioContext` | プレーヤーが起動時に一度だけ生成した `AudioContext`。こちらも使い回されます。 |
| `audioDestination` | **音声出力の接続先。`audioContext.destination` ではなく必ずこの `AudioNode` に接続してください。** プレーヤーはマスターボリューム制御用の `GainNode` をここに渡しており、ユーザーが右クリックメニューで音量を変更できるのはこの仕組みのおかげです。`audioContext.destination` に直接つなぐと、ユーザーの音量操作が効きません。 |
| `params` | このデモ用にランダム生成されたパラメータ(下記「3. パラメータ生成の規約」参照)。 |

`init()` は `async` 関数(または `Promise` を返す関数)である必要があります。シェーダーのコンパイル、テクスチャ生成、音楽グラフの構築などはすべてこの中で行います。

**`init()` が例外を投げた場合**、プレーヤーはそのデモを失敗として扱い、`dispose()` を試みたうえで(そのデモのリソースが一部でも生成されていた場合に備えて)短い遅延の後に別のデモへの切り替えを試みます。連続して複数回失敗するとエラー画面を表示して停止します。

### `render(time: number): void`

`requestAnimationFrame` ループの中で毎フレーム呼ばれます。`time` は **そのデモが `init()` された時点からの経過秒数**(`0` 起点)です。ページ全体の経過時間ではないので、`init()` のたびに `0` から再スタートすると考えて実装してください。

`render()` の中で行うべきこと:
- 必要な `gl.viewport` / `gl.clear` の設定
- 頂点属性・uniform の設定
- `gl.drawArrays` / `gl.drawElements` の呼び出し

`render()` が例外を投げた場合、プレーヤーはそのフレームで描画を打ち切り、`dispose()` を試みたうえで(こちらも)短い遅延の後に別のデモへの切り替えを試みます。**したがって `render()` の中で継続的に例外を投げるバグを埋め込むと、そのデモは二度と選ばれる前に毎回失敗して即座に切り替わる、という状態になり得ます。** 例外を握りつぶす必要はありませんが、`NaN` や範囲外インデックスなど自明に防げる例外は避けてください。

### `dispose(): void`

デモの終了処理です。プレーヤーは次のデモに切り替える **直前に必ず** 現在のデモの `dispose()` を呼びます(呼び出し順序は常に「前のデモの `dispose()` → 次のデモの `init()`」)。

`dispose()` で行うべきこと(下記「4. リソースライフサイクルの規約」も参照):
- `init()` で生成した全ての `WebGLProgram` / `WebGLBuffer` / `WebGLTexture` を `gl.delete*()` で解放する
- `init()` で開始した音声再生を完全に停止する(オシレーターの停止・`disconnect()`・スケジューラーの `clearTimeout` など)
- そのデモが変更したグローバルなGL状態(`gl.enable(gl.DEPTH_TEST)` など)を元に戻す

**注意:** プレーヤーは `dispose()` の前後で、有効化された頂点属性配列(`enableVertexAttribArray`)を自動的にすべて `disableVertexAttribArray` していますが、それ以外のグローバルGL状態(`DEPTH_TEST` の有効/無効、`BLEND` の有効/無効、`clearColor` など)は自動リセットされません。**自分のデモが変更したグローバル状態は、`render()` の冒頭で毎フレーム明示的に設定し直す(disable/enableし直す)実装を強く推奨します。** こうすることで、直前にどのデモが何を有効にしていたかに依存せず、常に正しく描画されます(既存の5デモは全てこの方式で実装されています)。

`dispose()` が例外を投げても、プレーヤーはログに記録するだけで処理を継続します(次のデモの初期化は行われます)。ただし例外を握りつぶさず、リソース解放は確実に行ってください。

## 3. パラメータ生成の規約

`DemoModule.init()` の `params: any` は、プレーヤーが以下のルールで用意します。

1. デモモジュールの `index.ts` は、`generateRandomParams` という **名前付き関数を追加でエクスポート**してください(デフォルトエクスポートのファクトリ関数とは別に)。

   ```ts
   // demos/demoXX/index.ts
   export { generateRandomParams } from './params.js';
   // または
   export function generateRandomParams(): MyDemoParams { /* ... */ }
   ```

2. プレーヤーはデモを選択した後、`mod.generateRandomParams?.()` を呼び出し、その戻り値を `init()` の `params` 引数として渡します。`generateRandomParams` をエクスポートしていない場合、`params` は空オブジェクト `{}` になります。

3. `generateRandomParams` は **副作用を持たず、呼ぶたびに新しいランダム値を返す純粋な関数**にしてください(`WebGLRenderingContext` や `AudioContext` に依存しない、純粋なデータ生成のみ)。

4. `init()` 側では、`params` が期待した形かどうかを次のように判定するパターンを推奨します(既存の5デモが採用しているパターン)。

   ```ts
   async init(gl, audioContext, audioDestination, incomingParams) {
     const params =
       incomingParams && Object.keys(incomingParams).length > 0
         ? (incomingParams as MyDemoParams)
         : generateRandomParams();
     // ...
   }
   ```

   これにより、`?demo=demoXX` のようにプレーヤーが `params` なしでデモを直接指定した場合でも、デモ自身が単体でランダムパラメータを生成して動作します。

5. デモ固有のパラメータ型(色・速度・周波数・形状など)は自由に設計してください。プレーヤー側は型を一切関知しません(`any` として扱われます)。

## 4. リソースライフサイクルの規約

全デモ共通で以下のパターンを踏襲してください(`demos/demo01`〜`demo05` が実例です)。

- ファクトリ関数のクロージャ内に、`gl`・コンパイル済み `WebGLProgram`・`WebGLBuffer`・`WebGLTexture`・キャッシュした uniform/attribute location・音声停止用ハンドルを保持する。
- `init()` で生成したリソースは、対応する `dispose()` の呼び出しで**必ず全て解放**する。生成したのに解放し忘れたリソースがあると、長時間の自動サイクル運用でメモリ・GPUリソースが漸増します。
- 音楽の開始・停止は `{ stop(): void }` 型のハンドル(`shared/types.ts` の `AudioHandle`)を介して行う。`dispose()` から必ず `stop()` を呼ぶ。
- `render()` の中で新規にオブジェクトを確保しない(毎フレームの `new Float32Array(...)` などは避け、`init()` で確保済みの配列を使い回す)。

### 共有ユーティリティ

`demos/common/` はプレーヤーに依存しない、**デモ側専用**の共有コードです。新しいデモモジュールから自由に import して構いません。

| ファイル | 提供する機能 |
|---|---|
| `demos/common/gl-helpers.ts` | `compileShader` / `createProgram`(コンパイル・リンクエラーを分かりやすい例外に変換) / `createFullscreenQuad` / `bindFullscreenQuad` / `createTexture` / `createTextureFromCanvas`(`UNPACK_FLIP_Y_WEBGL` を正しく設定済み) / `makePaletteTexture` / `hslToRgb` |
| `demos/common/mat4.ts` | 依存ライブラリなしの最小限の4x4行列・2D回転関数(`identity` / `multiply` / `rotateX` / `rotateY` / `rotateZ` / `translate` / `perspective` / `rotate2D`) |

新しいデモが `demos/common/` に無い汎用処理を必要とする場合は、そのデモ専用ファイルに実装するか、他デモからも再利用できると判断した場合のみ `demos/common/` に追加してください(むやみに共有ファイルを肥大化させないこと)。

## 5. WebGL1 / GLSL ES 1.00 の制約

- `gl` は **WebGL1**(`WebGLRenderingContext`)です。WebGL2 固有のAPI(`gl.createVertexArray` 等)は使用できません。
- シェーダーは **GLSL ES 1.00** で記述してください。`attribute` / `varying` を使用し、`in` / `out`、`texelFetch` などの WebGL2/GLSL ES 3.00 構文は使用禁止です。
- `for` ループで配列を可変長インデックスアクセスする場合、ループの上限は **コンパイル時定数**である必要があります(ドライバによっては可変長ループ変数での配列インデックスアクセスを許可しないため)。
- テクスチャは 2のべき乗サイズ(POT)である必要はありませんが、`REPEAT` ラップモードを使う場合はPOTサイズが必須です。NPOTテクスチャで繰り返し表現が必要な場合は、シェーダー側で `fract()` を使い、ラップモードは `CLAMP_TO_EDGE` にしてください(`demo01` のスクロールテキストがこの手法の実例です)。

## 6. 疎結合の原則(プレーヤーとの依存関係)

```mermaid
flowchart LR
    shared["shared/types.ts<br/>(DemoModule)"]
    player["player/"]
    demos["demos/demoXX/"]

    player -->|imports interface| shared
    demos -->|implements interface| shared
    player -.->|"動的 import() のみ"| demos

    style player fill:#264653,color:#fff
    style demos fill:#2a9d8f,color:#fff
    style shared fill:#e9c46a,color:#000
```

- デモモジュールは `player/` 配下のいかなるファイルも **import してはいけません**。依存してよいのは `shared/types.ts` と `demos/common/` のみです。
- プレーヤーは特定のデモファイルを静的 `import` しません。存在するデモは `player/manifest.ts` の配列にのみ列挙され、プレーヤーはそこから動的 `import()` で読み込みます。

## 7. 新しいデモを追加する手順

1. `demos/demoXX/`(`XX` は連番、または分かりやすい名前)ディレクトリを作成し、以下の4ファイルを置く。

   | ファイル | 内容 |
   |---|---|
   | `index.ts` | `DemoModule` を実装するデフォルトエクスポートのファクトリ関数 + `generateRandomParams` の名前付きエクスポート |
   | `shaders.ts` | GLSL ES 1.00 のシェーダーソース文字列(`export const xxxShaderSource = \`...\`;`) |
   | `params.ts` | `generateRandomParams()` の実装とパラメータ型定義 |
   | `music.ts` | `startMusic(audioContext, destination, params): AudioHandle` の実装 |

2. `player/manifest.ts` に1行追加する。

   ```ts
   export const demoManifest: DemoManifestEntry[] = [
     // ...既存のエントリ
     { id: 'demoXX', importFn: () => import('../demos/demoXX/index.js') },
   ];
   ```

3. `npm run build` でエラーが出ないことを確認する。

4. `http://localhost:8080/?demo=demoXX` で単体起動し、目視で動作確認する(ランダムサイクルに任せず、確実にそのデモだけを検証できます)。

5. 他のデモから連続して自動サイクルで切り替わってきた場合でも正しく描画されるか確認する(前のデモが変更したGL状態が残っていても壊れないか、という観点)。`render()` の冒頭で自分が使う `gl.enable`/`gl.disable` 系の状態を明示的に設定しているかを再確認してください。

## 8. チェックリスト(実装後の確認事項)

- [ ] `demos/demoXX/index.ts` が `player/` の何も import していない
- [ ] `init()` の第4引数 `audioDestination` に音声グラフを接続している(`audioContext.destination` に直接つないでいない)
- [ ] `dispose()` で `init()` 中に生成した全ての `WebGLProgram` / `WebGLBuffer` / `WebGLTexture` を削除している
- [ ] `dispose()` で音声(オシレーター・スケジューラー)を完全に停止している
- [ ] `render()` の冒頭で、自分が使うGLグローバル状態(`DEPTH_TEST` / `BLEND` など)を明示的に設定している(前のデモの残留状態に依存していない)
- [ ] シェーダーが GLSL ES 1.00 のみで書かれている(WebGL2構文を使っていない)
- [ ] `generateRandomParams()` が副作用なしにランダムな値を返す
- [ ] `player/manifest.ts` にエントリを追加した
- [ ] `?demo=demoXX` による単体起動、および他デモからの自動切替後の両方で正しく描画されることを確認した
