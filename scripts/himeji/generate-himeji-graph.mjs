/**
 * 姫路市の当初予算(data/himeji/yosan_年度.json、千円)を、サンキー図の統合グラフの形
 * (types/unified-budget.ts の UnifiedGraph、円)に変換し、元データの合計と 1 円単位で照合する。
 *
 * 2026-12-28 姫路市版で、札幌市版の generate-sapporo-graph.mjs をもとに作り直した。
 *
 * - 姫路市の予算書には局ごとの予算の一覧が無いため、札幌市版の「局(所管)」の列に「款」を入れる。
 *   款は会計ごとに別の点にする(一般会計の総務費と、介護保険の総務費は別のもの)。
 * - 事業ごとの支出先・再委託は市が一覧で公表していないため、列そのものを作らない(推測で埋めない)。
 * - 2025年度の決算額(data/himeji/kessan_2025.json)は、会計・款・項・目・事業名が完全に一致するものだけに付ける。目の名前が年度で変わった事業は、
 *   下の「他年度の金額」と同じ決まりで2025年度の事業と結べるときだけ、その決算額を使う。合わない事業は null(画面では「記載なし」)。
 *   企業会計(水道・下水道)は、市の決算書の目ごとの額が税抜で、税込の予算と比べられないため、すべて null。
 * - 他年度の金額は、会計・款・まとまり・事業名が完全に一致するものだけを並べる(似た名前では結ばない)。
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const YEARS = [2023, 2024, 2025, 2026];
const root = new URL('../../', import.meta.url);
const FILES = 'https://www.city.himeji.lg.jp/shisei/cmsfiles/contents/';
const DIR = { 2023: '0000023/23499/R5', 2024: '0000026/26326/R6', 2025: '0000030/30034/R7', 2026: '0000032/32701/R8' };
const docOf = (year, account) => {
  const kind = account === '一般会計' ? ['ippankaikeiyosan', '一般会計予算'] : account.endsWith('特別会計') ? ['tokubetukaikeiyosan', '特別会計予算'] : ['koueikigyoukaikeiyosan', '公営企業会計予算'];
  return [`${FILES}${DIR[year]}${kind[0]}.pdf`, `令和${year - 2018}年度 ${kind[1]}`];
};
/** 各会計予算総括表の合計(千円)。読み取りとは別に、ここに書いて照合する */
const OFFICIAL_TOTAL = { 2023: 390938117, 2024: 408604262, 2025: 429730735, 2026: 436996324 };
// 札幌市版の行の形 [目の番号, 局, まとまり, 事業, 金額, 説明, ページ] に合わせ、局の位置に款を入れる
const SOURCE = Object.fromEntries(YEARS.map(year => {
  const s = JSON.parse(readFileSync(new URL(`data/himeji/yosan_${year}.json`, root), 'utf8'));
  const kanOf = m => (s.acc[m[0]] === '一般会計' ? m[1] : `${m[1]}（${shortAccount(s.acc[m[0]])}）`);
  return [year, { ...s, jigyo: s.jigyo.map(([i, head, name, amount, note, page]) => [i, kanOf(s.moku[i]), head, name, amount, note, page]) }];
}));

const GENERAL = '一般会計';
const isEnterprise = name => !name.endsWith('特別会計') && name !== GENERAL;
const accountType = name => (name === GENERAL ? 'general' : isEnterprise(name) ? 'enterprise' : 'special');
const accountId = name => (name === GENERAL ? 'acct-general' : `acct-${isEnterprise(name) ? 'co' : 'sp'}-${name}`);
function shortAccount(name) { return name.replace(/(事業)?(特別)?会計$/, '').replace('事業（', '（'); }
const withAccount = (label, account) => (account === GENERAL ? label : `${label}（${shortAccount(account)}）`);

// 事業を年度をまたいで見分ける鍵。同じ年度に同じ鍵が2つある事業は、目の名前も鍵に加える
const baseKey = (s, j) => [s.acc[s.moku[j[0]][0]], j[1], j[2], j[3]].join('|');
const ambiguous = new Set();
for (const y of YEARS) {
  const seen = new Set();
  for (const j of SOURCE[y].jigyo) {
    const k = baseKey(SOURCE[y], j);
    if (seen.has(k)) ambiguous.add(k);
    seen.add(k);
  }
}
const programKey = (s, j) => {
  const k = baseKey(s, j);
  return ambiguous.has(k) ? `${k}|${s.moku[j[0]][2]}|${s.moku[j[0]][3]}` : k;
};
const amounts = new Map();
for (const y of YEARS) for (const j of SOURCE[y].jigyo) {
  const k = programKey(SOURCE[y], j);
  if (!amounts.has(k)) amounts.set(k, {});
  if (amounts.get(k)[y] !== undefined) throw new Error(`${y}年度: 鍵が重複しています: ${k}`);
  amounts.get(k)[y] = j[4] * 1000;
}
const pidOf = new Map([...amounts.keys()].sort().map((k, i) => [k, i + 1]));

// ── 2025年度の決算額 ──
const SETTLED = JSON.parse(readFileSync(new URL('data/himeji/kessan_2025.json', root), 'utf8'));
for (const [account, total] of Object.entries(SETTLED.totals)) {
  const sum = SETTLED.rows.reduce((t, r) => t + (r[0] === account ? r[5] : 0), 0);
  if (sum !== total) throw new Error(`決算 ${account}: 事業の合計 ${sum} ≠ 市の歳出合計 ${total}`);
}
const settledKey = parts => parts.map(x => x.normalize('NFKC').replace(/[\s・,、－ー\-]/g, '')).join('|');
const once = list => { const m = new Map(); for (const [k, v] of list) m.set(k, m.has(k) ? null : v); return m; };
const settledByKey = once(SETTLED.rows.map(r => [settledKey(r.slice(0, 5)), r]));
if ([...settledByKey.values()].includes(null)) throw new Error('決算に同じ目の同じ事業名が2つある');
const directRow = (s, j) => { const m = s.moku[j[0]]; return settledByKey.get(settledKey([s.acc[m[0]], m[1], m[2], m[3], j[3]])) ?? null; };
const settledOf2025 = new Map(SOURCE[2025].jigyo.map(j => [programKey(SOURCE[2025], j), directRow(SOURCE[2025], j)]));
/** その年度の事業の並びと同じ順で、決算の行か null を返す。1つの決算の行を2つの事業に付けない */
function settledRows(s) {
  const keys = once(s.jigyo.map(j => { const m = s.moku[j[0]]; return [settledKey([s.acc[m[0]], m[1], m[2], m[3], j[3]]), true]; }));
  const direct = s.jigyo.map(j => { const m = s.moku[j[0]]; return keys.get(settledKey([s.acc[m[0]], m[1], m[2], m[3], j[3]])) ? directRow(s, j) : null; });
  const used = new Set(direct.filter(Boolean));
  return s.jigyo.map((j, i) => {
    if (direct[i]) return direct[i];
    const linked = settledOf2025.get(programKey(s, j)) ?? null;
    if (!linked || used.has(linked)) return null;
    used.add(linked);
    return linked;
  });
}

const revenueKind = (name, account) =>
  name === '市税' ? 'tax' : /^市債$|企業債$/.test(name) ? 'bond' : /保険料$/.test(name) ? 'insurance'
    : name === '繰入金' && account !== GENERAL ? 'internal-transfer' : 'other';

function build(year) {
  const s = SOURCE[year];
  const nodes = new Map();
  const edges = new Map();
  const add = (id, node, value) => {
    const found = nodes.get(id);
    if (found) found.value += value;
    else nodes.set(id, { id, ...node, value });
  };
  const flow = (source, target, value) => {
    const k = `${source}\t${target}`;
    const found = edges.get(k);
    if (found) found.value += value;
    else edges.set(k, { source, target, value });
  };

  const revenueTotal = new Map();
  for (const [a, name, v, page] of s.rev) {
    const account = s.acc[a];
    const value = v * 1000;
    if (value <= 0) continue;
    const id = `revenue-${accountId(account)}|${name}`;
    add(id, {
      col: 'revenue', name: withAccount(name, account), revenueAmount: value,
      revenueKind: revenueKind(name, account), revenueCategory: name,
      accountType: accountType(account), organization: account, revenueBasis: 'initial',
      sourceUrl: `${docOf(year, account)[0]}#page=${page}`,
    }, value);
    flow(id, accountId(account), value);
    revenueTotal.set(account, (revenueTotal.get(account) ?? 0) + value);
  }

  const settled = settledRows(s);
  for (const [i, j] of s.jigyo.entries()) {
    const [mokuIndex, bureau, group, title, amount, description, page] = j;
    const [a, kan, kou, moku] = s.moku[mokuIndex];
    const account = s.acc[a];
    const value = amount * 1000;
    const type = accountType(account);
    const common = { accountType: type, ministry: bureau, organization: account, ...(kan ? { kan } : {}) };
    const ids = {
      account: accountId(account),
      ministry: `min-${bureau}`,
      section: `sec-${account}|${kan}|${kou}|${bureau}`,
      koumoku: `km-${account}|${kan}|${kou}|${moku}|${bureau}`,
      program: `prog-${pidOf.get(programKey(s, j))}`,
    };
    add(ids.account, { col: 'account', name: account, accountType: type, organization: account, revenueAmount: revenueTotal.get(account) ?? 0, revenueBasis: 'initial' }, value);
    add(ids.ministry, { col: 'ministry', name: bureau, ministry: bureau }, value);
    add(ids.section, { col: 'section', name: withAccount(kou, account), ...common, sectionName: kou }, value);
    add(ids.koumoku, {
      col: 'koumoku', name: withAccount(moku, account), ...common, sectionName: kou,
      ...(moku ? { subItemName: moku } : {}), sourceUrl: `${docOf(year, account)[0]}#page=${s.moku[mokuIndex][5]}`,
    }, value);
    const history = amounts.get(programKey(s, j));
    add(ids.program, {
      col: 'program', kind: 'rs', name: withAccount(title, account),
      projectId: pidOf.get(programKey(s, j)), rsMinistry: bureau,
      sourceUrl: `${docOf(year, account)[0]}#page=${page}`,
      city: {
        account, ...(kan ? { kan } : {}), kou, ...(moku ? { moku } : {}),
        ...(title && title !== group ? { group } : {}), ...(description ? { description } : {}),
        page, sourceTitle: docOf(year, account)[1],
        history: YEARS.map(y => ({ year: y, amount: history[y] ?? null })),
        settled: settled[i] ? { year: SETTLED.year, amount: settled[i][5], page: settled[i][6] } : null,
      },
    }, value);
    flow(ids.account, ids.ministry, value);
    flow(ids.ministry, ids.section, value);
    flow(ids.section, ids.koumoku, value);
    flow(ids.koumoku, ids.program, value);
  }

  const list = [...nodes.values()];
  const gross = s.moku.reduce((t, m) => t + m[4] * 1000, 0);
  const count = col => list.filter(n => n.col === col).length;
  const zero = { rs: gross, transfer: 0, debt: 0, 'local-transfer': 0, reserve: 0, personnel: 0, 'non-program': 0, unmatched: 0, outside: 0 };
  return {
    metadata: {
      budgetYear: year, basis: 'initial', basisLabel: '当初予算', rsMeasureLabel: '当初予算', rsSheetYear: year,
      hasSpending: false, rsAmountKind: 'budget', basisBudgetType: '当初予算', eraLabel: `令和${year - 2018}年度`, unit: 'yen',
      generatedAt: '2026-12-28T00:00:00+09:00',
      totals: { gross, transfer: 0, net: gross, rsLinked: gross, rsProgram: gross, outside: 0, scaledDown: 0, byKind: zero, agency: 0, overviewNet: null },
      counts: {
        revenue: count('revenue'), account: count('account'), ministry: count('ministry'), organization: 0, section: count('section'), koumoku: count('koumoku'),
        program: count('program'), 'program-spending': 0, recipient: 0, award: 0, edges: edges.size, scaledEdges: 0,
      },
      collapsedAccounts: [],
      notes: [],
      documents: ['一般会計', '卸売市場事業特別会計', '水道事業会計'].map(a => docOf(year, a)).map(([url, title]) => ({ url, title })),
    },
    nodes: list,
    edges: [...edges.values()],
  };
}

/** 元データと 1 円単位で照合する。1 つでも違えば書き出さない */
function verify(year, graph) {
  const s = SOURCE[year];
  const problems = [];
  const same = (label, actual, expected) => { if (actual !== expected) problems.push(`${label}: ${actual} ≠ ${expected}`); };
  const byId = new Map(graph.nodes.map(n => [n.id, n]));
  const inflow = new Map();
  const outflow = new Map();
  for (const e of graph.edges) {
    if (!byId.has(e.source) || !byId.has(e.target)) problems.push(`つながり先が無い: ${e.source} → ${e.target}`);
    outflow.set(e.source, (outflow.get(e.source) ?? 0) + e.value);
    inflow.set(e.target, (inflow.get(e.target) ?? 0) + e.value);
  }
  for (const n of graph.nodes) {
    if (n.col !== 'program') same(`${n.id} 流出`, outflow.get(n.id), n.value);
    // 企業会計は、収入と支出の予定額が同じではない(足りない分は、積み立てたお金などで補う)
    if (n.col === 'account') same(`${n.id} 歳入の流入`, inflow.get(n.id), n.revenueAmount);
    else if (n.col !== 'revenue') same(`${n.id} 流入`, inflow.get(n.id), n.value);
    if (n.col === 'account' && n.accountType !== 'enterprise') same(`${n.id} 歳入と歳出`, n.revenueAmount, n.value);
  }
  s.acc.forEach((account, a) => {
    const of = (rows, i) => rows.filter(r => r[0] === a).reduce((t, r) => t + r[i] * 1000, 0);
    const node = byId.get(accountId(account));
    same(`${account} 歳出`, node?.value, of(s.moku, 4));
    same(`${account} 歳入`, node?.revenueAmount, of(s.rev, 2));
    same(`${account} 歳入の列`, inflow.get(accountId(account)), of(s.rev, 2));
  });
  const kouTotal = new Map();
  for (const m of s.moku) {
    const k = [s.acc[m[0]], m[1], m[2], m[3]].join('|');
    kouTotal.set(k, (kouTotal.get(k) ?? 0) + m[4] * 1000);
  }
  for (const [k, v] of kouTotal) same(`目 ${k}`, graph.nodes.filter(n => n.col === 'koumoku' && n.id.startsWith(`km-${k}|`)).reduce((t, n) => t + n.value, 0), v);
  same('事業の件数', graph.metadata.counts.program, s.jigyo.length);
  const gross = graph.metadata.totals.gross;
  same('各会計予算総括表の合計', gross, OFFICIAL_TOTAL[year] * 1000);
  for (const col of ['account', 'ministry', 'section', 'koumoku', 'program']) same(`${col} の列の合計`, graph.nodes.filter(n => n.col === col).reduce((t, n) => t + n.value, 0), gross);
  if (problems.length) throw new Error(`${year}年度の照合に失敗:\n${problems.slice(0, 20).join('\n')}`);
  const c = graph.metadata.counts;
  console.log(`${year}年度 照合OK 全会計 ${gross.toLocaleString()}円 / 歳入${c.revenue} 会計${c.account} 款${c.ministry} 項${c.section} 目${c.koumoku} 事業${c.program}（うち決算額あり${graph.nodes.filter(n => n.city?.settled).length}）`);
}

for (const year of YEARS) {
  const graph = build(year);
  verify(year, graph);
  if (process.argv.includes('--check')) continue;
  const json = JSON.stringify(graph);
  const file = new URL(`public/data/himeji-budget-${year}-initial-graph.json`, root);
  writeFileSync(file, json);
  writeFileSync(new URL(`${file}.gz`), gzipSync(json, { level: 9 }));
}
