/** 姫路市版: 予算データの出典（scripts/himeji/generate-himeji-graph.mjs の docOf と同じ）。2026-12-28 作り直し */
export const CITY_SOURCES: ReadonlyArray<{ year: number; title: string; url: string }> = [
  { year: 2026, title: '令和8年度 一般会計予算', url: 'https://www.city.himeji.lg.jp/shisei/cmsfiles/contents/0000032/32701/R8ippankaikeiyosan.pdf' },
  { year: 2026, title: '令和8年度 特別会計予算', url: 'https://www.city.himeji.lg.jp/shisei/cmsfiles/contents/0000032/32701/R8tokubetukaikeiyosan.pdf' },
  { year: 2026, title: '令和8年度 公営企業会計予算', url: 'https://www.city.himeji.lg.jp/shisei/cmsfiles/contents/0000032/32701/R8koueikigyoukaikeiyosan.pdf' },
  { year: 2025, title: '令和7年度 一般会計予算', url: 'https://www.city.himeji.lg.jp/shisei/cmsfiles/contents/0000030/30034/R7ippankaikeiyosan.pdf' },
  { year: 2025, title: '令和7年度 特別会計予算', url: 'https://www.city.himeji.lg.jp/shisei/cmsfiles/contents/0000030/30034/R7tokubetukaikeiyosan.pdf' },
  { year: 2025, title: '令和7年度 公営企業会計予算', url: 'https://www.city.himeji.lg.jp/shisei/cmsfiles/contents/0000030/30034/R7koueikigyoukaikeiyosan.pdf' },
  { year: 2024, title: '令和6年度 一般会計予算', url: 'https://www.city.himeji.lg.jp/shisei/cmsfiles/contents/0000026/26326/R6ippankaikeiyosan.pdf' },
  { year: 2024, title: '令和6年度 特別会計予算', url: 'https://www.city.himeji.lg.jp/shisei/cmsfiles/contents/0000026/26326/R6tokubetukaikeiyosan.pdf' },
  { year: 2024, title: '令和6年度 公営企業会計予算', url: 'https://www.city.himeji.lg.jp/shisei/cmsfiles/contents/0000026/26326/R6koueikigyoukaikeiyosan.pdf' },
  { year: 2023, title: '令和5年度 一般会計予算', url: 'https://www.city.himeji.lg.jp/shisei/cmsfiles/contents/0000023/23499/R5ippankaikeiyosan.pdf' },
  { year: 2023, title: '令和5年度 特別会計予算', url: 'https://www.city.himeji.lg.jp/shisei/cmsfiles/contents/0000023/23499/R5tokubetukaikeiyosan.pdf' },
  { year: 2023, title: '令和5年度 公営企業会計予算', url: 'https://www.city.himeji.lg.jp/shisei/cmsfiles/contents/0000023/23499/R5koueikigyoukaikeiyosan.pdf' },
];

type Source = { title: string; url: string };
const F = 'https://www.city.himeji.lg.jp/shisei/cmsfiles/contents/';
/** サンキー図の決算（data/himeji/kessan_年度.json と kessan_kigyo.json の title・url と同じ） */
export const SETTLEMENT_SOURCES: ReadonlyArray<Source & { year: number }> = [
  { year: 2025, title: '令和7年度 歳入歳出決算附属書類（事項別明細書）', url: `${F}0000032/32787/R8-3_R7sainyusaishutsukessanhuzokushorui.pdf` },
  { year: 2025, title: '令和7年度 公営企業会計決算書（決算報告書、税込）', url: `${F}0000032/32787/R8-3_R7koueikigyoukaikeikessansho.pdf` },
  { year: 2024, title: '令和6年度 歳入歳出決算附属書類（事項別明細書）', url: `${F}0000030/30105/R7-3_R6sainyusaishutsukessanhuzokushorui.pdf` },
  { year: 2024, title: '令和6年度 公営企業会計決算書（決算報告書、税込）', url: `${F}0000030/30105/R7-3_R6koueikigyoukaikeikessansho.pdf` },
  { year: 2023, title: '令和5年度 歳入歳出決算附属書類（事項別明細書）', url: `${F}0000020/20175/R6-3_R5sainyusaishutsukessanhuzokushorui.pdf` },
  { year: 2023, title: '令和5年度 公営企業会計決算書（決算報告書、税込）', url: `${F}0000020/20175/R6-3_R5koueikigyoukaikeikessansho.pdf` },
];
/** 事業ごとの決算額（サンキー図とバブル図の事業の詳細） */
export const SETTLEMENT_YEAR = 2025;
export const SETTLEMENT_SOURCE: Source = { title: '令和7年度 歳入歳出決算附属書類（事項別明細書）', url: 'https://www.city.himeji.lg.jp/shisei/cmsfiles/contents/0000032/32787/R8-3_R7sainyusaishutsukessanhuzokushorui.pdf' };
/** 総合計画の市民アンケートの報告書（回収数と質問ごとの割合） */
export const SURVEY_SOURCES: readonly Source[] = [
  { title: '市民アンケート報告書（2023年2月）', url: 'https://www.city.himeji.lg.jp/shisei/cmsfiles/contents/0000015/15569/anke-tokekka_R04.pdf' },
  { title: '市民アンケート報告書（2026年2月）', url: 'https://www.city.himeji.lg.jp/shisei/cmsfiles/contents/0000015/15569/anke-tokekka_R07.pdf' },
];
/** 評価一覧・バブル図 */
export const EVALUATION_SOURCES: readonly Source[] = [{ title: '総合計画「ふるさと・ひめじプラン2030」政策評価（令和6〜8年度）', url: 'https://www.city.himeji.lg.jp/shisei/cmsfiles/contents/0000015/15569/seisakuhyouka_R06-08.pdf' }];
/** 事業者 */
export const CONTRACT_SOURCES: readonly Source[] = [{ title: '入札結果情報（工事・コンサル）', url: 'https://www.city.himeji.lg.jp/sangyo/category/4-3-2-1-2-2-0-0-0-0.html' }];
/** 外郭団体 */
export const AFFILIATE_SOURCES: readonly Source[] = [{ title: '姫路市の外郭団体', url: 'https://www.city.himeji.lg.jp/shisei/0000002502.html' }];
/** 基金 */
export const FUND_SOURCES: readonly Source[] = [{ title: '令和7年度 歳入歳出決算附属書類（財産に関する調書）', url: 'https://www.city.himeji.lg.jp/shisei/cmsfiles/contents/0000032/32787/R8-3_R7sainyusaishutsukessanhuzokushorui.pdf' }];
