'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CityProgramSection } from '@/client/components/unified-budget/CityProgramSection';
import { cityDelta, cityYen } from '@/app/lib/city-format';
import { MAP_YEAR, amountOf, changeOf } from '@/app/lib/city-map-view';
import type { CityMapProgram } from '@/types/city-pages';

/** 図を操作したまま比較できる詳細パネル。姫路市版: 中身は予算書の事業 */
export function ProjectDetailPanel({ item, onClose }: { item: CityMapProgram; onClose: () => void }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => { ref.current?.scrollIntoView({ block: 'nearest' }); ref.current?.focus({ preventScroll: true }); }, []);
  const now = amountOf(item, MAP_YEAR), before = amountOf(item, MAP_YEAR - 1);
  return <section ref={ref} tabIndex={-1} aria-label={`${item.name} の詳細`}
    onKeyDown={e => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } }}
    className="min-w-0 shrink-0 overflow-hidden rounded-xl border border-mirai-border bg-card shadow-soft outline-none xl:col-start-2 xl:row-start-1 xl:max-h-[calc(100dvh-var(--app-header-h)-48px)] xl:overflow-y-auto">
    <div className="flex items-start justify-between gap-2 border-b border-border p-4">
      <div className="min-w-0 space-y-1">
        {item.city.group && <p className="text-[11px] text-mirai-text-muted">{item.city.group}</p>}
        <h2 className="text-sm font-bold">{item.name}</h2>
        <p><span className="text-lg font-bold tabular-nums">{cityYen(now)}</span><span className="ml-2 text-[11px] text-mirai-text-muted">{MAP_YEAR}年度 当初予算</span></p>
        <p className="text-xs text-mirai-text-secondary">{now === null || before === null ? changeOf(item) : `前年度から ${cityDelta(now - before)}`}</p>
        <p className="flex flex-wrap gap-x-3 text-[11px]">
          <Link className="text-primary-accent underline underline-offset-2" href={`/budget-sankey?year=${MAP_YEAR}&sel=prog-${item.id}`}>サンキー図で開く</Link>
          <a className="text-primary-accent underline underline-offset-2" href={item.url} target="_blank" rel="noopener noreferrer">予算書（PDF）↗</a>
        </p>
      </div>
      <Button variant="ghost" size="icon-sm" aria-label="選択を解除" onClick={onClose}><X /></Button>
    </div>
    <div className="p-4"><CityProgramSection program={item.city} year={MAP_YEAR} /></div>
  </section>;
}
