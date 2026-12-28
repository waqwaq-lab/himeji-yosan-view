/**
 * 公開ページの一覧。AppHeader（主要ナビ）と PageNavMenu（全件メニュー）とトップページのカードが共有する。
 * 追加するときはここに 1 行足すだけでナビ・メニュー・トップページの 3 箇所に反映される。
 * 札幌市版・姫路市版に改造: 市のデータの画面だけにし、国だけの画面を外した。
 *
 * - `label`: ページタイトル・OGP に使う正式名
 * - `navLabel`: ヘッダーの主要ナビ・メニュー・トップのカードに出す短い名前
 */
interface NavPage { href: string; label: string; navLabel: string; prototype: boolean; description: string; primary: boolean; secondary: boolean }
export const PAGES = [
  { href: '/issues', label: '課題と対応', navLabel: '課題と対応', prototype: false, description: '姫路市の財政の問題点と対応案。この画面だけは、作成者の評価と試算を含む', primary: true, secondary: false },
  { href: '/budget-sankey', label: 'サンキー図', navLabel: 'サンキー図', prototype: false, description: '姫路市の当初予算を、歳入から会計・款・項・事業までひとつながりで追う', primary: true, secondary: false },
  { href: '/project-bubble', label: 'バブルチャート', navLabel: 'バブル図', prototype: false, description: '2026年度予算の983事業を、似た言葉どうし近くに並べる。総合計画の26政策を市民の実感で並べた図にも切り替えられる', primary: true, secondary: false },
  { href: '/quality', label: '評価一覧', navLabel: '評価一覧', prototype: false, description: '市が総合計画の26政策に付けた5段階の評価と、171の成果指標の目標・実績を見る', primary: true, secondary: false },
  { href: '/vendors', label: '事業者別', navLabel: '事業者', prototype: false, description: '市の工事と設計などの入札結果1,930件を、落札した事業者ごとに見る', primary: true, secondary: false },
  { href: '/funds', label: '基金', navLabel: '基金', prototype: false, description: '市の基金の残高と、1年間に増えた額・減った額を見る', primary: true, secondary: false },
  { href: '/analyze', label: '自分で分析する', navLabel: '自分で分析する', prototype: false, description: '市のデータをダウンロードし、ふだん使っているAIに渡して分析する', primary: true, secondary: false },
  { href: '/affiliates', label: '外郭団体への委託料・補助金', navLabel: '外郭団体', prototype: false, description: '市の8つの外郭団体への委託料・補助金と、団体の収支を、2023〜2025年度で見る', primary: false, secondary: true },
] as const satisfies readonly NavPage[];

export type NavPageHref = (typeof PAGES)[number]['href'];

/** ヘッダーの主要ナビに出すページ */
export const PRIMARY_PAGES = PAGES.filter(p => p.primary);

/** 補助ビュー。主要ナビには出さず、メニューの「補助ビュー」とトップの一覧に出す */
export const SECONDARY_PAGES: readonly (NavPage & { href: NavPageHref })[] = PAGES.filter(p => p.secondary);

/**
 * 外部のサイトへのリンク。主要ナビの右端とメニューの「外部サイト」に出し、新しいタブで開く（札幌市版で追加）。
 * デジタル庁のダッシュボードは画面で市町村を選ぶ作りで、開いたときは札幌市が選ばれているため、姫路市を選び直す必要がある（2026-12-26 に札幌市版で確認）。
 */
export const EXTERNAL_LINKS = [
  { href: 'https://www.digital.go.jp/resources/japandashboard/municipal-finance#guidance2.1', label: 'デジタル庁', navLabel: 'デジタル庁', description: 'デジタル庁の「地方財政（市町村ごと）に関するダッシュボード」。画面で兵庫県姫路市を選ぶと、市の決算が見られる（外部サイトを新しいタブで開く）' },
] as const;

/** ヘッダー・トップページで使う製品名（正典は app/lib/product.ts。既存の import 先として再 export） */
export { PRODUCT_NAME, UNOFFICIAL_LABEL } from '@/app/lib/product';
