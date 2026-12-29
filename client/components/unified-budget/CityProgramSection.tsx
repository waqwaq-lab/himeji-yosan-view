'use client';

/**
 * 札幌市版: 事業の詳細（事業の内訳・当初予算の推移・2025年度の決算・予算の区分）。2026-12-26 追加、決算は 2026-12-28。
 * 元の rs-vis の UnifiedProjectSections（政策評価・事業概要・予算推移など、国のデータを API で引く）の代わり。
 * データは予算書の説明欄から読み取ったもので、生成済みグラフのノードに入っている。
 */
import type { CityProgram } from '@/types/unified-budget';
import { formatBudgetFromYen } from '@/client/lib/formatBudget';
import { cn } from '@/lib/utils';
import { cityDelta } from '@/app/lib/city-format';
import { SETTLEMENT_SOURCE, SETTLEMENT_SOURCES, SETTLEMENT_YEAR } from '@/app/lib/city-sources';
import { FactRow } from './FactRow';

/** settlement は決算の図のとき。program.settled はその年度の決算で、出典のページも決算の資料のもの */
export function CityProgramSection({ program, year, settlement = false }: { program: CityProgram; year: number; settlement?: boolean }) {
  const max = Math.max(1, ...program.history.map(h => h.amount ?? 0));
  const missing = program.history.some(h => h.amount === null);
  const settledYear = settlement ? year : SETTLEMENT_YEAR;
  const source = settlement ? { title: program.sourceTitle, url: SETTLEMENT_SOURCES.find(s => s.title === program.sourceTitle)?.url ?? SETTLEMENT_SOURCE.url } : SETTLEMENT_SOURCE;
  const settled = program.settled, planned = program.history.find(h => h.year === settledYear)?.amount ?? null;
  const enterprise = program.account !== '一般会計' && !program.account.endsWith('特別会計');
  /** 決算の図の企業会計は、「項」の額を1つにまとめている */
  const lumped = settlement && enterprise;
  return <div className="space-y-3 pb-3 text-xs text-mirai-text-secondary">
    <section aria-label="事業の内訳">
      <h3 className="mb-1 text-xs font-bold text-mirai-text">事業の内訳</h3>
      <p className="leading-relaxed">{program.description || (lumped ? '市の決算書は、「目」ごとの額が税抜です。ここでは、税込で載っている「項」の額を1つにまとめています。'
        : settlement && !program.history.some(h => h.year === year && h.amount !== null) ? '同じ年度の当初予算に、会計・款・項・目・事業名が同じ事業がないため、内訳は分かりません。' : '予算書に、この事業の内訳の記載はありません。')}</p>
      {program.description && <p className="mt-1 text-[11px] text-mirai-text-muted">
        {settlement ? `${year}年度の当初予算の予算書から読み取りました。` : `「${program.sourceTitle}」${program.page}ページの説明欄から読み取りました。`}人数は、その経費で働く人や委員の数です。
      </p>}
    </section>
    <section aria-label="当初予算の推移" className="border-t border-border pt-3">
      <h3 className="mb-1 text-xs font-bold text-mirai-text">当初予算の推移</h3>
      <dl className="space-y-1">
        {program.history.map(h => <div key={h.year} className="grid grid-cols-[4.5rem_1fr_6rem] items-center gap-2">
          <dt className={cn('tabular-nums', h.year === year && 'font-bold text-mirai-text')}>{h.year}年度</dt>
          <dd aria-hidden className="h-2.5 rounded-full bg-mirai-surface">
            {h.amount !== null && <span className={cn('block h-full rounded-full', h.year === year ? 'bg-primary' : 'bg-primary/40')} style={{ width: `${Math.max(1, 100 * h.amount / max)}%` }} />}
          </dd>
          <dd className={cn('text-right tabular-nums', h.year === year && 'font-bold text-mirai-text')}>{h.amount === null ? '—' : formatBudgetFromYen(h.amount)}</dd>
        </div>)}
      </dl>
      <p className="mt-1 text-[11px] leading-relaxed text-mirai-text-muted">
        {lumped ? '同じ「項」の、目の額を足したものを並べています。' : '会計・款・まとまり・事業名が完全に同じものを並べています。'}
        {missing && (lumped ? '「—」は、当初予算に同じ「項」がない年度です。' : '「—」は同じ名前の事業がない年度です。名前やまとまりが変わった場合も含み、0円とは限りません。')}
      </p>
    </section>
    <section aria-label={`${settledYear}年度の決算`} className="border-t border-border pt-3">
      <h3 className="mb-1 text-xs font-bold text-mirai-text">{settledYear}年度の決算（実際に使った額）</h3>
      <dl className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-0.5 tabular-nums">
        <dt>決算額</dt><dd className="text-right font-bold text-mirai-text">{settled ? formatBudgetFromYen(settled.amount) : '記載なし'}</dd>
        {settled && <><dt>同じ年度の当初予算</dt><dd className="text-right">{planned === null ? '—' : formatBudgetFromYen(planned)}</dd></>}
        {settled && planned !== null && <><dt>当初予算との差</dt><dd className="text-right">{cityDelta(settled.amount - planned)}</dd></>}
      </dl>
      <p className="mt-1 text-[11px] leading-relaxed text-mirai-text-muted">{settled ? <>
        {settlement ? planned === null ? `同じ年度の当初予算に、同じ${lumped ? '「項」' : '名前の事業'}がないため、差は出していません。` : lumped ? '当初予算とは、税込の「項」の額どうしを比べました。' : '当初予算とは、会計・款・項・目・事業名が同じものを比べました。' : '決算の資料で、会計・款・項・目・事業名が同じものを並べました（目の名前が変わった事業は、上の推移で2025年度と結べたもの）。'}当初予算のあとの補正や、前の年度からの繰越し、次の年度への繰越しがあるため、差は節約や使いすぎを示すものではありません。出典：<a href={`${source.url}#page=${settled.page}`} target="_blank" rel="noopener noreferrer" className="text-primary-accent underline underline-offset-2">「{source.title}」のPDF {settled.page}ページ目 ↗</a>
      </> : enterprise ? <>水道と下水道は、市の決算書の「目」ごとの額が税抜で、税込の予算とそのまま比べられないため、載せていません。</>
        : <>決算の資料に、会計・款・項・目・事業名が同じものが見つかりませんでした。名前や区分が変わった場合や、新しい事業の場合があり、0円とは限りません。</>}</p>
    </section>
    <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 border-t border-border pt-3">
      {program.group && <FactRow k="事業のまとまり" v={program.group} />}
      <FactRow k="会計" v={program.account} />
      {program.kan && <FactRow k="款" v={program.kan} />}
      <FactRow k="項" v={program.kou} />
      {program.moku && <FactRow k="目" v={program.moku} />}
    </dl>
    <p className="text-[11px] leading-relaxed text-mirai-text-muted">この事業の支出先は、市が事業ごとに公表していないため示していません。</p>
  </div>;
}
