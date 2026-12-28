/**
 * 評価一覧・バブル図・事業者・基金・外郭団体・「自分で分析する」のデータを作る(2026-12-28 姫路市版)。
 *   data/himeji/{hyouka.txt,nyusatsu.json,kikin.json,dantai.json} → public/data/himeji-*.json(.gz)
 *   data/himeji/csv/*.csv → public/downloads/himeji/(そのまま配る)
 * 値の補いや名寄せはしない。--check は書き出さず、保存済みのものと同じかを確かめる。
 */
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync, gzipSync } from 'node:zlib';

const root = new URL('../../', import.meta.url);
const read = p => readFileSync(new URL(p, root), 'utf8');
const json = n => JSON.parse(read(`data/himeji/${n}.json`));
const fail = m => { throw new Error(`照合NG: ${m}`); };
const same = (a, b, m) => { if (a !== b) fail(`${m}: ${a} と ${b}`); };
const checkOnly = process.argv.includes('--check');

// ── 政策評価 ──
const policies = [];
for (const line of read('data/himeji/hyouka.txt').split(/\r?\n/)) {
  if (!line || line.startsWith('#')) continue;
  const p = line.split('|');
  if (/^Q\d/.test(line)) policies.at(-1).questions.push({ no: Number(p[0].slice(1)), text: p[1], previous: Number(p[2]), current: Number(p[3]) });
  else if (line.startsWith('K')) policies.at(-1).kpis.push({ name: p[0].slice(1), base: p[1], target: p[2], actual: p[3] });
  else policies.push({ id: policies.length + 1, field: p[0], name: p[1], bureaus: p[2].split('、'), surveyGrade: p[3], kpiGrade: p[4], page: Number(p[5]), questions: [], kpis: [] });
}
same(policies.length, 26, '政策の数');
same(new Set(policies.flatMap(p => p.questions.map(q => q.no))).size, 50, 'アンケートの質問の数');
for (const p of policies) if (!p.questions.length || !p.kpis.length || !/^[SABCD]{2}$/.test(p.surveyGrade + p.kpiGrade) || p.questions.some(q => !(q.current > 0 && q.current < 100))) fail(p.name);
const policyCsv = [['政策の番号', '分野', '政策', '担当局', '種類', '市の評価(S〜D)', '質問・指標', '基準値(前回)', '目標値', '実績値(今回)', '原本のPDFのページ'],
  ...policies.flatMap(p => [
    ...p.questions.map(q => [p.id, p.field, p.name, p.bureaus.join('、'), '市民アンケート', p.surveyGrade, q.text, `${q.previous}％`, '上げる', `${q.current}％`, p.page]),
    ...p.kpis.map(k => [p.id, p.field, p.name, p.bureaus.join('、'), '成果指標', p.kpiGrade, k.name, k.base, k.target, k.actual, p.page])])];
const csvText = '\uFEFF' + policyCsv.map(r => r.map(c => /[",\n]/.test(String(c)) ? `"${String(c).replaceAll('"', '""')}"` : c).join(',')).join('\r\n') + '\r\n';
if (checkOnly) same(read('data/himeji/csv/seisaku_hyoka.csv'), csvText, '政策評価のCSV'); else writeFileSync(new URL('data/himeji/csv/seisaku_hyoka.csv', root), csvText);

// ── 入札結果(工事・設計など) ──
const bids = json('nyusatsu').map(k => ({ year: k.year, design: k.kind !== '工事', name: k.name, vendor: k.vendor, amount: Number.isSafeInteger(k.amount) && k.amount > 0 ? k.amount : fail(k.name), date: k.date, page: k.page }));

// ── 基金 ──
const funds = json('kikin').map((f, i) => { same(f.previous + f.up - f.down, f.current, f.name); return { id: i + 1, ...f }; });

// ── 外郭団体 ──
const yen = n => n === null ? null : n * 1000;
const affiliates = json('dantai').map(d => ({ ...d, years: d.years.map(y => ({ year: y.year, consign: yen(y.consign), grant: yen(y.grant), income: yen(y.income), balance: yen(y.balance) })) }));
same(affiliates.length, 8, '外郭団体の数');

// ── バブル図(2026年度の事業と、layout-programs.mjs が決めた位置) ──
const MAP = json('map');
const programs = JSON.parse(gunzipSync(readFileSync(new URL('public/data/himeji-budget-2026-initial-graph.json.gz', root))).toString()).nodes.filter(n => n.col === 'program')
  .map(n => { const at = MAP[n.projectId] ?? fail(`配置がない(layout-programs.mjs を動かし直す): ${n.name}`); return { id: n.projectId, name: n.name, url: n.sourceUrl, x: at[0], y: at[1], city: n.city }; });
same(Object.keys(MAP).length, programs.length, '配置と事業の件数');

const outputs = { programs: { items: programs }, policies: { items: policies }, bids: { items: bids }, funds: { items: funds }, affiliates: { items: affiliates } };
const downloads = ['yosan_jigyo_4nen', 'yosan_moku_4nen', 'seisaku_hyoka', 'nyusatsu', 'kikin', 'dantai'].map(n => `${n}.csv`).concat('readme.txt');
if (!checkOnly) for (const d of ['public/data/', 'public/downloads/himeji/']) mkdirSync(new URL(d, root), { recursive: true });
for (const [name, data] of Object.entries(outputs)) {
  const text = JSON.stringify(data), gz = new URL(`public/data/himeji-${name}.json.gz`, root);
  if (checkOnly) same(gunzipSync(readFileSync(gz)).toString('utf8') === text, true, `${name} が元データと違う(作り直しが必要)`);
  else { writeFileSync(new URL(`public/data/himeji-${name}.json`, root), text); writeFileSync(gz, gzipSync(text, { level: 9 })); }
  console.log(`照合OK ${name}: ${data.items.length}件`);
}
for (const name of downloads) {
  const from = new URL(`data/himeji/csv/${name}`, root), to = new URL(`public/downloads/himeji/${name}`, root);
  if (checkOnly) same(readFileSync(from).equals(readFileSync(to)), true, name); else copyFileSync(from, to);
}
