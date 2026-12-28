/** 姫路市版: 評価一覧・バブル図・事業者・基金・外郭団体の型（2026-12-28 札幌市版から作り直し）。金額は円。null は「記載なし」で、0円と区別する */
/** 市の評価。S がいちばん高く、D がいちばん低い */
export type Grade = 'S' | 'A' | 'B' | 'C' | 'D';
export interface PolicyQuestion { no: number; text: string; /** 前回（2023年2月）の % */ previous: number; /** 今回（2026年2月）の % */ current: number }
export interface PolicyKpi { name: string; base: string; target: string; actual: string }
/** 総合計画の政策 1 つの評価 */
export interface CityPolicy {
  id: number; field: string; name: string; bureaus: string[]; surveyGrade: Grade; kpiGrade: Grade;
  /** 原本の PDF のページ */
  page: number; questions: PolicyQuestion[]; kpis: PolicyKpi[];
}
/** 工事・設計などの入札 1 件。金額は税抜き */
export interface CityBid { year: number; /** 設計・測量など（件名の言葉から分けた）なら true */ design: boolean; name: string; vendor: string; amount: number; date: string; /** 市のページの番号 */ page: string }
export interface CityFund { id: number; name: string; account: string; previous: number; up: number; down: number; current: number }
export interface AffiliateYear { year: number; consign: number | null; grant: number | null; income: number; balance: number }
/** 市の外郭団体。share は市の出資割合（%）。null は記載なし */
export interface CityAffiliate { id: number; name: string; form: string; dept: string; share: number | null; work: string; url: string; years: AffiliateYear[] }

export interface CityPoliciesFile { items: CityPolicy[] }
export interface CityBidsFile { items: CityBid[] }
export interface CityFundsFile { items: CityFund[] }
export interface CityAffiliatesFile { items: CityAffiliate[] }
/** バブル図の丸 1 つ。2026年度当初予算の事業と、図の中の位置（-1〜1。向きに意味はない） */
export interface CityMapProgram { id: number; name: string; url: string; x: number; y: number; city: import('./unified-budget').CityProgram }
/** area は予算の区分（一般会計は款、そのほかは会計） */
export interface CityMapPoint { pid: string; name: string; area: string; x: number; y: number; item: CityMapProgram }
export interface CityProgramsFile { items: CityMapProgram[] }
