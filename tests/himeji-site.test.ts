import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { PAGES } from '../components/navigation/pages';
import { HIMEJI_BASES_BY_YEAR, himejiGraphFileName, type UnifiedBasis, type UnifiedGraph } from '../types/unified-budget';
import { UNIFIED_FILTER_DEFAULT } from '../types/unified-budget-view';
import { applyFilter, toViewGraph } from '../app/lib/unified-budget/transform';
import { cityColumns, cityRelatedIds, mergeMinistries, splitMinistriesByAccount } from '../app/lib/unified-budget/city-accounts';
import { CITY_SOURCES, SETTLEMENT_SOURCES } from '../app/lib/city-sources';
import { SOURCE_URL } from '../app/lib/product';
import { BASE_PATH, isPagePath, pageUrl, withBase } from '../app/lib/site-url';

const years = Object.keys(HIMEJI_BASES_BY_YEAR).map(Number);
const load = (year: number, basis: UnifiedBasis = 'initial'): UnifiedGraph => JSON.parse(gunzipSync(readFileSync(`public/data/${himejiGraphFileName(year, basis)}.gz`)).toString('utf8'));
/** 市の「各会計予算総括表」の一般会計と合計（千円）。読み取りとは別に、原本から書いた */
const OFFICIAL: Record<number, [number, number]> = { 2023: [223_800_000, 390_938_117], 2024: [236_100_000, 408_604_262], 2025: [258_200_000, 429_730_735], 2026: [261_800_000, 436_996_324] };

test('元データと1円単位で照合できる', () => {
  for (const s of ['graph', 'pages']) assert.match(execFileSync(process.execPath, [`scripts/himeji/generate-himeji-${s}.mjs`, '--check'], { encoding: 'utf8' }), /照合OK/);
});

for (const year of years) {
  test(`${year}年度: 市の総括表の額と一致し、市が公表していない列は無い`, () => {
    const g = load(year), account = g.nodes.filter(n => n.col === 'account');
    assert.equal(account.length, year === 2023 ? 12 : 11);
    assert.equal(account.find(n => n.name === '一般会計')?.value, OFFICIAL[year][0] * 1000);
    assert.equal(g.metadata.totals.gross, OFFICIAL[year][1] * 1000);
    assert.equal(g.nodes.filter(n => ['program-spending', 'recipient', 'award'].includes(n.col)).length, 0);
    assert.ok(g.nodes.filter(n => n.col === 'program').every(n => n.city && n.city.history.find(h => h.year === year)?.amount === n.value));
    for (const d of g.metadata.documents ?? []) assert.ok(CITY_SOURCES.some(s => s.year === year && s.url === d.url));
    for (const n of g.nodes.filter(n => n.col === 'program')) assert.ok(CITY_SOURCES.some(s => s.year === year && n.sourceUrl?.startsWith(`${s.url}#page=`)), n.name);
  });

  test(`${year}年度: 会計・款・事業の内訳が、別の会計と混ざらない`, () => {
    const view = toViewGraph(load(year)), split = splitMinistriesByAccount(view);
    const programs = view.nodes.filter(n => n.details.column === 'program');
    const totals = (g: typeof view) => new Map([...g.nodes.map(n => [n.id, n.value] as const)].sort());
    assert.deepEqual(totals(mergeMinistries(split)), totals(view));
    for (const a of view.nodes.filter(n => n.details.column === 'account')) {
      const rows = cityColumns(split, a.id, 'down').get('program') ?? [];
      const own = new Map(programs.filter(p => p.details.city?.account === a.name).map(p => [p.id, p.value]));
      assert.equal(rows.length, own.size, a.name);
      for (const r of rows) assert.ok(Math.abs(r.value - (own.get(r.id) ?? -1)) < 1, `${a.name} ${r.name}`);
      assert.equal([...cityRelatedIds(view, split, a.id)].filter(id => id.startsWith('prog-')).length, own.size, `${a.name} の強調`);
    }
    for (const p of programs.filter((_, i) => i % 40 === 0)) assert.deepEqual(cityColumns(split, p.id, 'up').get('account')?.map(n => n.name), [p.details.city?.account], p.name);
  });
}

/** 市の「実質収支に関する調書」の一般会計の歳入総額・歳出総額と、企業会計決算総括表の水道・下水道の支出（千円）。原本から書いた */
const OFFICIAL_SETTLED: Record<number, { general: [number, number]; water: number; sewer: number }> = {
  2023: { general: [237_754_043, 228_126_375], water: 9_805_521 + 6_734_623, sewer: 18_813_537 + 19_042_156 },
  2024: { general: [254_438_371, 245_476_363], water: 10_200_767 + 8_370_359, sewer: 19_257_666 + 17_660_289 },
  2025: { general: [263_914_697, 255_045_573], water: 10_297_456 + 8_511_347, sewer: 19_054_354 + 16_131_673 },
};
for (const year of [2023, 2024, 2025]) {
  test(`${year}年度の決算: 市の調書と総括表の額に一致し、会計・事業のつながりが混ざらない`, () => {
    const g = load(year, 'settlement'), find = (name: string) => g.nodes.find(n => n.col === 'account' && n.name === name)!;
    const near = (yen: number | undefined, thousand: number) => assert.ok(Math.abs((yen ?? 0) - thousand * 1000) < 2000, `${yen} と ${thousand}千円`);
    const { general, water, sewer } = OFFICIAL_SETTLED[year];
    near(find('一般会計').revenueAmount, general[0]); near(find('一般会計').value, general[1]);
    near(find('水道事業会計').value, water); near(find('下水道事業会計').value, sewer);
    assert.equal(g.nodes.filter(n => n.col === 'account').length, year === 2023 ? 12 : 11);
    assert.equal(g.metadata.basis, 'settlement');
    for (const d of g.metadata.documents ?? []) assert.ok(SETTLEMENT_SOURCES.some(s => s.year === year && s.url === d.url && s.title === d.title), d.title);
    const programs = g.nodes.filter(n => n.col === 'program');
    for (const n of programs) {
      assert.deepEqual(n.city?.settled && [n.city.settled.year, n.city.settled.amount], [year, n.value], n.name);
      assert.ok(SETTLEMENT_SOURCES.some(s => s.year === year && n.sourceUrl?.startsWith(`${s.url}#page=`)), n.name);
    }
    const kessan = JSON.parse(readFileSync(`data/himeji/kessan_${year}.json`, 'utf8')) as { rows: string[][] };
    for (const r of kessan.rows) for (const name of r.slice(1, 5)) assert.doesNotMatch(name, /歳$|\d$/, '欄外の文字が混ざった名前');
    // 企業会計だけが「内訳なし」
    const lumped = programs.filter(n => !/^一般会計$|特別会計$/.test(n.city!.account));
    assert.ok(lumped.length >= 16);
    for (const n of programs) assert.equal(n.name.includes('（内訳なし）'), lumped.includes(n), n.name);
    // 予算の図と番号が同じ事業は、同じ会計・款・項・目。違う事業の番号を使い回していない
    const budget = new Map(years.flatMap(y => load(y).nodes.filter(n => n.col === 'program').map(n => [n.id, n.name] as const)));
    for (const n of programs) if (budget.has(n.id)) assert.equal(n.name.normalize('NFKC').replace(/[\s・,、－ー-]/g, ''), budget.get(n.id)!.normalize('NFKC').replace(/[\s・,、－ー-]/g, ''));
    const view = toViewGraph(g), split = splitMinistriesByAccount(view);
    for (const a of view.nodes.filter(n => n.details.column === 'account')) {
      assert.equal((cityColumns(split, a.id, 'down').get('program') ?? []).length, view.nodes.filter(n => n.details.column === 'program' && n.details.city?.account === a.name).length, a.name);
    }
  });
}

test('会計の絞り込みは、一般・特別・企業を足すと全体に一致する', () => {
  const base = toViewGraph(load(2026));
  const total = (g: ReturnType<typeof applyFilter>) => Math.round(g.nodes.filter(n => n.details.column === 'program').reduce((s, n) => s + n.value, 0));
  const parts = (['general', 'special', 'enterprise'] as const).map(a => total(applyFilter(base, { ...UNIFIED_FILTER_DEFAULT, accountTypes: [a] })));
  assert.deepEqual(parts, [261_800_000_000, 114_943_325_000, 60_252_999_000]);
});

const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? files(`${dir}/${e.name}`) : [`${dir}/${e.name}`]);
const code = ['app', 'client', 'components'].flatMap(files).filter(f => /\.tsx?$/.test(f));

test('配るファイルは姫路市のものだけ', () => {
  assert.deepEqual(files('public').filter(f => !/^public\/(data\/himeji-|downloads\/himeji\/)/.test(f)), []);
});

test('メニューの画面はすべてあり、API を呼ばず、外部へ送信しない', () => {
  for (const p of PAGES) assert.ok(existsSync(`app${p.href}/page.tsx`), p.href);
  for (const f of code) assert.doesNotMatch(readFileSync(f, 'utf8'), /fetch\(\s*[`'"](?:\/api\/|https?:)|sendBeacon|XMLHttpRequest|team-mir\.ai|support@team-mir|GoogleAnalytics/, f);
});

test('札幌市版の文章や出典が残っていない（もとの版の説明とリンクは除く）', () => {
  for (const f of code) {
    const rest = readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, '').replace(/札幌市版|札幌市予算ビュー|SAPPORO_URL|waqwaq-lab\/sapporo-yosan-view|はじめは札幌市が出る|姫路市ではなく札幌市の数字です|「北海道」「札幌市」と書かれた|「札幌市」を「姫路市」に変える/g, '');
    assert.doesNotMatch(rest, /札幌|sapporo|出資団体|特定随意契約/i, f);
  }
});

test('公開場所の住所: データ・ダウンロード・画面の住所に、リポジトリの名前が付く', () => {
  assert.equal(withBase('/data/x.json'), '/himeji-yosan-view/data/x.json');
  assert.equal(pageUrl('/quality'), 'https://waqwaq-lab.github.io/himeji-yosan-view/quality/');
  for (const p of ['/himeji-yosan-view/quality', '/himeji-yosan-view/quality/']) assert.ok(isPagePath(p, '/quality'));
  // 公開するときに SOURCE_URL を必ず入れる（AGPL-3.0 第13条）。公開前は null
  if (SOURCE_URL !== null) assert.equal(SOURCE_URL, `https://github.com/waqwaq-lab${BASE_PATH}`);
  for (const f of code) assert.doesNotMatch(readFileSync(f, 'utf8'), /fetch\(\s*[`'"]\/|<a\s[^>]*href=["']\/|(?:push|replace)State\([^)]*['"`]\/|<img\s[^>]*src=["']\//, f);
});

test('奨学・学術振興の事業名に入った個人名を伏せてある', () => {
  const rows = [2023, 2024, 2025, 2026].flatMap(y => (JSON.parse(readFileSync(`data/himeji/yosan_${y}.json`, 'utf8')) as { jigyo: string[][] }).jigyo.map(j => j[2]));
  const settled = [2023, 2024, 2025].flatMap(y => (JSON.parse(readFileSync(`data/himeji/kessan_${y}.json`, 'utf8')) as { rows: string[][] }).rows.map(r => r[4]));
  for (const names of [rows, settled]) for (const n of names) if (/^..(奨学金|学術振興助成事業費)$/.test(n)) assert.ok(n.startsWith('一般'), '伏せていない名前がある');
  assert.equal(rows.filter(n => n.startsWith('（個人名')).length, 12);
  assert.equal(settled.filter(n => n.startsWith('（個人名')).length, 9);
});

test('デジタル庁へは、姫路市の選び方の案内を通ってだけ進む', () => {
  for (const f of code) if (!/navigation\/pages\.ts$/.test(f.replaceAll('\\', '/'))) assert.doesNotMatch(readFileSync(f, 'utf8'), /digital\.go\.jp/, f);
  const guide = readFileSync('app/digital-agency/page.tsx', 'utf8');
  for (const word of ['札幌市の数字', '兵庫県', '姫路市', 'DIGITAL_AGENCY_URL']) assert.ok(guide.includes(word), word);
});
