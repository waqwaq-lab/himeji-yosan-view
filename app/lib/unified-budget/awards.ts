/**
 * 姫路市版（2026-12-28 追加）: サンキー図の「落札」の列。純関数。置き場所と出し入れは本家（政府予算ビュー）の落札列にそろえた。
 *
 * 市が公表している工事・設計などの入札結果を、落札した事業者ごとにまとめて並べる。金額は税抜きの落札額で、当初予算の内訳ではない。
 * 本家は国の契約と法人番号・省庁・金額・件名で照合して帯でつなぐが、姫路市の入札結果には担当課も法人番号も無く、
 * 事業ごとの支払先も見つからないため、線は1本も引かない（推測で結ばない）。
 */
import type { CityBid } from '@/types/city-pages';
import { DEFAULT_UNIFIED_TOP_N, UNIFIED_AGGREGATE_UNITS, aggregateId, type UnifiedViewFilter, type UnifiedViewNode } from '@/types/unified-budget-view';
import { matchesQuery } from '../city-format';
import { CONTRACT_YEARS, groupVendors } from '../city-vendors';

/** 入札結果がある年度か（2023年度は無い） */
export const hasAwards = (year: number): boolean => (CONTRACT_YEARS as readonly number[]).includes(year);

/** その年度に落札した事業者を、金額の大きい順に図の点にする。予算の項目だけにかかる条件があるときは、当てはまるか判断できないので出さない */
export function awardNodes(items: readonly CityBid[], year: number, filter: UnifiedViewFilter): UnifiedViewNode[] {
  if (filter.ministries.length > 0 || filter.accountTypes.length > 0 || filter.budgetMin.trim() || filter.budgetMax.trim() || filter.projectQuery.trim()) return [];
  return groupVendors(items.filter(b => b.year === year))
    .filter(v => !filter.nameQuery.trim() || matchesQuery(v.name, filter.nameQuery) || v.contracts.some(c => matchesQuery(c.name, filter.nameQuery)))
    .sort((a, b) => b.amount - a.amount || a.name.localeCompare(b.name, 'ja'))
    .map(v => ({ id: `award-${v.name}`, name: v.name, value: v.amount, type: 'award', details: { column: 'award', bidder: v } }));
}

/** 上位だけを残し、残りを1つにまとめる。帯の無い点は applyTopN が外すため、この列だけ別に数える */
export function windowAwards(nodes: readonly UnifiedViewNode[], limit = DEFAULT_UNIFIED_TOP_N.award, offset = 0): UnifiedViewNode[] {
  if (limit <= 0 || nodes.length <= limit) return [...nodes];
  const start = Math.max(0, Math.min(offset, nodes.length - limit));
  const rest = [...nodes.slice(0, start), ...nodes.slice(start + limit)];
  return [...nodes.slice(start, start + limit), {
    id: aggregateId('award'), name: `${rest.length.toLocaleString()}${UNIFIED_AGGREGATE_UNITS.award}`, type: 'award',
    value: rest.reduce((s, n) => s + n.value, 0),
    details: { column: 'award', aggregated: true, aggregatedCount: rest.length, aggregatedTop: rest.slice(0, 20).map(n => ({ id: n.id, name: n.name, amount: n.value })) },
  }];
}
