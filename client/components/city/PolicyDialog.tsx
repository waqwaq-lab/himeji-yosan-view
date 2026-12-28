'use client';

import { useRef } from 'react';
import { ChevronDown, ChevronUp, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useDialogFocus } from '@/client/hooks/useDialogFocus';
import { useMediaQuery } from '@/client/hooks/useMediaQuery';
import { DetailNav, DetailSection, useDetailNav } from '@/client/components/quality/project-detail/DetailSection';
import type { CityPolicy } from '@/types/city-pages';
import { EVALUATION_PDF, GRADE_LABELS, feelingOf, isWithinError, signedPoints } from '@/app/lib/city-policies';
import { GradeBadge } from './GradeBadge';

const NAV = [
  { id: 'pd-survey', label: '市民アンケート' }, { id: 'pd-kpi', label: '成果指標' }, { id: 'pd-source', label: '成果と課題' },
] as const;

/** 政策の詳細窓（2026-12-28 姫路市版）。本家の詳細窓の枠と目次を使い、中身を市の政策評価にした */
export function PolicyDialog({ item, position, onClose, onPrev, onNext }: {
  item: CityPolicy; position?: string; onClose: () => void; onPrev?: () => void; onNext?: () => void;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  useDialogFocus(dialogRef, onClose);
  const nav = useDetailNav(scrollRef, NAV, String(item.id));
  const feeling = feelingOf(item);
  const desktop = useMediaQuery('(min-width: 1024px)', true);
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
    <div ref={dialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label={`${item.name} の詳細`} onClick={e => e.stopPropagation()}
      className="mx-4 flex max-h-[92dvh] w-full min-w-0 max-w-6xl flex-col rounded-3xl border border-mirai-border bg-card shadow-soft">
      <header className="flex shrink-0 items-start justify-between gap-2 rounded-t-3xl border-b border-mirai-border bg-mirai-surface-gray px-3 py-3 min-[360px]:px-6 lg:px-8 lg:py-4">
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h1 className="m-0 text-sm font-bold leading-snug text-mirai-text lg:text-xl">{item.name}</h1>
            {position && <span className="flex items-center gap-1 text-xs">
              <Button variant="outline" size="xs" onClick={onPrev} disabled={!onPrev} aria-label="前の政策" className="border-mirai-border"><ChevronUp className="size-3.5" />前</Button>
              <Button variant="outline" size="xs" onClick={onNext} disabled={!onNext} aria-label="次の政策" className="border-mirai-border"><ChevronDown className="size-3.5" />次</Button>
              <span className="tabular-nums text-mirai-text-muted">{position}</span>
            </span>}
          </div>
          <p className="text-xs text-mirai-text-muted">{item.field}　担当：{item.bureaus.join('、')}</p>
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs lg:text-sm">
            <span><span className="text-mirai-text-muted">市民の実感 </span><strong className="tabular-nums">{feeling.current.toFixed(1)}%</strong><span className="ml-1 text-xs text-mirai-text-muted">（前回から{signedPoints(feeling.change)}ポイント{feeling.withinError && '・誤差の範囲'}）</span></span>
            <GradeBadge grade={item.kpiGrade} label="成果指標" />
          </p>
        </div>
        <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label="閉じる（Esc）" title="閉じる（Esc）" className="shrink-0 text-mirai-text-muted"><X className="size-4" /></Button>
      </header>
      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto">
        {!desktop && <DetailNav nav={nav} variant="bar" />}
        <div className="lg:flex lg:items-stretch">
          {desktop && <div className="w-44 shrink-0 border-r border-mirai-border"><DetailNav nav={nav} variant="side" /></div>}
          <div className="min-w-0 lg:flex-1">
            <DetailSection id="pd-survey" title="市民アンケート（「思う」と「やや思う」の合計）">
              <ul className="m-0 list-none space-y-3 p-0 text-sm">{item.questions.map(q => <li key={q.no}><div className="flex justify-between gap-3"><span>{q.text}</span><span className="shrink-0 tabular-nums"><b>{q.current.toFixed(1)}%</b><span className="ml-1 text-xs text-mirai-text-muted">前回{q.previous.toFixed(1)}%{isWithinError(q) && '・違いは誤差の範囲'}</span></span></div>
                <div aria-hidden className="mt-1 h-2 rounded-full bg-mirai-surface"><span className="block h-full rounded-full bg-primary" style={{ width: `${q.current}%` }} /></div></li>)}</ul>
              <p className="mt-3 text-xs leading-relaxed text-mirai-text-muted">前回は2023年2月、今回は2026年2月の調査です。「誤差の範囲」は、答える人が変わっただけでも起こりうる違いです（このサイトの計算による目安）。</p>
              <div className="mt-4 rounded-xl bg-mirai-surface px-3 py-2.5 text-xs leading-relaxed text-mirai-text-secondary">
                <p className="flex flex-wrap items-center gap-2"><GradeBadge grade={item.surveyGrade} label="市のアンケートの評価" /><span>{GRADE_LABELS[item.surveyGrade]}</span></p>
                <p className="mt-1.5">市が、<strong>前回からの伸びだけ</strong>で付けた評価です。実感の高さや、満足度の評価ではありません。今回の割合が前回の115%以上なら5点、105%以上なら4点、95%以上なら3点、85%以上なら2点、それ未満なら1点とし、質問の平均でS〜Dを決めています（<a href={`${EVALUATION_PDF}#page=5`} target="_blank" rel="noopener noreferrer" className="text-primary-accent underline underline-offset-2">市の資料 PDF 5ページ ↗</a>）。</p>
              </div>
            </DetailSection>
            <DetailSection id="pd-kpi" title={`成果指標（${item.kpis.length}）`}>
              <div className="overflow-x-auto"><table className="w-full min-w-[34rem] text-left text-xs lg:text-sm">
                <thead className="bg-mirai-surface text-xs text-mirai-text-muted"><tr>{['指標', '基準値', '目標値', '実績値'].map(h => <th key={h} scope="col" className="px-2 py-1.5">{h}</th>)}</tr></thead>
                <tbody className="divide-y divide-border">{item.kpis.map(k => <tr key={k.name}><th scope="row" className="px-2 py-1.5 font-medium">{k.name}</th><td className="px-2 py-1.5">{k.base}</td><td className="px-2 py-1.5">{k.target}</td><td className="px-2 py-1.5 font-bold">{k.actual}</td></tr>)}</tbody>
              </table></div>
              <p className="mt-3 text-xs leading-relaxed text-mirai-text-muted">市の評価は、目標をどれだけ達成したかの平均です。基準値と実績値の年度は指標によって違うため、原本で確かめてください。</p>
            </DetailSection>
            <DetailSection id="pd-source" title="成果と課題"><p className="text-sm leading-relaxed">市が書いた成果と課題、これから4年間の方針は、原本で読めます。<a href={`${EVALUATION_PDF}#page=${item.page}`} target="_blank" rel="noopener noreferrer" className="text-primary-accent underline underline-offset-2">市の政策評価（PDF {item.page}ページ）↗</a></p></DetailSection>
          </div>
        </div>
      </div>
    </div>
  </div>;
}
