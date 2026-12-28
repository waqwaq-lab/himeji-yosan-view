'use client';

/** 姫路市版: サンキー図で選んだ外郭団体の、委託料と補助金の内訳（2026-12-28 追加）。評価や意見は書かない */
import Link from 'next/link';
import type { AffiliateYear, CityAffiliate } from '@/types/city-pages';
import { paymentTotal } from '@/app/lib/city-affiliates';
import { AFFILIATE_KAN } from '@/app/lib/unified-budget/affiliates';
import { cityYen } from '@/app/lib/city-format';
import { cn } from '@/lib/utils';
import { FactRow } from './FactRow';

/** 空欄は0円と区別する */
const yen = (n: number | null) => (n === null ? '記載なし' : n === 0 ? '0円' : cityYen(n));
const ROWS: readonly [string, (y: AffiliateYear) => number | null][] = [['委託料', y => y.consign], ['補助金', y => y.grant], ['合計', paymentTotal]];

export function CityAffiliateSection({ affiliate: a, year }: { affiliate: CityAffiliate; year: number }) {
  const link = 'text-primary-accent underline underline-offset-2';
  const cell = (y: number) => cn('py-1 pl-2 text-right tabular-nums', y === year && 'font-bold text-mirai-text');
  const kan = AFFILIATE_KAN[a.name];
  return <div className="space-y-3 pb-1 text-xs text-mirai-text-secondary">
    <table className="w-full">
      <caption className="mb-1 text-left text-xs font-bold text-mirai-text">市からの委託料・補助金（決算）</caption>
      <thead><tr className="border-b border-border text-mirai-text-muted"><th scope="col" className="text-left font-normal">種類</th>
        {a.years.map(y => <th key={y.year} scope="col" className={cell(y.year)}>{y.year}年度</th>)}</tr></thead>
      <tbody>{ROWS.map(([label, value]) => <tr key={label} className={label === '合計' ? 'border-t border-border' : undefined}>
        <th scope="row" className="whitespace-nowrap py-1 text-left font-normal">{label}</th>
        {a.years.map(y => <td key={y.year} className={cell(y.year)}>{yen(value(y))}</td>)}</tr>)}</tbody>
    </table>
    <p className="leading-relaxed">左の予算の内訳ではありません。{kan
      ? `予算書の「${kan.kan}」に「${kan.text}」とあるため、点線で結びました。ほかの款から払われた分があるかは分かりません。`
      : '予算書に団体の名前が見当たらず、どの款から払われたか分からないため、線は引いていません。'}</p>
    <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 border-t border-border pt-3">
      <FactRow k="法人の種類" v={a.form} />
      <FactRow k="担当" v={a.dept} />
      <FactRow k="市の出資割合" v={a.share === null ? '記載なし' : `${a.share}%`} />
      <FactRow k="主な仕事" v={a.work} />
    </dl>
    <p className="flex flex-wrap gap-x-4 gap-y-1">
      <a href={a.url} target="_blank" rel="noopener noreferrer" className={link}>出典（法人の概要・PDF）</a>
      <Link href="/affiliates" className={link}>外郭団体の一覧で見る</Link>
    </p>
  </div>;
}
