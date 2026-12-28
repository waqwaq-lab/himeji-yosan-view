'use client';

/**
 * 26政策の図（バブル図の2つめ）。2026-12-28 姫路市版で作り直し: 総合計画の 26 政策を、市民の実感（横）と前回からの増減（縦）に置く。色は成果指標の評価。
 * 市の「アンケートの評価」は、縦の伸びだけで決まり実感の高さと取り違えやすいため、色分けに使わず、評価一覧の詳細窓にだけ出す。
 * 札幌市版は 665 件の事業評価調書を並べていたが、姫路市には事業ごとの調書が無い。
 */
import { type ReactNode, useMemo, useState } from 'react';
import Link from 'next/link';
import { AppHeader } from '@/components/navigation/AppHeader';
import { Button } from '@/components/ui/button';
import { HeaderHelp } from '@/client/components/HeaderHelp';
import { DataNote } from '@/client/components/city/DataNote';
import { GradeBadge } from '@/client/components/city/GradeBadge';
import { useCityData } from '@/client/hooks/useCityData';
import { EVALUATION_SOURCES } from '@/app/lib/city-sources';
import { GRADES, GRADE_COLORS, GRADE_LABELS, POLICIES_PATH, feelingOf } from '@/app/lib/city-policies';
import type { CityPoliciesFile, CityPolicy, Grade } from '@/types/city-pages';

const W = 900, H = 560, L = 56, R = 20, T = 20, B = 48;
const X = [15, 80] as const, Y = [-4, 15] as const;
const px = (v: number) => L + (v - X[0]) / (X[1] - X[0]) * (W - L - R);
const py = (v: number) => H - B - (v - Y[0]) / (Y[1] - Y[0]) * (H - T - B);
const signed = (v: number) => `${v > 0 ? '+' : v < 0 ? '−' : '±'}${Math.abs(v).toFixed(1)}`;
/** 丸の横に出す短い名前（総合計画の順） */
const SHORT = ['地域づくり', '人権', '文化芸術', '国際・多文化', '地域福祉', '障害者福祉', '高齢者福祉', '子育て', '健康・医療', '教育', '生涯学習', '歴史文化', '環境', 'ごみ・資源', '農林水産', '商工業', '観光', 'スポーツ', 'まちづくり', '交通', '住環境', '上下水道', '災害', '安全安心', '行財政', 'デジタル'];
/** 名前が重なるところだけ、出す向きと高さを変える */
const SHIFT: Record<number, number> = { 13: 8, 14: -3, 20: 5, 21: 2, 24: 0, 4: -3, 22: 6 };
const LEFT = new Set([3, 7, 12, 13, 14, 17, 18]);
const NONE: CityPolicy[] = [];

export default function PolicyView({ viewSwitch }: { viewSwitch: ReactNode }) {
  const { data, retry } = useCityData<CityPoliciesFile>(POLICIES_PATH);
  const [picked, setPicked] = useState<number | null>(null);
  const points = useMemo(() => (data?.items ?? NONE).map(p => ({ p, ...feelingOf(p) })), [data]);
  const selected = points.find(o => o.p.id === picked);
  const used = GRADES.filter(g => points.some(o => o.p.kpiGrade === g));
  return <div className="flex min-h-dvh flex-col bg-background text-mirai-text">
    <AppHeader current="/project-bubble"><BubbleHelp /></AppHeader>
    <div className="border-b border-mirai-border bg-card px-3 py-3 sm:px-4">
      <h1 className="text-base font-bold sm:text-lg">26の政策を、市民の実感と、その伸びで見る</h1>
      <p className="mt-1 text-sm text-mirai-text-muted">右にあるほど「できている」と感じる人が多く、上にあるほど前回（2023年2月）から伸びています。</p>
      <DataNote period="市民アンケート（2026年2月）と、2025年度の成果指標" sources={EVALUATION_SOURCES} />
    </div>
    <main className="mx-auto w-full max-w-6xl flex-1 space-y-3 p-3 sm:p-4">
      <div className="max-w-xs">{viewSwitch}</div>
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <span className="text-xs text-mirai-text-secondary">色は、市の成果指標の評価</span>
        <ul className="m-0 flex list-none flex-wrap gap-3 p-0 text-xs">{used.map((g: Grade) => <li key={g} className="flex items-center gap-1"><span aria-hidden className="size-3 rounded-full" style={{ backgroundColor: GRADE_COLORS[g] }} />{g}（{GRADE_LABELS[g]}）</li>)}</ul>
      </div>
      {data === undefined ? <p role="status" className="p-4 text-sm">読み込み中…</p>
        : data === null ? <div role="alert" className="p-4 text-sm">データを読み込めませんでした。<Button variant="outline" size="xs" className="ml-2" onClick={retry}>再試行する</Button></div>
          : <div className="overflow-x-auto rounded-xl border border-mirai-border bg-card p-2"><svg viewBox={`0 0 ${W} ${H}`} className="block w-full min-w-[640px]" role="group" aria-label="26政策の散布図">
            {[20, 30, 40, 50, 60, 70, 80].map(v => <g key={v}><line x1={px(v)} x2={px(v)} y1={T} y2={H - B} stroke="#e5e5e5" /><text x={px(v)} y={H - B + 18} textAnchor="middle" fontSize="13" fill="#666">{v}%</text></g>)}
            {[-4, 0, 4, 8, 12].map(v => <g key={v}><line x1={L} x2={W - R} y1={py(v)} y2={py(v)} stroke={v === 0 ? '#666' : '#e5e5e5'} strokeDasharray={v === 0 ? '4 4' : undefined} /><text x={L - 8} y={py(v) + 4} textAnchor="end" fontSize="13" fill="#666">{v === 0 ? '±0' : signed(v).replace('.0', '')}</text></g>)}
            <text x={(L + W - R) / 2} y={H - 8} textAnchor="middle" fontSize="13" fill="#444">「そう思う」人の割合（政策にかかわる質問の平均）</text>
            <text x={14} y={(T + H - B) / 2} textAnchor="middle" fontSize="13" fill="#444" transform={`rotate(-90 14 ${(T + H - B) / 2})`}>前回からの増減（ポイント）</text>
            {points.map(({ p, current, change, withinError }) => { const left = LEFT.has(p.id), on = picked === p.id;
              return <g key={p.id} role="button" tabIndex={0} aria-pressed={on} aria-label={`${p.name}。実感${current.toFixed(1)}%、前回から${signed(change)}ポイント${withinError ? '（誤差の範囲）' : ''}。成果指標の評価${p.kpiGrade}`} className="cursor-pointer focus:outline-none [&:focus-visible>circle]:stroke-black"
                onClick={() => setPicked(on ? null : p.id)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setPicked(on ? null : p.id); } }}>
                <circle cx={px(current)} cy={py(change)} r={on ? 12 : 9} fill={GRADE_COLORS[p.kpiGrade]} fillOpacity={0.85} stroke={on ? '#111' : '#fff'} strokeWidth={2} />
                <text x={px(current) + (left ? -13 : 13)} y={py(change) + 4 + (SHIFT[p.id] ?? 0)} textAnchor={left ? 'end' : 'start'} fontSize="12" fontWeight={on ? 700 : 400} fill="#222" stroke="#fff" strokeWidth={3} paintOrder="stroke">{SHORT[p.id - 1]}</text>
              </g>; })}
          </svg></div>}
      <div aria-live="polite">{selected ? <section className="rounded-xl border border-mirai-border bg-card p-4 text-sm">
        <h2 className="text-base font-bold">{selected.p.name}</h2>
        <p className="mt-1 text-mirai-text-secondary">実感 {selected.current.toFixed(1)}%（前回から{signed(selected.change)}ポイント{selected.withinError && '・誤差の範囲'}）</p>
        <p className="mt-2"><GradeBadge grade={selected.p.kpiGrade} label="成果指標" /></p>
        <ul className="mt-2 list-disc pl-5">{selected.p.questions.map(q => <li key={q.no}>{q.text}：{q.current.toFixed(1)}%（前回{q.previous.toFixed(1)}%）</li>)}</ul>
        <Link href={`/quality?policy=${selected.p.id}`} className="mt-2 inline-block font-bold text-primary-accent underline underline-offset-4">成果指標と、市のアンケートの評価を見る</Link>
      </section> : data && <p className="text-sm text-mirai-text-secondary">丸を押すと、質問ごとの割合と、成果指標の評価が出ます。</p>}</div>
    </main>
  </div>;
}

function BubbleHelp() {
  return <HeaderHelp id="bubble-help" label="バブル図の説明">
    <h2 className="mb-2 text-[13px] font-bold">この図の読み方</h2>
    <ul className="m-0 list-disc space-y-1 pl-4 text-mirai-text-subtle">
      <li>横は、市民アンケートで「思う」「やや思う」と答えた人の割合です。質問が複数ある政策は、このサイトで平均しました。</li>
      <li>縦は、前回（2023年2月）からの増減です。点線より下は、前回より下がった政策です。±3.5ポイントくらいまでの違いは、答える人が変わっただけでも起こりえます（このサイトの計算による目安）。</li>
      <li>色は、市が成果指標に付けたS〜Dの評価です。丸の大きさはすべて同じです。</li>
      <li>「もっと観光客で賑わってほしい」など、希望や行動を聞いた3問は平均に入れていません。</li>
      <li>予算の額とは結び付けていません。市の予算書と総合計画の政策には、共通の番号がないためです。</li>
    </ul>
  </HeaderHelp>;
}
