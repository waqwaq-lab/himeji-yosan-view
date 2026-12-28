import { AppHeader } from '@/components/navigation/AppHeader';
import { LegalLinks } from '@/components/legal/LegalLinks';
import { DIGITAL_AGENCY_URL } from '@/components/navigation/pages';
import { pageMetadata } from '@/app/lib/page-metadata';
import { Button } from '@/components/ui/button';

export const metadata = pageMetadata('/digital-agency');

const STEPS = [
  { title: '下の緑のボタンを押す', body: 'デジタル庁の画面が、新しいタブで開きます。グラフが出るまで、10秒ほどかかることがあります。' },
  { title: '「北海道」を「兵庫県」に変える', body: 'グラフの左上に、「北海道」「札幌市」と書かれた2つの欄があります。左の欄を押し、一覧から「兵庫県」を選びます。' },
  { title: '「札幌市」を「姫路市」に変える', body: '右の欄を押し、「姫路市」を選びます。左上の青い枠に「兵庫県 姫路市」と出れば、姫路市の数字です。' },
] as const;

/**
 * デジタル庁の画面へ進む前の案内（2026-12-28 姫路市版で追加）。
 * デジタル庁のダッシュボードは必ず札幌市で開き、住所で市を指定できない（選び直しても住所が変わらないことを確かめた）ため、選び方を先に見せる。
 * 指定できる住所ができたら、この画面をやめて直接つなぐ。
 */
export default function DigitalAgencyPage() {
  return <div className="flex min-h-screen flex-col bg-background text-mirai-text">
    <AppHeader current="/digital-agency" />
    <main className="mx-auto w-full max-w-3xl flex-1 space-y-5 px-4 py-6 sm:px-6">
      <header>
        <h1 className="text-xl font-bold sm:text-2xl">デジタル庁の画面で、姫路市の決算を見る</h1>
        <p className="mt-2 text-sm leading-relaxed">デジタル庁の「地方財政（市町村ごと）に関するダッシュボード」では、姫路市の決算のグラフを、ほかの市と比べて見られます。</p>
      </header>
      <div role="note" className="rounded-xl border-2 border-primary bg-mirai-surface-teal px-4 py-3 text-sm leading-relaxed">
        <strong>はじめに出るのは、姫路市ではなく札幌市の数字です。</strong>次の順に、姫路市へ変えてください。
      </div>
      <ol className="m-0 list-none space-y-3 p-0">{STEPS.map((s, i) => <li key={s.title} className="flex gap-3 rounded-xl border border-mirai-border bg-card p-4">
        <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-base font-bold text-primary-foreground">{i + 1}</span>
        <div className="min-w-0"><h2 className="text-base font-bold">{s.title}</h2><p className="mt-1 text-sm leading-relaxed text-mirai-text-secondary">{s.body}</p></div>
      </li>)}</ol>
      <Button asChild size="lg" className="w-full sm:w-auto"><a href={DIGITAL_AGENCY_URL} target="_blank" rel="noopener noreferrer">デジタル庁の画面を開く（新しいタブ）↗</a></Button>
      <p className="text-xs leading-relaxed text-mirai-text-subtle">デジタル庁の画面は、国の「地方財政状況調査」をもとにした決算の数字です。会計の範囲や年度が違うため、このサイトの予算の数字とは一致しません。市を選んだ状態で開くリンクは作れないため、この案内をはさんでいます（2026年12月28日に確認）。</p>
    </main>
    <footer className="mt-4 bg-mirai-text px-4 py-6 text-xs leading-relaxed text-white sm:px-6 lg:px-8"><div className="mx-auto max-w-3xl"><LegalLinks /></div></footer>
  </div>;
}
