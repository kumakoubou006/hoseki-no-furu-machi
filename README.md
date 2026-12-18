# 宝石の降る街

天井に宝石が実る地下都市を舞台にした、2〜4人用（CPU対戦可）のブラウザボードゲームです。
掘るか、退くか。重さが地盤の硬度を超えると崩落する、運試しと資源管理のゲームです。

- 遊び方：`index.html` をブラウザで開くだけ。インストールや通信は不要です。
- 勝ち方：市場独占・ジュエラー・名誉探窟家・宝石成金の4つ（数値は準備画面で調整できます）。
- 作者：@kuma_koubou006（https://x.com/kuma_koubou006）

## ファイル

- `index.html` … ゲーム本体。HTML・CSS・JavaScript・ライブラリ・フォントをすべて1ファイルに同梱しています（外部への通信なし）。
- イラスト・カード・盤面はすべて canvas で生成、BGMと効果音は Web Audio で合成しています（外部の画像・音声素材は使っていません）。

## 同梱しているライブラリとフォント

| 名前 | バージョン | ライセンス | 入手元 |
|---|---|---|---|
| three.js | r128 | MIT License（Copyright © 2010-2021 three.js authors） | https://threejs.org |
| Zen Kaku Gothic New（400・700・900、ゲームで使う文字だけに縮小） | 5.3.2（@fontsource） | SIL Open Font License 1.1（Copyright 2022 The Zen Project Authors） | https://github.com/googlefonts/zen-kakugothic |

それぞれのライセンス全文は、three.js は https://github.com/mrdoob/three.js/blob/r128/LICENSE 、Zen Kaku Gothic New は https://openfontlicense.org を参照してください。フォントはゲームで使う文字だけに縮小（サブセット化）して同梱しています。

## 規約・プライバシー

ゲーム内のホーム画面「利用規約・プライバシー」から読めます。アクセス解析・広告はありません。端末に保存するのは設定とチュートリアルの表示状態だけです。

## お問い合わせ

GitHub の Issues、または作者の X（@kuma_koubou006）まで。
