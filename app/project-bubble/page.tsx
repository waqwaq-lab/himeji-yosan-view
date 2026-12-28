'use client';

/** バブル図。はじめは予算の全事業の図。`?v=policy` で、総合計画の26政策を市民の実感で並べた図に切り替える */
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import PolicyView from './PolicyView';
import ProgramMapView from './ProgramMapView';

const VIEWS = [['program', '予算の事業'], ['policy', '26の政策']] as const;
type View = (typeof VIEWS)[number][0];

export default function BubblePage() {
  const [view, setView] = useState<View | null>(null);
  useEffect(() => setView(new URLSearchParams(window.location.search).get('v') === 'policy' ? 'policy' : 'program'), []);
  if (!view) return null;
  /** 2つの図は条件が別なので、切り替えるときは住所の条件を消す */
  const change = (next: View) => {
    if (next === view) return;
    window.history.replaceState(null, '', next === 'policy' ? '?v=policy' : window.location.pathname);
    setView(next);
  };
  const viewSwitch = <div role="group" aria-label="図の種類" className="grid grid-cols-2 gap-1">{VIEWS.map(([key, label]) =>
    <Button key={key} variant="outline" size="xs" aria-pressed={view === key} onClick={() => change(key)}
      className={`h-8 rounded-md px-2 ${view === key ? 'border-primary bg-mirai-surface-teal text-primary-accent' : 'border-mirai-border'}`}>{label}</Button>)}</div>;
  return view === 'policy' ? <PolicyView viewSwitch={viewSwitch} /> : <ProgramMapView viewSwitch={viewSwitch} />;
}
