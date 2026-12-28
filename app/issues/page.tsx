import type { ReactNode } from 'react';
import { AppHeader } from '@/components/navigation/AppHeader';
import { LegalLinks } from '@/components/legal/LegalLinks';
import { ExternalLink } from '@/components/legal/LegalDocument';
import { FiscalHealth } from '@/client/components/city/FiscalHealth';
import { pageMetadata } from '@/app/lib/page-metadata';
import { cityYen } from '@/app/lib/city-format';
import { COMPARISONS, CONTRACT_CHANGES, COUNCIL, DEFICIT_TOTAL, EFFECTS, ISSUES_DATES, ISSUE_SOURCES, OUTLOOK, REVISIONS, type CouncilKey } from '@/app/lib/city-issues';

export const metadata = pageMetadata('/issues');

const CARD = 'rounded-2xl border border-mirai-border bg-card p-5 sm:p-6';
const NOTE = 'text-xs leading-relaxed text-mirai-text-subtle';
const oku = (v: number) => `${v < 0 ? '−' : ''}${Math.abs(v).toLocaleString('ja-JP')}億円`;

const PROBLEMS: readonly { title: string; body: ReactNode }[] = [
  { title: '大きな建設が、同じ時期に重なっています。', body: '手柄山のスポーツ施設（契約額 約469億円）、新美化センター（同 約363億円）、道の駅（同 約38億円）、新しい市立高校などです。市の見通しでは、借金の返済（公債費）が2025年度の208億円から、2027年度に240億円へ増えます。' },
  { title: '契約のあとに、費用が増えています。', body: '手柄山のスポーツ施設の契約額は、2回の変更で約69億円増えました。物価と人件費の上昇が続くと、これから契約する事業でも同じことが起こりえます。' },
  { title: '福祉の費用が、毎年増えています。', body: '介護保険の予算は1年で約25億円、障害福祉の自立支援給付は約23億円増えました（2025年度から2026年度の当初予算）。どちらも国や県、保険料と一緒に負担するので、増えた額がすべて市の負担になるわけではありません。' },
  { title: '働く世代が減ります。', body: '15〜64歳の人口は、2020年の31万6,500人から2040年には25万8,900人へ、約18%減る見込みです。市税を納める人が減り、施設や道路は同じ数のまま残ります。' },
  { title: '兵庫県の財政も厳しくなっています。', body: '県は2025年度の決算で、借金をするのに国の許可が要る団体になりました。市は、県の投資の抑制が市の予算に影響することを心配しています。' },
];

const PROPOSALS: readonly { title: string; body: string; city?: string; council?: CouncilKey }[] = [
  { title: '大きな事業を1つの表にまとめ、毎年公表する', body: '手柄山、新美化センター、道の駅、新しい市立高校、消防署について、当初の額、いまの額、完成後の1年の維持費、借金の返済額を並べます。1つずつ見ると妥当でも、重ねると無理がある場合に気付けます。', council: 'works' },
  { title: '費用が増えたときに、立ち止まる線を先に決める', body: '契約額が当初から1割増えたら、続ける・減らす・延ばすの3案を議会に示す、という決まりを作ります。物価の上昇に合わせた増額は必要なことも多いので、止めるためではなく、選ぶための線です。', council: 'works' },
  { title: '建物の数を、使う人の数に合わせる', body: '廃止や統合が決まった施設の跡地と、残す施設の改修費を、10年分まとめて示します。廃止だけが先に進むと、市民には失うものしか見えません。', city: '市は、公共施設の再編と、学校の統合を進めています。', council: 'facilities' },
  { title: '施設の更新のための積み立てを、決まりにする', body: '黒字の一部を公共施設の基金に積む割合を、条例や方針で決めます。余った年だけ積むやり方より、将来の改修に備えられます。', city: '2026年3月の補正予算で、公共施設整備基金に20億円を積み立てました。', council: 'saving' },
  { title: '料金を上げるときは、何に使ったかを毎年示す', body: '放課後児童クラブのように、上げた分で支援員や備品がどれだけ増えたかを公表します。値上げへの納得と、次の見直しの材料になります。', council: 'fees' },
  { title: '重くなる前の福祉に、お金を移す', body: '介護予防や、障害のある人の相談支援を先に増やします。効果が出るまで数年かかるので、給付の伸びと並べて毎年確かめます。', city: '市は、相談支援の事業所を開くときの人件費を支援しています。相談支援の利用率は、98.3%から88.5%に下がりました。' },
  { title: '国と県に、足りない額を数字で求める', body: '介護と障害福祉の地域区分、情報システムの標準化の費用は、国の決まりで市の負担が決まります。近くの市との差や、増えた運用費を額で示して求めます。', city: '市は、どちらも国への要望書に載せています。' },
];

function Section({ id, title, lead, children }: { id: string; title: string; lead?: string; children: ReactNode }) {
  return <section aria-labelledby={`h-${id}`} className="space-y-3">
    <h2 id={`h-${id}`} className="scroll-mt-24 text-xl font-bold tracking-normal [word-break:auto-phrase]">{title}</h2>
    {lead && <p className="text-sm leading-relaxed text-mirai-text-subtle">{lead}</p>}
    {children}
  </section>;
}

function Points({ items }: { items: readonly { title: string; body: ReactNode; city?: string; council?: CouncilKey }[] }) {
  return <ol className={`${CARD} space-y-5`}>{items.map((p, i) => <li key={p.title} className="flex gap-3">
    <span aria-hidden="true" className="flex size-7 shrink-0 items-center justify-center rounded-full bg-mirai-surface-teal text-sm font-bold text-primary-accent">{i + 1}</span>
    <div className="min-w-0 text-sm leading-[1.9]"><h3 className="text-base font-bold">{p.title}</h3><p>{p.body}</p>
      {p.city && <p className="mt-1 text-mirai-text-subtle"><b>市の動き：</b>{p.city}</p>}
      {p.council && <div className="mt-3 border-l-4 border-primary/40 pl-3"><h4 className="text-sm font-bold">市議会での動き</h4>
        <ul className="mt-1 space-y-1">{COUNCIL[p.council].map(b => <li key={b.title}><ExternalLink href={b.url}>{b.title}</ExternalLink><span className="ml-2 inline-block text-xs text-mirai-text-subtle">{b.when}</span></li>)}</ul></div>}</div>
  </li>)}</ol>;
}

/** 「課題と対応」。このページだけは作成者の評価・提案・試算を含む（2026-12-28 姫路市版で作り直し） */
export default function IssuesPage() {
  const { writtenOn, publishedOn, updatedOn, checkedOn } = ISSUES_DATES;
  const worst = Math.max(...OUTLOOK.map(o => -o.change));
  return <div className="flex min-h-screen flex-col bg-background text-mirai-text">
    <AppHeader current="/issues" />
    <main className="mx-auto w-full max-w-5xl flex-1 space-y-10 px-4 py-4 sm:px-6 sm:py-6 lg:px-8">
      <header className="space-y-3">
        <div className="rounded-2xl bg-mirai-gradient p-5 md:p-8 lg:p-10">
          <p className="text-sm font-bold">課題と対応</p>
          <h1 className="mt-1 text-2xl font-bold tracking-normal [word-break:auto-phrase] sm:text-3xl/10">いまは健全。大きな建設が重なる数年が正念場</h1>
          <p className="mt-2 text-sm font-medium leading-relaxed sm:text-[15px]">姫路市の2025年度の決算は黒字で、国の基準にも余裕があります。一方、市の見通しでは、何もしない場合、2025〜2029年度の収支の赤字が合わせて{DEFICIT_TOTAL}億円になります。</p>
        </div>
        <div className={`${CARD} text-sm leading-relaxed`}>
          <p><b>このページは分析です。</b>ほかの画面は市の資料の数字を整理したものですが、ここには作成者の評価、対応案、概算が入っています。概算には「試算」と書きました。姫路市の見解ではありません。</p>
          <p className="mt-2 text-xs text-mirai-text-subtle">書いた日：{writtenOn}{publishedOn && `　公開日：${publishedOn}`}{updatedOn && `　更新日：${updatedOn}`}　資料を確認した日：{checkedOn}</p>
        </div>
      </header>

      <Section id="health" title="財政の顔色：2029年度の推計まで、国の基準には触れない" lead="国が決めた財政の基準に触れるかどうかを、顔の表情で表しました。"><FiscalHealth /></Section>

      <Section id="outlook" title={`5年間で、収支が${DEFICIT_TOTAL}億円悪くなる見通し`} lead="市が「行財政改革プラン2029」に載せた、行財政改革をしない場合の見通しです。棒は、その年度の収支が前の年度よりどれだけ悪くなるか（単年度収支の赤字）です。">
        <div className={CARD}>
          <ul className="space-y-1.5 text-sm tabular-nums">{OUTLOOK.map(o => <li key={o.year} className="grid grid-cols-[5em_minmax(0,1fr)_5em] items-center gap-2"><span>{o.year}年度</span>
            <span className="block h-4 rounded-r bg-primary" style={{ width: `${-o.change / worst * 100}%` }} aria-hidden="true" /><b className="text-right">{oku(o.change)}</b></li>)}</ul>
          <details className="mt-4 text-sm"><summary className="cursor-pointer font-bold text-primary-accent">公債費・建設の費用・基金・借金の残高も表で見る</summary>
            <div className="overflow-x-auto"><table className="mt-2 w-full whitespace-nowrap text-right tabular-nums">
              <thead><tr className="border-b border-mirai-border text-xs">{['年度', '単年度収支', '実質収支', '公債費', '投資的経費', '基金残高', '地方債残高'].map((h, i) => <th key={h} scope="col" className={i ? 'px-2 py-1.5' : 'py-1.5 text-left'}>{h}</th>)}</tr></thead>
              <tbody>{OUTLOOK.map(o => <tr key={o.year} className="border-b border-border"><th scope="row" className="py-1.5 text-left font-normal">{o.year}</th>{[o.change, o.surplus, o.debt, o.invest, o.fund, o.loan].map((v, i) => <td key={i} className="px-2">{oku(v)}</td>)}</tr>)}</tbody>
            </table></div>
            <p className={`mt-2 ${NOTE}`}>普通会計の見込み額です。基金の取り崩しで不足を埋めないことを前提にしています。基金残高は、土地開発基金と美術品取得基金を除きます。市の表は億円単位に丸めてあるため、足し引きが1億円ほど合わないことがあります。</p>
          </details>
        </div>
        <div className={`${CARD} text-sm leading-[1.9]`}><h3 className="text-base font-bold">見通しのあとに分かったこと</h3>
          <p>見通しは2024年10月1日時点のものです。2025年度の決算では、一般会計が55億4,316万円の黒字（実質収支）で、市税は過去最高でした。2026年9月の予算編成方針でも、市は、扶助費や人件費の増加で財政の弾力性の低下が進むと見込んでいます。新しい収支の見通しは、2026年12月28日の時点では見つけられませんでした。</p></div>
      </Section>

      <Section id="problems" title="問題点"><Points items={PROBLEMS} />
        <div className={CARD}><h3 className="text-base font-bold">契約のあとに金額が変わった工事の例</h3>
          <div className="overflow-x-auto"><table className="mt-2 w-full min-w-[32rem] text-left text-sm">
            <thead><tr className="border-b border-mirai-border text-xs"><th scope="col" className="py-2">工事</th><th scope="col" className="px-2 text-right">はじめ</th><th scope="col" className="px-2 text-right">いま</th><th scope="col">変更</th></tr></thead>
            <tbody>{CONTRACT_CHANGES.map(c => <tr key={c.name} className="border-b border-border"><th scope="row" className="py-2 font-bold">{c.name}</th><td className="whitespace-nowrap px-2 text-right tabular-nums">{cityYen(c.first)}</td><td className="whitespace-nowrap px-2 text-right tabular-nums">{cityYen(c.last)}</td><td>+{((c.last / c.first - 1) * 100).toFixed(1)}%<span className="block text-xs text-mirai-text-subtle">{c.when}</span></td></tr>)}</tbody>
          </table></div><p className={`mt-2 ${NOTE}`}>議案書の契約額です。「はじめ」は、2025年度からの議案で確かめられる最初の額です。手柄山のスポーツ施設は、それより前に変更があったかもしれません。</p></div>
      </Section>

      <Section id="proposals" title="対応案（優先する順）" lead="順番と内容は、作成者の考えです。"><Points items={PROPOSALS} />
        <p className={NOTE}>「市議会での動き」は、2025年6月から2026年12月までの議案333件から、作成者が関係すると判断したものです。題名を押すと、市の公式の議案書（PDF）が開きます。議案が対応案に賛成しているという意味ではありません。</p>
      </Section>

      <Section id="simulation" title="どの対策がどれくらい効くか（試算）" lead={`収支の赤字がいちばん大きい2027年度の${worst}億円に対する、効果の大きさの目安です。小さな節約だけでは足りず、大きな建設の時期と規模の調整が欠かせません。`}>
        <div className={CARD}><table className="w-full text-left text-sm">
          <thead><tr className="border-b border-mirai-border text-xs"><th scope="col" className="py-2">対策</th><th scope="col" className="px-2 text-right">1年の効果</th><th scope="col" className="text-right">{worst}億円に占める割合</th></tr></thead>
          <tbody>{EFFECTS.map(e => <tr key={e.name} className="border-b border-border"><th scope="row" className="py-2 font-bold">{e.name}<span aria-hidden="true" className="mt-1 block h-2 rounded-r bg-primary" style={{ width: `max(2px, ${e.yearly / EFFECTS[0].yearly * 100}%)` }} /></th>
            <td className="whitespace-nowrap px-2 text-right tabular-nums">約{e.yearly.toFixed(1)}億円</td><td className="whitespace-nowrap text-right tabular-nums">約{e.yearly / worst < 0.01 ? (e.yearly / worst * 100).toFixed(1) : Math.round(e.yearly / worst * 100)}%</td></tr>)}</tbody></table>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm leading-relaxed">
            <li>減らす割合は、大きさを比べるために置いたものです。実現できるという意味ではなく、市民の暮らしへの影響も入っていません。</li>
            <li>建設費の見直しは、いちばん大きな対策になりえますが、財源の内訳が分からないため、効果を計算していません。</li>
          </ul>
          <details className="mt-4 text-sm"><summary className="cursor-pointer font-bold text-primary-accent">計算の前提</summary><ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-relaxed text-mirai-text-subtle">
            <li>その他経費と人件費は、市の見通しの2029年度の額です。国や県の補助が付く分も含むため、市の負担の減り方は、これより小さくなります。</li>
            <li>使用料と手数料は、2026年度の一般会計の予算額に、利用が減らないと置いて掛けました。</li>
            <li>訓練等給付費は、2026年度の予算54億2,664万円のうち、市が負担する4分の1で計算しました。</li></ul></details></div>
      </Section>

      <Section id="comparison" title="中核市の平均との比較" lead="緑が姫路市、灰色が中核市の平均です。市が公表している値を並べました。どれも、姫路市のほうが良い数字です。">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{COMPARISONS.map(c => { const max = Math.max(...c.values); return <div key={c.title} className="rounded-2xl border border-mirai-border bg-card p-4">
          <h3 className="text-sm font-bold">{c.title}</h3><p className={NOTE}>{c.note}</p>
          <ul className="mt-2 space-y-1 text-sm tabular-nums">{c.values.map((v, i) => <li key={i} className={`grid grid-cols-[4em_minmax(0,1fr)_4.8em] items-center gap-2 ${i ? '' : 'font-bold'}`}><span>{i ? '平均' : '姫路市'}</span>
            <span aria-hidden="true" className={`block h-3 rounded-r ${i ? 'bg-[#b1b1b1]' : 'bg-primary'}`} style={{ width: `${v / max * 100}%` }} /><span className="text-right">{v.toFixed(c.digits)}{c.unit}</span></li>)}</ul>
          <p className={`mt-2 ${NOTE}`}>{c.year}</p></div>; })}</div>
      </Section>

      <Section id="unknown" title="確認できていないこと"><ul className={`${CARD} list-disc space-y-2 !pl-9 text-sm leading-relaxed`}>
        <li>大きな事業の、完成後の1年の維持費と、事業ごとの借金の返済額は調べていません。</li>
        <li>行財政改革プランの取り組みで、見通しの赤字がどれだけ減ったかは確かめていません。</li>
        <li>対応案が市民の暮らしに与える影響は、事業ごとには調べていません。</li>
        <li>市議会は、議案だけを調べました。議員の質問と市の答弁は調べていません。</li>
      </ul></Section>

      <Section id="sources" title="出典と更新の記録"><div className={`${CARD} space-y-3 text-sm leading-relaxed`}>
        {ISSUE_SOURCES.map(g => <div key={g.group}><h3 className="font-bold">{g.group}</h3><ul className="list-disc pl-5">{g.items.map(s => <li key={s.url}><ExternalLink href={s.url}>{s.title}</ExternalLink></li>)}</ul></div>)}
        <div className="border-t border-mirai-border pt-3"><h3 className="font-bold">更新の記録</h3><ul>{REVISIONS.map(r => <li key={r.on + r.what}>{r.on}　{r.what}</li>)}</ul></div>
      </div></Section>
    </main>
    <footer className="mt-4 bg-mirai-text px-4 py-6 text-xs leading-relaxed text-white sm:px-6 lg:px-8"><div className="mx-auto max-w-6xl"><LegalLinks /></div></footer>
  </div>;
}
