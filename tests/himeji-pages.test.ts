/** 評価一覧・バブル図・事業者・基金・外郭団体・課題と対応の数字 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { GRADES, POLICY_FILTER_DEFAULT, POLICY_SORTS, feelingOf, filterPolicies, isWithinError, policyParams, readPolicyFilter, sortPolicies, startsDescending, type PolicySort } from '../app/lib/city-policies';
import { VENDOR_FILTER_DEFAULT, filterContracts, groupVendors, readVendorFilter, sortVendors, vendorParams } from '../app/lib/city-vendors';
import { fundTotals } from '../app/lib/city-funds';
import { paymentTotal } from '../app/lib/city-affiliates';
import { healthLevel, HEALTH_OUTLOOK, HEALTH_RATIOS, outlookLevel } from '../app/lib/city-health';
import { CONTRACT_CHANGES, DEFICIT_TOTAL, EFFECTS, OUTLOOK } from '../app/lib/city-issues';
import type { CityAffiliatesFile, CityBidsFile, CityFundsFile, CityPoliciesFile } from '../types/city-pages';

const load = <T,>(n: string): T => JSON.parse(gunzipSync(readFileSync(`public/data/himeji-${n}.json.gz`)).toString('utf8'));
const policies = load<CityPoliciesFile>('policies').items, bids = load<CityBidsFile>('bids').items;

test('政策評価: 26政策・50の質問・171の指標がそろい、市の評価の分布が原本と同じ', () => {
  assert.equal(policies.length, 26);
  assert.equal(new Set(policies.flatMap(p => p.questions.map(q => q.no))).size, 50);
  assert.equal(policies.reduce((s, p) => s + p.kpis.length, 0), 171);
  assert.equal(policies.map(p => p.surveyGrade + p.kpiGrade).join(' '), 'AA BB BA AC SA AB BB SB AB SB AB BB AB AS SB SA BB AA AB AB BA BA AB BB SS SA');
});
test('政策評価: 実感の平均に、希望や行動を聞いた質問を入れない', () => {
  const tourism = policies.find(p => p.name.startsWith('おもてなし'))!;
  assert.equal(feelingOf(tourism).current.toFixed(1), '64.9');
  const f = POLICY_FILTER_DEFAULT;
  assert.equal(filterPolicies(policies, { ...f, q: '待機児童' }).length, 1);
  assert.equal(filterPolicies(policies, { ...f, kpi: 'C' })[0].name, '国際交流・多文化共生の推進');
});
test('入札: 年度ごとの件数と、事業者ごとの合計が、もとの一覧と一致する', () => {
  // 市のページの表の行数（745・661・529）から、落札者がいなかった行（2・3・0）を引いた数
  assert.deepEqual([2024, 2025, 2026].map(y => bids.filter(b => b.year === y).length), [745 - 2, 661 - 3, 529]);
  const rows = groupVendors(filterContracts(bids, { ...VENDOR_FILTER_DEFAULT, year: null }));
  assert.equal(rows.reduce((s, v) => s + v.amount, 0), bids.reduce((s, b) => s + b.amount, 0));
  assert.ok(rows.every(v => v.worksAmount + v.designAmount === v.amount && v.worksCount + v.designCount === v.count));
  const sorted = sortVendors(rows, 'amount', true);
  assert.ok(sorted.every((v, i) => !i || sorted[i - 1].amount >= v.amount));
  const f = { ...VENDOR_FILTER_DEFAULT, year: 2024, q: '建設', kind: 'design' as const };
  assert.deepEqual(readVendorFilter(new URLSearchParams(vendorParams(f))), f);
});
test('基金: 前年度末に増減を足すと、年度末の額になる', () => {
  const funds = load<CityFundsFile>('funds').items;
  assert.equal(funds.length, 23);
  for (const f of funds) assert.equal(f.previous + f.up - f.down, f.current, f.name);
  assert.deepEqual(fundTotals(funds), { previous: 72_384_877_635, current: 73_276_708_949 });
});
test('外郭団体: 8団体・3年度がそろう', () => {
  const items = load<CityAffiliatesFile>('affiliates').items;
  assert.ok(items.length === 8 && items.every(a => a.years.map(y => y.year).join() === '2023,2024,2025'));
  assert.equal(paymentTotal(items[0].years[2]), 1_452_739_000);
});
test('財政の顔色: 国の基準どおりに決まり、市の推計は2029年度まで基準に触れない', () => {
  assert.equal(healthLevel(HEALTH_RATIOS), 'good');
  assert.ok(HEALTH_OUTLOOK.every(o => outlookLevel(o) === 'good'));
  for (const [v, want] of [[17.9, 'good'], [18, 'permit'], [25, 'yellow'], [35, 'red']] as const) assert.equal(outlookLevel({ debt: v, burden: 0 }), want);
  assert.equal(outlookLevel({ debt: 0, burden: 350 }), 'yellow');
});
test('課題と対応: 見通しと試算の計算が合う', () => {
  assert.equal(-OUTLOOK.reduce((s, o) => s + o.change, 0), DEFICIT_TOTAL);
  // 単年度収支は、その年度の実質収支から前の年度の実質収支を引いた額（2024年度の実質収支は51億円）
  OUTLOOK.forEach((o, i) => assert.equal(o.surplus - (i ? OUTLOOK[i - 1].surplus : 51), o.change, String(o.year)));
  assert.deepEqual(EFFECTS.map(e => e.yearly.toFixed(1)), ['7.2', '5.2', '3.8', '0.1']);
  assert.ok(CONTRACT_CHANGES.every(c => c.last > c.first));
});

test('赤字が無い比率には黒字の率があり、意見書の金額（千円）から計算した値と合う', () => {
  // [2025年度, 2024年度] の黒字額と、標準財政規模。意見書は小数第3位以下を切り捨てている
  const scale = [132_372_415, 128_468_950], surplus: Record<string, number[]> = { 実質赤字比率: [5_543_164, 5_797_686], 連結実質赤字比率: [21_472_625, 20_299_069] };
  const rate = (name: string, i: number) => Math.floor(surplus[name][i] / scale[i] * 10_000) / 100;
  for (const r of HEALTH_RATIOS) {
    if (surplus[r.name]) { assert.equal(r.value, null); assert.deepEqual(r.surplus, { value: rate(r.name, 0), previous: rate(r.name, 1) }, r.name); }
    else assert.equal(r.surplus, undefined, r.name);
  }
});

test('政策評価の表: どの列でも両方の向きに並び、条件は URL に書いて読み戻せる', () => {
  for (const key of Object.keys(POLICY_SORTS) as PolicySort[]) for (const desc of [true, false]) {
    const rows = sortPolicies(policies, key, desc);
    assert.equal(new Set(rows.map(p => p.id)).size, 26, key);
    const f = { ...POLICY_FILTER_DEFAULT, q: '福祉', fields: ['健康福祉', '教育'], kpi: 'B' as const, policy: 5, sort: key, desc };
    assert.deepEqual(readPolicyFilter(new URLSearchParams(policyParams(f))), f);
  }
  assert.equal(policyParams(POLICY_FILTER_DEFAULT), '');
  const by = (key: PolicySort) => sortPolicies(policies, key, startsDescending(key));
  assert.ok(by('feeling').every((p, i, a) => !i || feelingOf(a[i - 1]).current >= feelingOf(p).current));
  assert.ok(by('kpi').every((p, i, a) => !i || GRADES.indexOf(a[i - 1].kpiGrade) <= GRADES.indexOf(p.kpiGrade)));
  // 分布の棒の合計は、成果指標の絞り込みを外した政策の数になる
  const f = { ...POLICY_FILTER_DEFAULT, kpi: 'A' as const };
  assert.equal(filterPolicies(policies, f, true).length, 26);
  assert.equal(filterPolicies(policies, f).length, policies.filter(p => p.kpiGrade === 'A').length);
});

test('市のアンケートの評価は、前回からの伸びだけで決まっている（市の資料の決め方で計算し直すと26政策とも一致）', () => {
  const point = (r: number) => r >= 1.15 ? 5 : r >= 1.05 ? 4 : r >= 0.95 ? 3 : r >= 0.85 ? 2 : 1;
  for (const p of policies) {
    const mean = p.questions.reduce((s, q) => s + point(q.current / q.previous), 0) / p.questions.length;
    assert.equal(mean > 4 ? 'S' : mean > 3 ? 'A' : mean > 2 ? 'B' : mean > 1 ? 'C' : 'D', p.surveyGrade, p.name);
  }
});
test('前回との違いが誤差の範囲を超えるのは、50問のうち22問', () => {
  const questions = [...new Map(policies.flatMap(p => p.questions).map(q => [q.no, q])).values()];
  assert.equal(questions.length, 50);
  assert.equal(questions.filter(q => !isWithinError(q)).length, 22);
  assert.equal(isWithinError({ previous: 40, current: 43.5 }), true);
  assert.equal(isWithinError({ previous: 40, current: 43.7 }), false);
  assert.equal(feelingOf(policies.find(p => p.name.includes('子育て'))!).withinError, false);
  assert.equal(feelingOf(policies.find(p => p.name.includes('上下水道'))!).withinError, true);
});

test('市のアンケートの評価（前回からの伸びだけで決まるS〜D）は、画面に出さない', () => {
  for (const f of ['client/components/city/PolicyDialog.tsx', 'app/quality/page.tsx', 'app/project-bubble/PolicyView.tsx']) assert.doesNotMatch(readFileSync(f, 'utf8'), /surveyGrade|市のアンケートの評価/, f);
});
