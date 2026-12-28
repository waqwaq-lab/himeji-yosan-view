/**
 * 「課題と対応」の「財政の顔色」（2026-12-28 姫路市版）。
 * 顔は作成者の点数ではなく、法律の基準だけで機械的に決める。市の数字と基準は 2026-12-28 に原本と照合した。
 */

/** good=どの基準にも届かない、permit=市債の発行に許可が要る、yellow=早期健全化基準以上、red=財政再生基準以上 */
export type HealthLevel = 'good' | 'permit' | 'yellow' | 'red';
export interface HealthRatio { name: string; meaning: string; /** null は赤字なし・数値なし */ value: number | null; previous: number | null; yellow: number; /** null は基準なし */ red: number | null; /** 赤字が無いときの黒字の率（%）。審査意見書の「△」の値を、符号を外して書く */ surplus?: { value: number; previous: number } }

/** 黒字の率の出典。第１－１表と第２－１表の「Ａ／Ｂ×100」（標準財政規模に対する割合。2024年度の値は、前の年の意見書とも一致） */
export const SURPLUS_SOURCE = { title: '令和7年度 姫路市健全化判断比率及び資金不足比率審査意見書', url: 'https://www.city.himeji.lg.jp/shisei/cmsfiles/contents/0000032/32787/R8-3_R7kenzenkahiritsu_shikinhusokuhiritsusinsaikensho.pdf', pages: '10・12ページ' } as const;

export const HEALTH_CHECKED_ON = '2026年12月28日';
/** 実質公債費比率がこの値以上だと、市債の発行に許可が要る */
export const PERMIT_LINE = 18;

/** 市の「令和7年度決算における各種財政指標からみた姫路市」。value は2025年度、previous は2024年度の決算（%） */
export const HEALTH_RATIOS: readonly HealthRatio[] = [
  { name: '実質赤字比率', meaning: '一般会計などの赤字の大きさ', value: null, previous: null, yellow: 11.25, red: 20, surplus: { value: 4.18, previous: 4.51 } },
  { name: '連結実質赤字比率', meaning: '全会計を合わせた赤字の大きさ', value: null, previous: null, yellow: 16.25, red: 30, surplus: { value: 16.22, previous: 15.80 } },
  { name: '実質公債費比率', meaning: '借金の返済の重さ', value: 2.9, previous: 3.7, yellow: 25, red: 35 },
  { name: '将来負担比率', meaning: '将来に残る借金などの重さ', value: null, previous: 3.3, yellow: 350, red: null },
];

/** 4つの比率のうち、いちばん悪いもので決める */
export function healthLevel(ratios: readonly Pick<HealthRatio, 'name' | 'value' | 'yellow' | 'red'>[]): HealthLevel {
  if (ratios.some(r => r.value !== null && r.red !== null && r.value >= r.red)) return 'red';
  if (ratios.some(r => r.value !== null && r.value >= r.yellow)) return 'yellow';
  return ratios.some(r => r.name === '実質公債費比率' && r.value !== null && r.value >= PERMIT_LINE) ? 'permit' : 'good';
}

/** 市の「行財政改革プラン2029」17ページの推計（2024年10月時点。行財政改革をしない場合）。[実質公債費比率, 将来負担比率] */
export const HEALTH_OUTLOOK = [
  { year: 2027, debt: 5.6, burden: 15.6 }, { year: 2028, debt: 6.8, burden: 20.1 }, { year: 2029, debt: 7.3, burden: 25.6 },
] as const;
export const outlookLevel = (o: { debt: number; burden: number }): HealthLevel =>
  healthLevel(HEALTH_RATIOS.map(r => ({ ...r, value: r.name === '実質公債費比率' ? o.debt : r.name === '将来負担比率' ? o.burden : null })));
