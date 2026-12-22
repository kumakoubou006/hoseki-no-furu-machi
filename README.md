# 宝石の降る街

天井に宝石が実る地下都市を舞台にした、2〜4人用（CPU対戦可）のブラウザボードゲームです。
掘るか、退くか。重さが地盤の硬度を超えると崩落する、運試しと資源管理のゲームです。

- 公開ページ：https://kumakoubou006.github.io/hoseki-no-furu-machi/
- 遊び方：ブラウザで開くだけ。ひとりで遊ぶ（CPU対戦）ときは通信しません。
- オンライン対戦：2〜4人。部屋を作って招待リンク（`?room=XXXXXX`）を送るか、ランダムマッチ。サーバーは使わず、P2P（WebRTC）でつながります。1手の持ち時間（60〜120秒・なし）を過ぎるとCPUが代わりに指します。相手探しには公開されている Nostr リレーを使います。
- 勝ち方：市場独占・ジュエラー・名誉探窟家・宝石成金の4つ（数値は準備画面で調整できます）。
- CPUの強さは「やさしい・ふつう・つよい」から選べます。ひとり用のゲームは自動で保存され、ホームの「続きから」で再開できます。戦績も端末に残ります。
- 作者：@kuma_koubou006（https://x.com/kuma_koubou006）

## ファイル

- `index.html` … ゲーム本体。HTML・CSS・JavaScript・ライブラリ・フォントをすべて1ファイルに同梱しています。
- `ogp.png` … X などで共有したときに表示されるカード画像（1200×630）。
- イラスト・カード・盤面はすべて canvas で生成、BGMと効果音は Web Audio で合成しています（外部の画像・音声素材は使っていません）。

## 開発

- ソースは `src/`、自動テストは `tests/` にあります。`python3 src/build.py` で組み立て、できた `src/index3d.html` をルートの `index.html` にします（くわしくは `CLAUDE.md`）。
- 組み立てには Python 3 と `fonttools`・`brotli`（フォントの縮小用）が必要です。テストには Node.js と Playwright を使います。

## 同梱しているライブラリとフォント

| 名前 | バージョン | ライセンス | 入手元 |
|---|---|---|---|
| three.js | r128 | MIT License（Copyright © 2010-2021 three.js authors） | https://threejs.org |
| Trystero（nostr 版） | 0.21.8 | MIT License（Copyright Dan Motzenbecker） | https://github.com/dmotz/trystero |
| @noble/secp256k1（Trystero が使用） | 3.3.0 | MIT License（Copyright Paul Miller） | https://github.com/paulmillr/noble-secp256k1 |
| Zen Kaku Gothic New（400・700・900、ゲームで使う文字だけに縮小） | 5.3.2（@fontsource） | SIL Open Font License 1.1（Copyright 2022 The Zen Project Authors） | https://github.com/googlefonts/zen-kakugothic |

それぞれのライセンス全文は、three.js は https://github.com/mrdoob/three.js/blob/r128/LICENSE 、Trystero は https://github.com/dmotz/trystero/blob/main/LICENSE 、@noble/secp256k1 は https://github.com/paulmillr/noble-secp256k1/blob/main/LICENSE 、Zen Kaku Gothic New は https://openfontlicense.org を参照してください。フォントはゲームで使う文字だけに縮小（サブセット化）して同梱しています。

## 規約・プライバシー

ゲーム内のホーム画面「利用規約・プライバシー」から読めます。アクセス解析・広告はありません。端末に保存するのは設定・チュートリアルの表示状態・オンライン対戦の名前などです。オンライン対戦では、つながるためにIPアドレスが対戦相手と中継サーバー（Nostrリレー・STUN）に伝わります。

## お問い合わせ

GitHub の Issues（https://github.com/kumakoubou006/hoseki-no-furu-machi/issues）、または作者の X（@kuma_koubou006）まで。
