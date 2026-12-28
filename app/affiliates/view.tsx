'use client';

/** 外郭団体。2026-12-28 姫路市版で作り直し: 市の8つの外郭団体について、市からの委託料・補助金と団体の収支を並べる。評価は書かない */
import { useState } from 'react';
import { AppHeader } from '@/components/navigation/AppHeader';
import { Button } from '@/components/ui/button';
import { HeaderHelp } from '@/client/components/HeaderHelp';
import { DataNote } from '@/client/components/city/DataNote';
import { useCityData } from '@/client/hooks/useCityData';
import { AFFILIATES_PATH, paymentTotal } from '@/app/lib/city-affiliates';
import { AFFILIATE_SOURCES } from '@/app/lib/city-sources';
import { cityDelta, cityYen } from '@/app/lib/city-format';
import type { CityAffiliate, CityAffiliatesFile } from '@/types/city-pages';

const YEARS = [2025, 2024, 2023] as const;

export default function AffiliatesView() {
  const { data, retry } = useCityData<CityAffiliatesFile>(AFFILIATES_PATH);
  const [year, setYear] = useState<number>(YEARS[0]);
  const at = (a: CityAffiliate) => a.years.find(y => y.year === year)!;
  const rows = [...(data?.items ?? [])].sort((a, b) => paymentTotal(at(b)) - paymentTotal(at(a)));
  const max = Math.max(1, ...rows.map(a => paymentTotal(at(a))));
  const total = rows.reduce((s, a) => s + paymentTotal(at(a)), 0);
  return <div className="flex min-h-dvh flex-col bg-background text-mirai-text">
    <AppHeader current="/affiliates"><Help /></AppHeader>
    <div className="border-b border-mirai-border bg-card px-3 py-3 sm:px-4">
      <h1 className="text-base font-bold sm:text-lg">市の外郭団体への委託料・補助金</h1>
      {data && <p className="mt-1 text-sm text-mirai-text-muted">{rows.length}団体　{year}年度の計 <b className="text-mirai-text">{cityYen(total)}</b></p>}
      <DataNote period="2023〜2025年度の、団体の決算" sources={AFFILIATE_SOURCES} />
    </div>
    <main className="mx-auto w-full max-w-5xl flex-1 space-y-3 p-3 sm:p-4">
      <div role="group" aria-label="年度" className="flex gap-1">{YEARS.map(y => <Button key={y} variant="outline" size="xs" aria-pressed={y === year} onClick={() => setYear(y)} className={`h-8 rounded-full px-3 ${y === year ? 'border-primary bg-mirai-surface-teal text-primary-accent' : 'border-mirai-border'}`}>{y}年度</Button>)}</div>
      {data === undefined ? <p role="status" className="p-4 text-sm">読み込み中…</p>
        : data === null ? <div role="alert" className="p-4 text-sm">データを読み込めませんでした。<Button variant="outline" size="xs" className="ml-2" onClick={retry}>再試行する</Button></div>
          : <ul className="m-0 list-none space-y-3 p-0">{rows.map(a => { const y = at(a), sum = paymentTotal(y);
            return <li key={a.id} className="rounded-xl border border-mirai-border bg-card p-4 text-sm shadow-xs">
              <div className="flex flex-wrap items-baseline justify-between gap-2"><h2 className="text-base font-bold"><span className="mr-1 text-xs font-normal text-mirai-text-muted">{a.form}</span>{a.name}</h2><b className="tabular-nums">{cityYen(sum)}</b></div>
              <div aria-hidden className="mt-2 flex h-3 overflow-hidden rounded-full bg-mirai-surface"><span className="bg-primary" style={{ width: `${(y.consign ?? 0) / max * 100}%` }} /><span className="bg-[#eda100]" style={{ width: `${(y.grant ?? 0) / max * 100}%` }} /></div>
              <dl className="mt-2 grid gap-x-6 gap-y-1 sm:grid-cols-2">{([['委託料（指定管理を含む）', cityYen(y.consign)], ['補助金', cityYen(y.grant)], ['団体の収入', cityYen(y.income)], ['団体の収支', cityDelta(y.balance)], ['市の出資割合', a.share === null ? '記載なし' : `${a.share}%`], ['担当', a.dept]] as const).map(([k, v]) => <div key={k} className="flex justify-between gap-3 border-b border-border py-1"><dt className="text-mirai-text-muted">{k}</dt><dd className="text-right tabular-nums">{v}</dd></div>)}</dl>
              <p className="mt-2 text-mirai-text-secondary">主な仕事：{a.work}</p>
              <a href={a.url} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-xs text-primary-accent underline underline-offset-2">出典（法人の概要・PDF）↗</a>
            </li>; })}</ul>}
      <p className="text-xs text-mirai-text-muted"><span aria-hidden className="mr-1 inline-block size-2.5 rounded-full bg-primary" />委託料　<span aria-hidden className="mr-1 inline-block size-2.5 rounded-full bg-[#eda100]" />補助金</p>
    </main>
  </div>;
}

function Help() {
  return <HeaderHelp id="affiliates-help" label="外郭団体の説明">
    <h2 className="mb-2 text-[13px] font-bold">外郭団体とは</h2>
    <p className="text-mirai-text-subtle">市が出資したり、人やお金の面で続けて関わったりしている団体です。市の一覧にある8団体を載せました。</p>
    <h2 className="mb-2 mt-4 text-[13px] font-bold">データについて</h2>
    <ul className="m-0 list-disc space-y-1 pl-4 text-mirai-text-subtle">
      <li>各団体の「法人の概要」（2026年7月1日現在）の「市からの財政支出等」と「財務概況」を書き写しました。</li>
      <li>空欄の項目は「記載なし」としました。0円とは限りません。</li>
      <li>団体の収支が赤字であることや、市からの額が多いこと自体は、問題を示すものではありません。</li>
      <li>予算のどの事業から払ったかは、この資料からは分かりません。サンキー図の右端にも同じ額を並べ、予算書に団体名か施設名が出る4団体だけを、款と点線で結んでいます。</li>
      <li>市が25%以上を出資する株式会社（4団体）は、この一覧に入れていません。</li>
    </ul>
  </HeaderHelp>;
}
