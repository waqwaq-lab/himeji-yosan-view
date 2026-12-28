/**
 * 姫路市版（2026-12-28 追加）: サンキー図の右端に並べる「外郭団体」の列。純関数。
 *
 * 金額は団体の決算に載る、市からの委託料と補助金で、当初予算の内訳ではない。金額の帯ではつながない。
 * 予算書に団体名か施設名が出る団体だけ、その款と点線で結ぶ。ほかの団体は款を推測せず、線を引かない。
 */
import type { CityAffiliate } from '@/types/city-pages';
import type { UnifiedViewDetails, UnifiedViewFilter, UnifiedViewNode } from '@/types/unified-budget-view';
import { AFFILIATE_YEARS, paymentTotal } from '../city-affiliates';
import { matchesQuery } from '../city-format';

/** 予算書の一般会計で、団体名か施設名が出る款と、その記載。4年度とも載っていることを試験で確かめる */
export const AFFILIATE_KAN: Readonly<Record<string, { kan: string; text: string }>> = {
  姫路市救急医療協会: { kan: '衛生費', text: '休日・夜間急病センターの管理運営及び後送' },
  姫路観光コンベンションビューロー: { kan: '商工費', text: '姫路観光コンベンション事業費' },
  姫路市シルバー人材センター: { kan: '労働費', text: 'シルバー人材センター助成事業費' },
  姫路市中小企業共済センター: { kan: '労働費', text: '姫路市中小企業共済センター助成事業費' },
};

/** 予算の年度に並べる決算の年度。同じ年度が無ければ、公表されている最新の年度 */
export const affiliateYearFor = (budgetYear: number): number =>
  (AFFILIATE_YEARS as readonly number[]).includes(budgetYear) ? budgetYear : Math.max(...AFFILIATE_YEARS);

/** その年度に支払いがあった団体を、図のノードにする。予算の項目だけにかかる条件があるときは、当てはまるか判断できないので出さない */
export function affiliateNodes(items: readonly CityAffiliate[], budgetYear: number, filter: UnifiedViewFilter): UnifiedViewNode[] {
  if (filter.accountTypes.length > 0 || filter.budgetMin.trim() || filter.budgetMax.trim() || filter.projectQuery.trim()) return [];
  const year = affiliateYearFor(budgetYear);
  return items
    .filter(a => filter.ministries.length === 0 || filter.ministries.includes(AFFILIATE_KAN[a.name]?.kan))
    .filter(a => !filter.nameQuery.trim() || matchesQuery(`${a.name} ${a.dept}`, filter.nameQuery))
    .flatMap(a => {
      const y = a.years.find(v => v.year === year), value = y ? paymentTotal(y) : 0;
      return value > 0 ? [{ a, value }] : [];
    })
    .sort((x, y) => y.value - x.value)
    .map(({ a, value }) => ({ id: `affiliate-${a.id}`, name: a.name, value, type: 'recipient', details: { column: 'recipient', affiliate: a } }));
}

interface NodeLike { id: string; details?: UnifiedViewDetails }

/** 款と団体の組。款の列を隠しているときや、款が分からない団体では作らない */
export function affiliateConnectors<N extends NodeLike>(nodes: readonly N[]): Array<{ kan: N; affiliate: N }> {
  const kans = new Map(nodes.filter(n => n.details?.column === 'ministry' && !n.details.aggregated).map(n => [n.details?.ministry, n]));
  return nodes.flatMap(n => {
    const kan = n.details?.affiliate && kans.get(AFFILIATE_KAN[n.details.affiliate.name]?.kan);
    return kan ? [{ kan, affiliate: n }] : [];
  });
}

/** 選んだ点に連なる強調に、款と団体の組を足す。款を選べばその団体、団体を選べばその款 */
export function withAffiliates(related: Set<string>, selectedId: string, nodes: readonly NodeLike[]): Set<string> {
  const out = new Set(related);
  for (const { kan, affiliate } of affiliateConnectors(nodes)) {
    if (kan.id === selectedId) out.add(affiliate.id);
    if (affiliate.id === selectedId) out.add(kan.id);
  }
  return out;
}
