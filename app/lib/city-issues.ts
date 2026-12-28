/**
 * 「課題と対応」（/issues）の数字と試算（2026-12-28 姫路市版で作り直し）。
 * このページだけは作成者の評価と試算を含む。ほかの画面のデータとは混ぜない。
 * 数字は 2026-12-28 に出典の原本と照合した。直すときは REVISIONS に日付と内容を書き足す。
 */

/** 記事の日付。公開するときに publishedOn を、直したときに updatedOn を入れる */
export const ISSUES_DATES: { writtenOn: string; publishedOn: string | null; updatedOn: string | null; checkedOn: string } = {
  writtenOn: '2026年12月28日', publishedOn: '2026年12月28日', updatedOn: null, checkedOn: '2026年12月28日',
};
export const REVISIONS: readonly { on: string; what: string }[] = [{ on: '2026年12月28日', what: 'はじめて書きました。' }];

/**
 * 市の「行財政改革プラン2029」15〜17ページの財政収支見通し（普通会計、億円）。2024年10月1日時点で、行財政改革をしない場合。
 * change=単年度収支、surplus=実質収支、debt=公債費、invest=投資的経費、fund=基金残高、loan=地方債残高
 */
export const OUTLOOK = [
  { year: 2025, change: -8, surplus: 43, debt: 208, invest: 587, fund: 576, loan: 1970 },
  { year: 2026, change: -7, surplus: 36, debt: 227, invest: 440, fund: 544, loan: 1990 },
  { year: 2027, change: -26, surplus: 10, debt: 240, invest: 398, fund: 553, loan: 1986 },
  { year: 2028, change: -17, surplus: -7, debt: 239, invest: 398, fund: 545, loan: 1972 },
  { year: 2029, change: -8, surplus: -15, debt: 230, invest: 487, fund: 522, loan: 2006 },
] as const;
/** 5年間の単年度収支の赤字の合計（市の資料の値） */
export const DEFICIT_TOTAL = 66;

/** 契約のあとに金額が変わった大きな工事（議決した議案書の額、円） */
export const CONTRACT_CHANGES = [
  { name: '手柄山スポーツ施設の整備運営', first: 39950421963, last: 46892920786, when: '2025年12月と2026年10月に増額' },
  { name: '姫路東消防署の新築（建築工事）', first: 1173700000, last: 1387009680, when: '2025年12月に増額、2026年12月に減額' },
  { name: '広畑幹線ほか1路線の橋の下部工事（その4）', first: 825000000, last: 912403937, when: '2026年12月に増額' },
] as const;

/** 対策ごとの1年の効果（億円）。割合は大きさを比べるための仮の値で、実現できるという意味ではない */
export const EFFECTS: readonly { name: string; yearly: number }[] = [
  { name: 'その他経費（物件費・補助費など、721億円）を1%減らす', yearly: 721 * 0.01 },
  { name: '使用料と手数料（約52億円）を10%上げる', yearly: 51.97602 * 0.1 },
  { name: '人件費（383億円）を1%減らす', yearly: 383 * 0.01 },
  // 2026年度予算の訓練等給付費 54.26635億円のうち、市の負担は4分の1
  { name: '障害福祉の訓練等給付費を1%適正にする', yearly: 54.26635 / 4 * 0.01 },
];

/** 中核市平均との比較。値は [姫路市, 中核市平均] */
export interface CityComparison { title: string; note: string; year: string; unit: string; digits: number; values: readonly [number, number] }
export const COMPARISONS: readonly CityComparison[] = [
  { title: '財政力指数', note: '高いほど、自前の収入でまかなえる', year: '2025年度（平均は速報値）', unit: '', digits: 3, values: [0.849, 0.76] },
  { title: '経常収支比率', note: '低いほど、自由に使えるお金がある', year: '2024年度', unit: '%', digits: 1, values: [88.1, 93.2] },
  { title: '実質公債費比率', note: '低いほど、借金の返済が軽い', year: '2024年度', unit: '%', digits: 1, values: [3.7, 5.2] },
  { title: '将来負担比率', note: '低いほど、将来に残る負担が軽い', year: '2024年度', unit: '%', digits: 1, values: [3.3, 16.6] },
  { title: '借金の残高（市民一人当たり）', note: '普通会計。年度末', year: '2025年度（平均は速報値）', unit: '千円', digits: 0, values: [340, 380] },
  { title: '貯金（基金）の残高（市民一人当たり）', note: '普通会計。多いほど、備えがある', year: '2025年度（平均は速報値）', unit: '千円', digits: 0, values: [131, 88] },
];

const F = 'https://www.city.himeji.lg.jp/shisei/cmsfiles/contents/', P = 'https://www.city.himeji.lg.jp/shisei/';
/** 対応案に関係する市議会の議案。公開前は、市の公式の議案書（PDF）へつなぐ */
export const COUNCIL = {
  works: [
    { title: '手柄山スポーツ施設の契約額を約20.8億円増やす変更', when: '令和8年第3回定例会 議案第136号・可決', url: `${F}0000032/32787/R8-3_gian115-137.pdf` },
    { title: '（仮称）新美化センターの建設工事を約363億円で契約', when: '令和8年第4回定例会 議案第151号・同意', url: `${F}0000032/32787/R8-4_gian144-188_hokoku30-42.pdf` },
  ],
  facilities: [
    { title: '市民会館を2026年度末で廃止', when: '令和7年第4回定例会 議案第149号・可決', url: `${F}0000030/30105/R7-4_gian137-163_hokoku25-28.pdf` },
    { title: '市立幼稚園10園を2026年度末で廃止', when: '令和8年第3回定例会 議案第117号・可決', url: `${F}0000032/32787/R8-3_gian115-137.pdf` },
    { title: '市立の3高校を統合し、新しい市立高校を設ける', when: '令和7年第3回定例会 議案第114号・可決', url: `${F}0000030/30105/R7-3_gian103-133.pdf` },
  ],
  saving: [
    { title: '公共施設整備基金への20億円の積み立てを含む補正予算', when: '令和8年第1回定例会 議案第13号・可決', url: `${F}0000032/32787/R8-1_hoseiyosan_gian11-16.pdf` },
  ],
  fees: [
    { title: '放課後児童クラブの負担金を月7,000円から9,000円に引き上げ', when: '令和7年第4回定例会 議案第140号・可決', url: `${F}0000030/30105/R7-4_gian137-163_hokoku25-28.pdf` },
  ],
} as const;
export type CouncilKey = keyof typeof COUNCIL;

export const ISSUE_SOURCES: readonly { group: string; items: readonly { title: string; url: string }[] }[] = [
  { group: '姫路市', items: [
    { title: '令和7年度決算の概要', url: `${P}0000034440.html` },
    { title: '令和7年度決算における各種財政指標からみた姫路市', url: `${P}0000034490.html` },
    { title: '姫路市行財政改革プラン2029（財政収支見通しは15〜17ページ）', url: `${F}0000002/2486/plan2029.pdf` },
    { title: '令和9年度予算編成方針（2026年9月29日）', url: `${F}0000034/34381/R9yosanhenseihousin.pdf` },
    { title: '令和8年度 予算の概要', url: `${P}0000032701.html` },
    { title: '総合計画の政策評価（令和6〜8年度）', url: `${F}0000015/15569/seisakuhyouka_R06-08.pdf` },
    { title: '令和8年度 国への提案・要望', url: `${F}0000004/4179/R8kuni_youbou.pdf` },
  ] },
  { group: '姫路市議会に出された議案', items: [
    { title: '令和8年 市議会提出議案', url: `${P}0000032787.html` }, { title: '令和7年 市議会提出議案', url: `${P}0000030105.html` },
  ] },
];
