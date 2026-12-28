/** 姫路市版: 事業のバブル図（2026-12-28 追加） */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import type { CityProgramsFile } from '@/types/city-pages';
import { excludedCounts, outOfScope } from '@/app/lib/city-map-scope';
import { CHANGES, amountOf, buildLegend, buildSizeScale, changeOf, legendKeyOf, toMapPoints } from '@/app/lib/city-map-view';

const { items } = JSON.parse(gunzipSync(readFileSync('public/data/himeji-programs.json.gz')).toString()) as CityProgramsFile;
const points = toMapPoints(items);
/** 配布している CSV から、2026年度の事業の数と合計（千円）を別に数える */
const csv = readFileSync('data/himeji/csv/yosan_jigyo_4nen.csv', 'utf8').split(/\r?\n/).filter(l => l.startsWith('2026,'));

test('配るデータは2026年度の全事業で、合計が市の総額と一致する', () => {
  assert.equal(items.length, 1144);
  assert.equal(items.length, csv.length);
  assert.equal(new Set(items.map(i => i.id)).size, items.length);
  assert.equal(items.reduce((s, i) => s + amountOf(i, 2026)!, 0), 436_996_324_000);
  assert.ok(points.every(p => p.area && Math.abs(p.x) <= 1 && Math.abs(p.y) <= 1));
});

test('丸は本家と同じ範囲: 給与・返済・繰出金・積立金・予備費などを除いた983件', () => {
  assert.equal(points.length, 983);
  assert.deepEqual(excludedCounts(items).map(e => e.count), [69, 26, 20, 16, 14, 12, 4]);
  assert.equal(points.length + excludedCounts(items).reduce((s, e) => s + e.count, 0), items.length);
  assert.ok(points.every(p => !/報酬給与費|繰出金|積立金|企業債償還|市債償還|減価償却|予備費/.test(p.name)));
  // 紛らわしいものは残す
  for (const name of ['負担金', '市税等還付金', '児童手当給付事業費', '事務費負担金（後期高齢者医療）']) assert.ok(items.some(i => i.name === name && outOfScope(i) === null), name);
});

test('凡例は、どの色分けでも全部の丸を1回ずつ数える', () => {
  for (const mode of ['area', 'change', 'account'] as const) {
    const legend = buildLegend(points, mode);
    assert.equal(legend.reduce((s, e) => s + e.count, 0), points.length, mode);
    for (const e of legend) assert.equal(points.filter(p => legendKeyOf(p, mode, legend) === e.key).length, e.count, e.label);
  }
  assert.deepEqual(buildLegend(points, 'account').map(e => e.label).sort(), ['一般会計', '企業会計', '特別会計'].sort());
  assert.equal(buildLegend(points, 'account').find(e => e.label === '一般会計')?.count, points.filter(p => p.item.city.account === '一般会計').length);
});

test('前年度との違いは、同じ事業が前年度に無ければ増減にしない', () => {
  for (const i of items) {
    const before = amountOf(i, 2025), now = amountOf(i, 2026)!;
    assert.equal(changeOf(i), before === null ? CHANGES[3] : now > before ? '増えた' : now < before ? '減った' : '変わらない');
  }
});

test('予算額が多い事業ほど、丸が小さくなることはない', () => {
  const { radius } = buildSizeScale(points, 'y2026');
  const sorted = [...points].sort((a, b) => amountOf(a.item, 2026)! - amountOf(b.item, 2026)!).map(radius);
  assert.ok(sorted.every((r, i) => i === 0 || r >= sorted[i - 1]) && sorted.at(-1)! > sorted[0]);
});

test('2025年度の決算額: 市の歳出合計と合い、合わない事業と企業会計は記載なし（null）のまま', () => {
  type Row = [string, string, string, string, string, number, number];
  const source = JSON.parse(readFileSync('data/himeji/kessan_2025.json', 'utf8')) as { totals: Record<string, number>; rows: Row[] };
  assert.equal(source.rows.length, 1091);
  assert.equal(source.totals['一般会計'], 255_045_572_586);
  for (const [account, total] of Object.entries(source.totals)) assert.equal(source.rows.filter(r => r[0] === account).reduce((s, r) => s + r[5], 0), total, account);
  // 予算のやりくりの注記（充用・流用・不用額）が事業に混ざっていない
  assert.ok(source.rows.every(r => !/充用$|流用$|不用額$/.test(r[4])));
  const used = new Set<number>();
  for (const i of items) {
    if (!i.city.settled) continue;
    const { amount, page } = i.city.settled;
    const at = source.rows.findIndex((r, k) => !used.has(k) && r[0] === i.city.account && r[1] === i.city.kan && i.name.startsWith(r[4]) && r[5] === amount && r[6] === page);
    assert.ok(at >= 0, i.name); used.add(at);
  }
  assert.equal(used.size, 1039);
  assert.ok(items.filter(i => /(水道|下水道)事業会計/.test(i.city.account)).every(i => i.city.settled === null));
  // 資料の153ページで目で確かめた額
  assert.equal(items.find(i => i.name === '生活保護適正実施推進事業費')?.city.settled?.amount, 27_124_464);
});
