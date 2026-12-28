/** 姫路市版: サンキー図の「落札」の列（2026-12-28 追加） */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import type { CityBidsFile } from '@/types/city-pages';
import { UNIFIED_COLUMNS } from '@/types/unified-budget';
import { HIMEJI_PRESET_COLUMNS, UNIFIED_FILTER_DEFAULT as f } from '@/types/unified-budget-view';
import { awardNodes, hasAwards, windowAwards } from '@/app/lib/unified-budget/awards';
import { VENDOR_NOTES } from '@/app/lib/city-vendors';
import { offsetToReveal } from '@/app/lib/unified-budget/transform';
import { presetOf } from '@/client/components/unified-budget/UnifiedViewSelect';

const { items } = JSON.parse(gunzipSync(readFileSync('public/data/himeji-bids.json.gz')).toString()) as CityBidsFile;
/** 読み取りの元データから、年度の件数と合計を別に数える */
const source = JSON.parse(readFileSync('data/himeji/nyusatsu.json', 'utf8')) as { year: number; amount: number; vendor: string }[];
const total = (nodes: { value: number }[]) => nodes.reduce((s, n) => s + n.value, 0);

test('年度ごとの合計と事業者の数が、入札結果の元データと一致する', () => {
  for (const [year, count] of [[2024, 743], [2025, 658], [2026, 529]]) {
    const own = source.filter(b => b.year === year), nodes = awardNodes(items, year, f);
    assert.equal(own.length, count);
    assert.equal(total(nodes), own.reduce((s, b) => s + b.amount, 0));
    assert.equal(nodes.length, new Set(own.map(b => b.vendor)).size);
    assert.equal(nodes.reduce((s, n) => s + n.details.bidder!.count, 0), count);
    assert.ok(nodes.every((n, i) => i === 0 || n.value <= nodes[i - 1].value));
    assert.equal(new Set(nodes.map(n => n.id)).size, nodes.length);
  }
  assert.equal(hasAwards(2023), false);
  assert.equal(awardNodes(items, 2023, f).length, 0);
});

test('外郭団体の右に置き、「統合」では初めから出す。出しても隠しても見方の判定は変わらない', () => {
  assert.equal(UNIFIED_COLUMNS.indexOf('award'), UNIFIED_COLUMNS.indexOf('recipient') + 1);
  assert.deepEqual((['full', 'rs', 'section'] as const).map(p => HIMEJI_PRESET_COLUMNS[p].includes('award')), [true, false, false]);
  for (const p of ['full', 'rs', 'section'] as const) {
    const without = HIMEJI_PRESET_COLUMNS[p].filter(c => c !== 'award');
    assert.equal(presetOf(without), p);
    assert.equal(presetOf([...without, 'award']), p);
    // 落札のデータが無い2023年度でも同じ
    assert.equal(presetOf(without, UNIFIED_COLUMNS.filter(c => c !== 'award')), p);
  }
});

test('上位だけを並べて残りをまとめても、合計は変わらない', () => {
  const nodes = awardNodes(items, 2025, f);
  for (const offset of [0, 30, 9999]) {
    const shown = windowAwards(nodes, 40, offset);
    assert.equal(shown.length, 41);
    assert.equal(shown.at(-1)!.details.aggregatedCount, nodes.length - 40);
    assert.equal(total(shown), total(nodes));
  }
  assert.equal(windowAwards(nodes, 0).length, nodes.length);
  // まとめた中の事業者を選ぶと、その事業者が出る位置まで動く
  const target = nodes[100], patch = offsetToReveal({ nodes, links: [] }, {}, {}, target.id);
  assert.ok(windowAwards(nodes, 40, patch!.award).some(n => n.id === target.id));
});

test('事業者名でも件名でも絞り込め、予算だけにかかる条件があるときは出さない', () => {
  const hit = awardNodes(items, 2025, { ...f, nameQuery: '舗装' });
  assert.ok(hit.length > 0 && hit.every(n => n.name.includes('舗装') || n.details.bidder!.contracts.some(c => c.name.includes('舗装'))));
  for (const only of [{ ministries: ['土木費'] }, { accountTypes: ['general' as const] }, { budgetMin: '1億' }, { budgetMax: '1億' }, { projectQuery: '道路' }])
    assert.equal(awardNodes(items, 2025, { ...f, ...only }).length, 0);
});

test('注を付けた落札者は、市の一覧にその表記で1件だけあり、報道の額と合う', () => {
  assert.deepEqual(Object.keys(VENDOR_NOTES), ['川グループ']);
  const own = items.filter(b => b.vendor === '川グループ');
  assert.deepEqual(own.map(b => [b.name, b.amount, b.page]), [['姫路市新美化センター整備・運営事業', 45_091_400_000, '0000034239']]);
});
