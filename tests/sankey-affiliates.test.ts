/** 姫路市版: サンキー図の「外郭団体」の列（2026-12-28 追加） */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import type { CityAffiliatesFile } from '@/types/city-pages';
import type { UnifiedGraph } from '@/types/unified-budget';
import { HIMEJI_PRESET_COLUMNS, UNIFIED_FILTER_DEFAULT, type UnifiedViewNode } from '@/types/unified-budget-view';
import { mergeMinistries, splitMinistriesByAccount } from '@/app/lib/unified-budget/city-accounts';
import { toViewGraph } from '@/app/lib/unified-budget/transform';
import { AFFILIATE_KAN, affiliateConnectors, affiliateNodes, affiliateYearFor, withAffiliates } from '@/app/lib/unified-budget/affiliates';

const read = (name: string) => JSON.parse(gunzipSync(readFileSync(`public/data/himeji-${name}.json.gz`)).toString());
const { items } = read('affiliates') as CityAffiliatesFile;
const budget = (year: number) => mergeMinistries(splitMinistriesByAccount(toViewGraph(read(`budget-${year}-initial-graph`) as UnifiedGraph)));
/** 配布している CSV（千円）から、年度の合計を別に数える */
const csv = readFileSync('data/himeji/csv/dantai.csv', 'utf8').trim().split(/\r?\n/).slice(1).map(l => l.split(','));
const fromCsv = (year: number) => csv.filter(r => r[0] === String(year)).reduce((s, r) => s + (Number(r[5]) + Number(r[6])) * 1000, 0);
const f = UNIFIED_FILTER_DEFAULT;

test('4年度とも8団体が並び、合計が配布するCSVと一致する', () => {
  for (const [year, settlement] of [[2023, 2023], [2024, 2024], [2025, 2025], [2026, 2025]]) {
    assert.equal(affiliateYearFor(year), settlement);
    const nodes = affiliateNodes(items, year, f);
    assert.equal(nodes.length, 8);
    assert.equal(nodes.reduce((s, n) => s + n.value, 0), fromCsv(settlement));
  }
});

test('はじめの表示の右は、外郭団体、落札の順になる', () => assert.deepEqual(HIMEJI_PRESET_COLUMNS.full.slice(-2), ['recipient', 'award']));

test('点線は、4年度とも予算書の記載がある4団体だけ', () => {
  assert.equal(Object.keys(AFFILIATE_KAN).length, 4);
  for (const year of [2023, 2024, 2025, 2026]) {
    const view = budget(year);
    for (const [name, { kan, text }] of Object.entries(AFFILIATE_KAN)) {
      assert.ok(items.some(a => a.name === name), name);
      assert.ok(view.nodes.some(n => n.details.column === 'program' && n.details.city?.account === '一般会計'
        && n.details.city.kan === kan && (n.name === text || n.details.city.group === text)), `${year} ${name}`);
    }
    const pairs = affiliateConnectors([...view.nodes, ...affiliateNodes(items, year, f)]);
    assert.deepEqual(pairs.map(p => [p.affiliate.name, p.kan.name]).sort(), Object.entries(AFFILIATE_KAN).map(([n, k]) => [n, k.kan]).sort());
  }
});

test('款と名前で絞り込め、予算だけにかかる条件があるときは出さない', () => {
  assert.deepEqual(affiliateNodes(items, 2026, { ...f, ministries: ['衛生費'] }).map(n => n.name), ['姫路市救急医療協会']);
  assert.deepEqual(affiliateNodes(items, 2026, { ...f, nameQuery: 'シルバー' }).map(n => n.name), ['姫路市シルバー人材センター']);
  for (const only of [{ accountTypes: ['general' as const] }, { budgetMin: '1億' }, { budgetMax: '1億' }, { projectQuery: '道路' }])
    assert.equal(affiliateNodes(items, 2026, { ...f, ...only }).length, 0);
});

test('款を選ぶとその団体が、団体を選ぶとその款だけが強調される', () => {
  const nodes: UnifiedViewNode[] = [...budget(2026).nodes.filter(n => n.details.column === 'ministry'), ...affiliateNodes(items, 2026, f)];
  const kan = nodes.find(n => n.name === '労働費')!.id;
  const own = nodes.filter(n => n.details.affiliate && AFFILIATE_KAN[n.name]?.kan === '労働費').map(n => n.id);
  assert.equal(own.length, 2);
  assert.deepEqual([...withAffiliates(new Set([kan]), kan, nodes)].sort(), [kan, ...own].sort());
  assert.deepEqual([...withAffiliates(new Set([own[0]]), own[0], nodes)].sort(), [kan, own[0]].sort());
});
