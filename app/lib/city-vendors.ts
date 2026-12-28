/** 姫路市版: 工事・設計などの入札結果を事業者ごとにまとめる（2026-12-28 札幌市版から作り直し）。名寄せはせず、市の一覧の表記どおりに数える */
import type { CityBid } from '@/types/city-pages';
import { matchesQuery } from './city-format';

export const CONTRACTS_PATH = '/data/himeji-bids.json';
export const CONTRACT_YEARS = [2026, 2025, 2024] as const;
export const VENDOR_PAGE_SIZE = 100;
export const CONTRACT_KINDS = { works: '工事', design: '設計・測量など' } as const;
export type ContractKind = keyof typeof CONTRACT_KINDS;

/** 市の一覧の表記だけでは誰か分からない落札者への注。報道で補ったことが分かるように書き、名前と集計は市の表記のまま変えない */
export const VENDOR_NOTES: Readonly<Record<string, { text: string; source: string; url: string }>> = {
  川グループ: {
    text: '市のページの表記のままです。報道では、可燃ごみ処理施設の整備運営事業者に、川崎重工業関西支社を代表とする企業グループが約450億9,100万円で選ばれています。金額がほぼ同じため、この落札のことと考えられますが、市の資料では確かめていません。',
    source: '神戸新聞（2026年11月11日）', url: 'https://www.kobe-np.co.jp/news/himeji/202611/0021020861.shtml',
  },
};

export interface CityVendor {
  name: string; amount: number; count: number;
  worksAmount: number; worksCount: number; designAmount: number; designCount: number;
  /** 金額の大きい順 */
  contracts: CityBid[];
}

export const VENDOR_SORTS = {
  amount: '落札額', count: '落札の件数', worksAmount: '工事', designAmount: '設計・測量など', name: '事業者名',
} as const;
export type VendorSort = keyof typeof VENDOR_SORTS;

export interface VendorFilter {
  /** null は全部の年度 */
  year: number | null; q: string; work: string; kind: ContractKind | ''; sort: VendorSort; desc: boolean; page: number; vendor: string;
}
export const VENDOR_FILTER_DEFAULT: VendorFilter = { year: 2025, q: '', work: '', kind: '', sort: 'amount', desc: true, page: 1, vendor: '' };

/** ignoreKind は、種類ごとの内訳を出すとき */
export function filterContracts(items: CityBid[], f: VendorFilter, ignoreKind = false): CityBid[] {
  return items.filter(c => (f.year === null || c.year === f.year)
    && (ignoreKind || !f.kind || c.design === (f.kind === 'design'))
    && (!f.q.trim() || matchesQuery(c.vendor, f.q))
    && (!f.work.trim() || matchesQuery(c.name, f.work)));
}

export function groupVendors(items: CityBid[]): CityVendor[] {
  const map = new Map<string, CityBid[]>();
  for (const c of items) { const list = map.get(c.vendor); if (list) list.push(c); else map.set(c.vendor, [c]); }
  return [...map].map(([name, contracts]) => {
    const sum = (list: CityBid[]) => list.reduce((s, c) => s + c.amount, 0);
    const design = contracts.filter(c => c.design), works = contracts.filter(c => !c.design);
    return {
      name, amount: sum(contracts), count: contracts.length,
      worksAmount: sum(works), worksCount: works.length, designAmount: sum(design), designCount: design.length,
      contracts: [...contracts].sort((a, b) => b.amount - a.amount),
    };
  });
}

export function sortVendors(rows: CityVendor[], key: VendorSort, desc: boolean): CityVendor[] {
  const value = (v: CityVendor) => key === 'name' ? 0 : v[key];
  return [...rows].sort((a, b) => {
    const c = key === 'name' ? a.name.localeCompare(b.name, 'ja') : value(a) - value(b);
    return (desc ? -c : c) || b.amount - a.amount || a.name.localeCompare(b.name, 'ja');
  });
}

export function readVendorFilter(p: URLSearchParams): VendorFilter {
  const y = p.get('fiscalYear'), sort = p.get('sort') as VendorSort | null, page = Number(p.get('page')), kind = p.get('kind');
  return {
    year: y === 'all' ? null : (CONTRACT_YEARS as readonly number[]).includes(Number(y)) ? Number(y) : 2025,
    q: (p.get('q') ?? '').slice(0, 200), work: (p.get('work') ?? '').slice(0, 200),
    kind: kind === 'works' || kind === 'design' ? kind : '',
    sort: sort && Object.hasOwn(VENDOR_SORTS, sort) ? sort : 'amount', desc: p.get('dir') !== 'asc',
    page: Number.isInteger(page) && page > 0 ? page : 1, vendor: p.get('vendor') ?? '',
  };
}
export function vendorParams(f: VendorFilter): string {
  const p = new URLSearchParams({ fiscalYear: f.year === null ? 'all' : String(f.year) });
  for (const k of ['q', 'work', 'kind', 'vendor'] as const) if (f[k]) p.set(k, f[k]);
  if (f.sort !== 'amount') p.set('sort', f.sort);
  if (!f.desc) p.set('dir', 'asc');
  if (f.page > 1) p.set('page', String(f.page));
  return p.toString();
}
