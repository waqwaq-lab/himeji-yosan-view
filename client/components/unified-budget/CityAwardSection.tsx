'use client';

/** 姫路市版: サンキー図で選んだ事業者の、その年度の落札の一覧（2026-12-28 追加）。評価や意見は書かない */
import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { VendorNote } from '@/client/components/city/VendorNote';
import type { CityVendor } from '@/app/lib/city-vendors';
import { cityYen } from '@/app/lib/city-format';

const STEP = 20;

export function CityAwardSection({ vendor: v, year }: { vendor: CityVendor; year: number }) {
  const [limit, setLimit] = useState(STEP);
  const link = 'text-primary-accent underline underline-offset-2';
  return <div className="space-y-3 pb-1 text-xs text-mirai-text-secondary">
    <p className="leading-relaxed">{year}年度{year === 2026 ? '（12月21日の開札まで）' : ''}に、市の工事・設計などの入札で落札した{v.count}件の合計です。税抜きの落札額で、契約全体の額です。左の予算の内訳ではなく、その年度に支払った額とも違います。どの予算の事業の工事かは、市の資料からは分からないため、線は引いていません。</p>
    <VendorNote name={v.name} />
    <section aria-label="落札の一覧" className="border-t border-border pt-3">
      <h3 className="mb-1 text-xs font-bold text-mirai-text">落札の一覧（金額の大きい順）</h3>
      <ul className="m-0 list-none divide-y divide-border p-0">{v.contracts.slice(0, limit).map((c, i) => <li key={i} className="flex justify-between gap-3 py-1.5">
        <span className="min-w-0"><a href={`https://www.city.himeji.lg.jp/sangyo/${c.page}.html`} target="_blank" rel="noopener noreferrer" className={link}>{c.name}</a>
          <span className="block text-[11px] text-mirai-text-muted">{c.date}・{c.design ? '設計・測量など' : '工事'}</span></span>
        <span className="shrink-0 font-bold tabular-nums text-mirai-text">{cityYen(c.amount)}</span></li>)}</ul>
      {v.contracts.length > limit && <Button variant="outline" size="xs" className="mt-2" onClick={() => setLimit(n => n + STEP)}>さらに表示（残り{v.contracts.length - limit}件）</Button>}
    </section>
    <p><Link href={`/vendors?fiscalYear=${year}&vendor=${encodeURIComponent(v.name)}`} className={link}>事業者の画面で見る</Link></p>
  </div>;
}
