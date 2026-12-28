'use client';

/**
 * 評価一覧。2026-12-28 姫路市版: 市の全事業にわたる評価の資料が見つからないため（教育委員会の76事業だけ個票がある）、
 * 総合計画の 26 政策について、市民の実感（アンケートの割合）と成果指標の評価を並べる。S〜D は市の評価で、このサイトの点数ではない。
 * アンケートの S〜D は、前回からの伸びだけで決まり実感の高さと取り違えやすいため、詳細窓にだけ出す。
 * 見せ方は本家（政府予算ビュー）と同じ並び（見出し → 分布の棒と絞り込み → 並べ替えできる表 → 詳細窓）にした。
 */
import { useEffect, useMemo, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { isPagePath } from '@/app/lib/site-url';
import { AppHeader } from '@/components/navigation/AppHeader';
import { MultiSelectDropdown } from '@/components/filters/MultiSelectDropdown';
import { Button } from '@/components/ui/button';
import { HeaderHelp } from '@/client/components/HeaderHelp';
import LoadingSpinner from '@/client/components/LoadingSpinner';
import { DataNote } from '@/client/components/city/DataNote';
import { GradeBadge } from '@/client/components/city/GradeBadge';
import { PolicyDialog } from '@/client/components/city/PolicyDialog';
import { useCityData } from '@/client/hooks/useCityData';
import { cn } from '@/lib/utils';
import { EVALUATION_SOURCES, SURVEY_SOURCES } from '@/app/lib/city-sources';
import {
  GRADES, GRADE_COLORS, GRADE_LABELS, POLICIES_PATH, POLICY_FILTER_DEFAULT, POLICY_SORTS, SURVEY_ANSWERS,
  feelingOf, filterPolicies, policyParams, readPolicyFilter, signedPoints, sortPolicies, startsDescending,
  type PolicyFilter, type PolicySort,
} from '@/app/lib/city-policies';
import type { CityPoliciesFile, CityPolicy, Grade } from '@/types/city-pages';

const NONE: CityPolicy[] = [];
const select = 'cursor-pointer rounded-md border border-mirai-border bg-card px-2 py-1.5 text-xs text-mirai-text outline-none focus-visible:ring-[3px] focus-visible:ring-primary/40';
const COLUMNS: { label: string; key?: PolicySort; width: number; align?: string; help?: string }[] = [
  { label: '番号', key: 'id', width: 52, help: '総合計画の並びの順に、このサイトで付けた番号です。' },
  { label: '政策', key: 'name', width: 260 },
  { label: '詳細', width: 60, align: 'text-center' },
  { label: '市民の実感', key: 'feeling', width: 96, align: 'text-right', help: '政策にかかわる質問に「思う」「やや思う」と答えた割合を、このサイトで平均したものです。' },
  { label: '前回から', key: 'change', width: 150, align: 'text-right', help: '2023年2月の調査からの増減（ポイント）です。「誤差の範囲」は、答える人が変わっただけでも起こりうる違いです。' },
  { label: '成果指標の評価', key: 'kpi', width: 116, align: 'text-center', help: '市の5段階評価です。目標をどれだけ達成したかの平均で決まります。' },
  { label: '指標の数', key: 'kpis', width: 80, align: 'text-right' },
  { label: '分野', key: 'field', width: 116 },
  { label: '担当', width: 190 },
];

export default function QualityPage() {
  const { data, retry } = useCityData<CityPoliciesFile>(POLICIES_PATH);
  const [filter, setFilter] = useState<PolicyFilter>(POLICY_FILTER_DEFAULT);
  const [ready, setReady] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);

  useEffect(() => {
    const restore = () => { setFilter(readPolicyFilter(new URLSearchParams(window.location.search))); setReady(true); };
    restore();
    window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, []);
  useEffect(() => {
    if (!ready || !isPagePath(window.location.pathname, '/quality')) return;
    const params = policyParams(filter), url = window.location.pathname + (params ? '?' + params : '');
    if (url !== window.location.pathname + window.location.search) window.history.replaceState(null, '', url);
  }, [filter, ready]);

  const all = data?.items ?? NONE;
  const change = (patch: Partial<PolicyFilter>) => setFilter(f => ({ ...f, ...patch }));
  const rows = useMemo(() => sortPolicies(filterPolicies(all, filter), filter.sort, filter.desc), [all, filter]);
  const fields = useMemo(() => [...new Set(all.map(p => p.field))], [all]);
  const bins = useMemo(() => { const own = filterPolicies(all, filter, true); return GRADES.map(g => ({ grade: g, count: own.filter(p => p.kpiGrade === g).length })); }, [all, filter]);
  const maxBin = Math.max(1, ...bins.map(b => b.count));
  const hasFilters = !!(filter.q || filter.fields.length || filter.kpi);
  const clear = () => change({ q: '', fields: [], kpi: '' });
  const sortBy = (key: PolicySort) => change({ sort: key, desc: filter.sort === key ? !filter.desc : startsDescending(key) });
  const open = (policy: number | null) => change({ policy });
  const detail = filter.policy ? all.find(p => p.id === filter.policy) : undefined;
  const index = detail ? rows.indexOf(detail) : -1;
  const summary = GRADES.map(g => `${g} ${all.filter(p => p.kpiGrade === g).length}`).join('・');

  return <div className="flex h-dvh flex-col bg-background text-mirai-text">
    <AppHeader current="/quality">
      <Button variant="outline" size="sm" aria-expanded={filterOpen} onClick={() => setFilterOpen(v => !v)} className="h-9 border-mirai-border px-2.5 text-xs lg:hidden">
        <SlidersHorizontal className="size-3.5" />絞り込み</Button>
      <QualityHelp />
    </AppHeader>
    {data === undefined ? <LoadingSpinner className="flex-1" /> : data === null ? <div role="alert" className="p-6 text-sm">
      評価のデータを読み込めませんでした。<Button variant="outline" size="xs" className="ml-2" onClick={retry}>再試行する</Button></div> : <>
      <div className={cn('shrink-0 border-b border-mirai-border bg-card px-3 py-3', filterOpen && 'max-lg:hidden')}>
        <h1 className="text-lg font-bold">総合計画の26政策の評価</h1>
        <p className="mt-1 text-xs leading-relaxed text-mirai-text-muted">政策ごとに、「できている」と感じる市民の割合と、市が付けた成果指標の5段階評価（S・A・B・C・D）を並べました。このサイトの点数ではありません。<span className="max-sm:hidden">市の全部の事業にわたる評価の資料は見つからないため、事業ごとの評価や点数はありません。</span></p>
        <p className="mt-1 hidden flex-wrap gap-x-4 text-sm text-mirai-text-muted sm:flex">
          <span className="tabular-nums">{all.length}政策</span>
          <span><span className="text-mirai-text-subtle">成果指標の評価</span> <span className="tabular-nums">{summary}</span></span>
        </p>
        <DataNote period="2025年度の実績（基準値は主に2022年度）" sources={EVALUATION_SOURCES} />
      </div>

      <div className={cn('shrink-0 px-3 py-3 max-lg:max-h-[70dvh] max-lg:overflow-y-auto lg:block', filterOpen ? 'block' : 'hidden')}>
        <div className="flex items-start gap-4 max-md:flex-wrap">
          <div>
            <p className="mb-1 text-[11px] text-mirai-text-muted">成果指標の評価ごとの政策の数（押すと絞り込み）</p>
            <div className="flex items-end gap-1">{bins.map(({ grade: g, count }) => { const active = filter.kpi === g;
                return <button key={g} type="button" aria-pressed={active} aria-label={`${g} ${count}政策`} title={GRADE_LABELS[g]} onClick={() => change({ kpi: active ? '' : g })}
                  className={cn('flex w-[38px] flex-col items-center rounded-md px-0.5 focus-visible:outline-2 focus-visible:outline-primary-accent', active && 'bg-mirai-surface-teal ring-1 ring-primary')}>
                  <span className="mb-0.5 text-[10px] tabular-nums text-mirai-text-muted">{count}</span>
                  <span className="w-full max-w-7 rounded-sm" style={{ height: Math.max(2, count / maxBin * 56), backgroundColor: GRADE_COLORS[g] }} />
                  <span className="mt-1 text-xs font-bold text-mirai-text-subtle">{g}</span>
                </button>; })}</div>
          </div>
          <div className="flex min-w-0 flex-auto flex-col gap-2 max-md:basis-full">
            <div className="flex flex-wrap items-center gap-2">
              <input type="search" aria-label="政策と指標を検索" placeholder="政策・指標・担当の名前で検索（例：待機児童）" maxLength={200} value={filter.q} onChange={e => change({ q: e.target.value })}
                className="min-w-[140px] grow rounded-md border border-mirai-border bg-card px-3 py-1.5 text-xs outline-none placeholder:text-mirai-text-placeholder focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-primary/40 xl:text-sm" />
              <div className="w-[170px]"><MultiSelectDropdown options={fields} selected={filter.fields} onChange={v => change({ fields: v })} allLabel="分野" placeholder="分野：すべて" minWidth={0} placeholderTone="strong" triggerClassName={select + ' pr-10'} /></div>
              <select aria-label="成果指標の評価" value={filter.kpi} onChange={e => change({ kpi: e.target.value as Grade | '' })} className={select}>
                <option value="">成果指標：すべて</option>{GRADES.map(g => <option key={g} value={g}>成果指標：{g}（{GRADE_LABELS[g]}）</option>)}</select>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span role="status" className="tabular-nums">表示 <strong className={rows.length !== all.length ? 'text-primary-accent' : ''}>{rows.length}</strong> / {all.length}政策</span>
              <Button variant="ghost" size="xs" onClick={clear} disabled={!hasFilters} className="text-mirai-text-muted">✕ 条件をクリア</Button>
            </div>
          </div>
        </div>
        <Button className="mt-3 w-full lg:hidden" onClick={() => setFilterOpen(false)}>結果を見る（{rows.length}政策）</Button>
      </div>

      <div className={cn('flex shrink-0 flex-wrap items-center gap-2 px-3 py-2 text-xs lg:pt-0', filterOpen && 'max-lg:hidden')}>
        <span className="shrink-0 tabular-nums lg:hidden">{rows.length}政策</span>
        <label htmlFor="policy-sort" className="shrink-0">並び順</label>
        <select id="policy-sort" value={filter.sort} onChange={e => { const key = e.target.value as PolicySort; change({ sort: key, desc: startsDescending(key) }); }} className="min-w-0 flex-1 rounded border border-mirai-border bg-card p-2 sm:h-7 sm:flex-none sm:px-1.5 sm:py-0.5">
          {Object.entries(POLICY_SORTS).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
        </select>
        <Button variant="outline" size="xs" onClick={() => change({ desc: !filter.desc })}>{filter.desc ? '降順' : '昇順'}</Button>
        {hasFilters && <Button variant="ghost" size="xs" className="text-primary-accent lg:hidden" onClick={clear}>条件をクリア</Button>}
      </div>

      <div className="flex min-h-56 w-full flex-1 flex-col px-3 pb-4">
        <div className="min-h-0 flex-1 overflow-auto rounded-xl border border-mirai-border bg-card shadow-xs">
          <ul aria-label="政策の評価" className="divide-y divide-mirai-border md:hidden">
            {rows.map(p => { const f = feelingOf(p); return <li key={p.id} className="space-y-3 p-4">
              <div><p className="text-xs text-mirai-text-muted">{p.field}</p><h2 className="mt-1 break-words text-sm font-bold leading-relaxed">{p.name}</h2></div>
              <p className="text-xs">市民の実感 <b className="tabular-nums">{f.current.toFixed(1)}%</b><span className="ml-1 text-mirai-text-muted">（前回から{signedPoints(f.change)}{f.withinError && '・誤差の範囲'}）</span></p>
              <GradeBadge grade={p.kpiGrade} label="成果指標" />
              <Button variant="outline" size="sm" className="w-full" onClick={() => open(p.id)}>質問と成果指標の詳細</Button>
            </li>; })}
          </ul>
          <table aria-label="政策の評価" className="hidden w-full table-fixed text-xs md:table" style={{ minWidth: COLUMNS.reduce((s, c) => s + c.width, 0) }}>
            <colgroup>{COLUMNS.map(c => <col key={c.label} style={{ width: c.width }} />)}</colgroup>
            <thead className="sticky top-0 z-10 bg-mirai-surface text-mirai-text-subtle"><tr>
              {COLUMNS.map(({ label, key, align, help }) => <th key={label} scope="col" title={help} aria-sort={key && filter.sort === key ? (filter.desc ? 'descending' : 'ascending') : undefined} className={cn('whitespace-nowrap px-2 py-2', align ?? 'text-left')}>
                {key ? <button type="button" className="font-bold hover:text-mirai-text" onClick={() => sortBy(key)}>{label}{filter.sort === key && <span aria-hidden>{filter.desc ? ' ▼' : ' ▲'}</span>}</button> : label}</th>)}
            </tr></thead>
            <tbody className="divide-y divide-border">
              {rows.map(p => { const f = feelingOf(p);
                return <tr key={p.id} className="cursor-pointer transition-colors hover:bg-mirai-surface-teal/60" onClick={() => open(p.id)}>
                  <td className="px-2 py-1.5 tabular-nums text-mirai-text-muted">{p.id}</td>
                  <td className="truncate px-2 py-1.5 font-medium" title={p.name}>{p.name}</td>
                  <td className="px-2 py-1.5 text-center"><Button variant="outline" size="xs" aria-label={`${p.name}の詳細`} onClick={e => { e.stopPropagation(); open(p.id); }} className="h-6 border-primary px-2 text-[11px] font-medium text-primary-accent shadow-none">詳細</Button></td>
                  <td className="px-2 py-1.5 text-right font-bold tabular-nums">{f.current.toFixed(1)}%</td>
                  <td className={cn('px-2 py-1.5 text-right tabular-nums', f.withinError ? 'text-mirai-text-muted' : 'font-bold')}>{f.withinError && <span className="mr-2 text-[11px]">誤差の範囲</span>}{signedPoints(f.change)}</td>
                  <td className="px-2 py-1.5 text-center"><GradeBadge grade={p.kpiGrade} label="成果指標" compact /></td>
                  <td className="px-2 py-1.5 text-right tabular-nums text-mirai-text-subtle">{p.kpis.length}</td>
                  <td className="truncate px-2 py-1.5 text-mirai-text-subtle">{p.field}</td>
                  <td className="truncate px-2 py-1.5 text-mirai-text-subtle" title={p.bureaus.join('、')}>{p.bureaus.join('、')}</td>
                </tr>; })}
            </tbody>
          </table>
          {!rows.length && <div className="px-4 py-16 text-center text-sm text-mirai-text-muted">条件に合う政策がありません
            <div><Button variant="outline" size="sm" onClick={clear} className="mt-3 border-mirai-border text-xs">すべての絞り込みを解除</Button></div></div>}
        </div>
      </div>
    </>}
    {detail && <PolicyDialog item={detail} position={index >= 0 ? `${index + 1} / ${rows.length}` : undefined} onClose={() => open(null)}
      onPrev={index > 0 ? () => open(rows[index - 1].id) : undefined} onNext={index >= 0 && index < rows.length - 1 ? () => open(rows[index + 1].id) : undefined} />}
  </div>;
}

function QualityHelp() {
  return <HeaderHelp id="quality-help" label="評価一覧の説明">
    <h2 className="mb-2 text-[13px] font-bold">成果指標の5段階評価（市の評価）</h2>
    <ul className="m-0 list-none space-y-0.5 p-0 text-mirai-text-subtle">{GRADES.map(g => <li key={g}><b className="text-mirai-text">{g}</b>：{GRADE_LABELS[g]}</li>)}</ul>
    <p className="mt-2 text-mirai-text-subtle">指標ごとに、実績が目標の何%かを市が1〜5点にし、政策ごとの平均でS〜Dを決めています。130%以上が5点、110%以上が4点、90%以上が3点、70%以上が2点、それ未満が1点です。</p>
    <h2 className="mb-2 mt-4 text-[13px] font-bold">市民の実感と、前回からの増減</h2>
    <ul className="m-0 list-disc space-y-1 pl-4 text-mirai-text-subtle">
      <li>「実感」は、市民アンケートで「思う」「やや思う」と答えた割合を、政策にかかわる質問で、このサイトが平均したものです。希望や行動を聞いた3問は平均に入れていません。</li>
      <li>アンケートは、無作為に選んだ3,000人に送り、前回は{SURVEY_ANSWERS.previous.toLocaleString()}人、今回は{SURVEY_ANSWERS.current.toLocaleString()}人が答えました。この人数では、およそ3.5ポイントまでの違いは、答える人が変わっただけでも起こりえます。どの質問の違いもその範囲の政策には「誤差の範囲」と書きました（このサイトの計算による目安です）。</li>
      <li>市はアンケートにもS〜Dの評価を付けていますが、前回からの伸びだけで決まるため、実感の高さと取り違えやすく、この一覧には出していません。詳細の窓で、決め方と一緒に見られます。</li>
      <li>出典：{SURVEY_SOURCES.map((s, i) => <span key={s.url}>{i > 0 && '、'}<a href={s.url} target="_blank" rel="noopener noreferrer" className="text-primary-accent underline underline-offset-2">{s.title} ↗</a></span>)}</li>
    </ul>
    <h2 className="mb-2 mt-4 text-[13px] font-bold">使い方</h2>
    <ul className="m-0 list-disc space-y-1 pl-4 text-mirai-text-subtle">
      <li>列見出しを押すと並べ替えられます。もう一度押すと、逆の順になります。見出しにカーソルを合わせると、説明が出ます。</li>
      <li>左上の棒を押すと、その評価の政策だけに絞り込めます。</li>
      <li>行か「詳細」を押すと、アンケートの質問と、成果指標の目標・実績が出ます。</li>
    </ul>
    <h2 className="mb-2 mt-4 text-[13px] font-bold">データについて</h2>
    <ul className="m-0 list-disc space-y-1 pl-4 text-mirai-text-subtle">
      <li>市の全部の事業にわたる評価の資料は、見つけられませんでした（2026年12月28日の時点）。そのため、総合計画の政策の単位で載せています。教育委員会の76事業だけは「点検・評価報告書」に事業ごとの成果と課題がありますが、この一覧には入れていません。</li>
      <li>チームみらいの政府予算ビューにある、AIによる点数と「見直し候補」などの推奨はありません。事業ごとの目的や成果の資料がそろわず、根拠を示せないためです。</li>
      <li>指標の年度は、ものによって違います。基準値と実績値の年度は原本で確かめてください。「将来負担比率」は、実績が「数値なし」のため載せていません。</li>
      <li>同じ指標が2つの政策に載っていることがあります。児童の虐待件数は、政策によって実績値が違いますが（1,928件と1,914件）、原本のとおりに載せました。</li>
    </ul>
  </HeaderHelp>;
}
