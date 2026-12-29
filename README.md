# 姫路市予算ビュー（非公式）

市民向けの非公式な解説サイトです。姫路市の公開資料を加工したもので、姫路市やチームみらいが作成したものではありません。

- 元のプログラム: チームみらいの [rs-vis](https://github.com/team-mirai-volunteer/rs-vis)（政府予算ビュー）、[版 `6952c04`](https://github.com/team-mirai-volunteer/rs-vis/tree/6952c04c611ec415a32661342af3be33f1ab5b09)
- 途中の版: [札幌市予算ビュー（非公式）](https://github.com/waqwaq-lab/sapporo-yosan-view)
- 改造した日: 2026年12月28日から
- ライセンス: 元と同じ [AGPL-3.0](LICENSE)

## 画面

| 画面 | 内容 |
|---|---|
| `/issues` | 課題と対応。この画面だけは、作成者の評価・提案・試算を含む |
| `/budget-sankey` | サンキー図。2023〜2026年度の当初予算と、2023〜2025年度の決算（`?b=initial`・`?b=settlement`。決算がある年度は決算を初めに出す）。歳入 → 会計 → 款 → 項 → 目 → 事業。右端に外郭団体の列 |
| `/project-bubble` | バブル図。2026年度予算の983事業を、言葉の近さで並べる。本家のバブル図にそろえ、給与・返済・繰出金などの161件は除く（`app/lib/city-map-scope.ts`）。`?v=policy` は、総合計画の26政策を市民アンケートの実感と伸びで並べた図 |
| `/quality` | 評価一覧。26政策の市の5段階評価と、171の成果指標 |
| `/vendors` | 事業者。工事・設計などの入札結果1,930件（2024・2025年度と2026年度途中まで） |
| `/funds` | 基金。2024・2025年度末の残高と増減 |
| `/analyze` | 自分で分析する。CSV の配布と、AI に渡す依頼文 |
| `/digital-agency` | デジタル庁のダッシュボードへ進む前の案内。必ず札幌市で開くため、姫路市の選び方を示す |
| `/affiliates` | 外郭団体（補助ビュー）。8団体への委託料・補助金 |

## 札幌市版との違い

- 予算書に局ごとの一覧が無いため、「局」の列を「款」にした。「契約（局→事業者）」の図は外した。
- 右端の「出資団体」の列は、姫路市の呼び方に合わせて「外郭団体」（8団体、団体の決算の委託料と補助金）にした。点線で結ぶのは、予算書に団体名か施設名が出る4団体だけ（`app/lib/unified-budget/affiliates.ts`）。
- 市の全事業にわたる評価調書が見つからないため（教育委員会の76事業だけ「点検・評価報告書」に個票がある）、評価一覧は総合計画の政策評価にした（見せ方は本家にそろえ、分布の棒・並べ替えできる表・詳細窓）。バブル図の丸は予算書の事業で、評価の色分けは無い。
- 物品・役務の契約と随意契約の一覧が見つからないため、事業者の画面は工事・設計などの入札結果にした。

## 動かし方

```bash
npm install
npm run dev        # http://localhost:3000/himeji-yosan-view/
npm run build      # 公開用のファイルを out/ に作る
npm start          # out/ を公開版と同じ形の住所で開く。http://localhost:3100/himeji-yosan-view/
npm run typecheck && npm run lint && npm test
```

## 公開するとき

1. `app/lib/product.ts` の `SOURCE_URL` に、このソースコードの公開先を入れる（AGPL-3.0 第13条）。今は `null`。
2. 住所を変えるときは `app/lib/site-url.ts` も直す。
3. `app/lib/city-issues.ts` の `publishedOn` に公開日を入れる。
4. 市議会版も公開したら、`COUNCIL` のリンク先を議案ページに変えられる。

- サンキー図とバブル図の事業の詳細に、2025年度の決算額を出す。合わない事業と、水道・下水道（決算書の額が税抜）は「記載なし」。
- サンキー図の決算（2026-12-29 追加）は、歳入が款ごとの収入済額、歳出が事業ごとの支出済額。市の「実質収支に関する調書」と企業会計決算総括表に一致する。水道・下水道などの企業会計は、税込で載る「項」までで、目と事業は「（内訳なし）」。
- サンキー図の「落札」の列（工事・設計などの入札結果）は、本家と同じく外郭団体（支出先）の右に置く。本家と違い、初めから出す（支出先の列が無いため）。表示設定で隠せる。予算の事業とは結べないため線は引かない。直す場所は `app/lib/unified-budget/awards.ts`。

## データ

予算を直したときは、`npm run generate-himeji-graph` → `node scripts/himeji/layout-programs.mjs`（バブル図の配置）→ `npm run generate-himeji-pages` の順に動かす。

元データと出典は [data/himeji/README.md](data/himeji/README.md)。`npm run generate-himeji-graph` と `npm run generate-himeji-pages` で作り、`validate-` で始まる命令で照合します。
