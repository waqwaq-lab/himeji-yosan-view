/** 姫路市版: 政策評価の並べ替えと絞り込み（2026-12-28 追加）。点数は付けない。S〜D は市の評価 */
import type { CityPolicy, Grade, PolicyQuestion } from '@/types/city-pages';
import { matchesQuery } from './city-format';

export const POLICIES_PATH = '/data/himeji-policies.json';
export const EVALUATION_PDF = 'https://www.city.himeji.lg.jp/shisei/cmsfiles/contents/0000015/15569/seisakuhyouka_R06-08.pdf';
export const GRADES: readonly Grade[] = ['S', 'A', 'B', 'C', 'D'];
export const GRADE_LABELS: Record<Grade, string> = { S: '著しく進んでいる', A: '十分に進んでいる', B: '順調に進んでいる', C: 'やや遅れている', D: '遅れている' };
export const GRADE_COLORS: Record<Grade, string> = { S: '#0f6b8f', A: '#2a9d8f', B: '#c98a00', C: '#d9582b', D: '#a4262c' };
/** 希望や行動を聞いた質問（31・34・45）。「できている」と感じるかを聞いたものではないので、平均に入れない */
const NOT_FEELING = new Set([31, 34, 45]);
const mean = (list: number[]) => list.reduce((s, v) => s + v, 0) / list.length;
/** 市民アンケートの回収数（前回は2023年2〜3月、今回は2026年2〜3月。どちらも無作為に選んだ3,000人に送った）。報告書の「回収率」の欄 */
export const SURVEY_ANSWERS = { previous: 1596, current: 1370 } as const;
/**
 * 前回との違いが、答える人が変わっただけでも起こりうる大きさか（95%の目安。サイト作成者の計算）。
 * 無作為抽出の割合の差として計算した。40%前後の質問なら、約3.5ポイントまでが誤差の範囲になる。
 */
export function isWithinError(q: Pick<PolicyQuestion, 'previous' | 'current'>): boolean {
  const a = q.previous / 100, b = q.current / 100;
  return Math.abs(b - a) <= 1.96 * Math.sqrt(a * (1 - a) / SURVEY_ANSWERS.previous + b * (1 - b) / SURVEY_ANSWERS.current);
}

/** 政策ごとの「そう思う」の割合の平均と、前回からの増減（サイト作成者の計算）。withinError は、どの質問の違いも誤差の範囲のとき */
export function feelingOf(p: CityPolicy) {
  const own = p.questions.filter(q => !NOT_FEELING.has(q.no));
  const current = mean(own.map(q => q.current)), previous = mean(own.map(q => q.previous));
  return { current, change: current - previous, withinError: own.every(isWithinError) };
}
/** 増減。符号を必ず付ける */
export const signedPoints = (v: number) => `${v > 0 ? '+' : v < 0 ? '−' : '±'}${Math.abs(v).toFixed(1)}`;

/** 表の列見出しで並べ替えられる項目。評価は S がいちばん高い */
export const POLICY_SORTS = {
  id: '総合計画の順', name: '政策名', feeling: '市民の実感', change: '実感の前回からの増減', kpi: '成果指標の評価', kpis: '成果指標の数', field: '分野',
} as const;
export type PolicySort = keyof typeof POLICY_SORTS;
// 市の「アンケートの評価」（S〜D）は、前回からの伸びだけで決まり、実感の高さと取り違えやすいため、一覧では使わず詳細の窓にだけ出す

export interface PolicyFilter { q: string; fields: string[]; kpi: Grade | ''; sort: PolicySort; desc: boolean; policy: number | null }
export const POLICY_FILTER_DEFAULT: PolicyFilter = { q: '', fields: [], kpi: '', sort: 'id', desc: false, policy: null };
/** 列を初めて押したときの向き。名前と番号は小さい順、数値と評価は大きい（高い）順 */
export const startsDescending = (key: PolicySort) => key !== 'id' && key !== 'name' && key !== 'field';

/** ignoreGrade は、分布の棒を数えるときに、棒自身の絞り込みを外すため */
export function filterPolicies(items: readonly CityPolicy[], f: PolicyFilter, ignoreGrade = false): CityPolicy[] {
  return items.filter(p => (!f.fields.length || f.fields.includes(p.field))
    && (ignoreGrade || !f.kpi || p.kpiGrade === f.kpi)
    && (!f.q.trim() || matchesQuery([p.name, p.field, ...p.bureaus, ...p.questions.map(q => q.text), ...p.kpis.map(k => k.name)].join(' '), f.q)));
}
export function sortPolicies(items: readonly CityPolicy[], key: PolicySort, desc: boolean): CityPolicy[] {
  const rank = (g: Grade) => -GRADES.indexOf(g);
  // 分野は総合計画の並びのまま（同じ分野の政策は番号が続いている）
  const value = (p: CityPolicy) => key === 'feeling' ? feelingOf(p).current : key === 'change' ? feelingOf(p).change
    : key === 'kpi' ? rank(p.kpiGrade) : key === 'kpis' ? p.kpis.length : p.id;
  return [...items].sort((a, b) => {
    const c = key === 'name' ? a.name.localeCompare(b.name, 'ja') : value(a) - value(b);
    return (desc ? -c : c) || a.id - b.id;
  });
}
export function readPolicyFilter(p: URLSearchParams): PolicyFilter {
  const sort = p.get('sort') as PolicySort | null, grade = (k: string) => GRADES.find(g => g === p.get(k)) ?? '';
  const key = sort && Object.hasOwn(POLICY_SORTS, sort) ? sort : 'id', dir = p.get('dir'), policy = Number(p.get('policy'));
  return {
    q: (p.get('q') ?? '').slice(0, 200), fields: p.getAll('field'), kpi: grade('grade'), sort: key,
    desc: dir === 'desc' ? true : dir === 'asc' ? false : startsDescending(key),
    policy: Number.isInteger(policy) && policy > 0 ? policy : null,
  };
}
export function policyParams(f: PolicyFilter): string {
  const p = new URLSearchParams();
  if (f.q) p.set('q', f.q);
  for (const v of f.fields) p.append('field', v);
  if (f.kpi) p.set('grade', f.kpi);
  if (f.sort !== 'id') p.set('sort', f.sort);
  if (f.desc !== startsDescending(f.sort)) p.set('dir', f.desc ? 'desc' : 'asc');
  if (f.policy) p.set('policy', String(f.policy));
  return p.toString();
}
