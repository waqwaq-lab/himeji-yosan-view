'use client';

/**
 * サンキー図（/budget-sankey）のヘッダーの「説明」。図の読み方とデータの出典をまとめる。
 * 2026-12-28 姫路市版に改造: 札幌市版の説明を、姫路市の当初予算の説明に書き換えた。2026-12-29 に決算の説明を足した。
 */
import Link from 'next/link';
import { DATA_IMPORTED_ON } from '@/app/lib/product';
import { HeaderHelp } from '@/client/components/HeaderHelp';

export function UnifiedHelp({ documents }: { documents: ReadonlyArray<{ url: string; title: string }> }) {
  return <HeaderHelp id="sankey-help" label="この図の説明">
        <h2 className="mb-2 text-[13px] font-bold">この図の読み方</h2>
        <dl className="space-y-2 text-mirai-text-subtle">
          <div><dt className="font-bold text-mirai-text">流れ</dt>
            <dd>左から、歳入 → 会計 → 款 → 項 → 目 → 事業 の順に、お金がどこからどこへ流れるかを1本の図で示します。帯の太さが金額です。目の列は、はじめは隠しています。列は右上の歯車（表示設定）で出し入れできます。</dd></div>
          <div><dt className="font-bold text-mirai-text">「当初予算」と「決算」</dt>
            <dd>上の欄で切り替えます。当初予算は、年度の初めに立てた見込みです。決算は、年度が終わったあとの、実際に入った額と使った額です。途中で足した予算や、前の年度から繰り越したお金も入るため、2つの額は大きく違うことがあります。2026年度は年度の途中なので、決算はまだありません。</dd></div>
          <div><dt className="font-bold text-mirai-text">表示件数と「N件」</dt>
            <dd>各列は金額の大きい順に上位だけを出し、残りは「1,234事業」のような集約ノードにまとめます。上部のバーで表示件数と表示位置を変えられます。</dd></div>
          <div><dt className="font-bold text-mirai-text">詳細パネル</dt>
            <dd>ノードをクリックすると左に詳細が出ます。事業なら、事業の内訳、4年度の当初予算、決算額、款・項・目、出典のページを確認できます。</dd></div>
          <div><dt className="font-bold text-mirai-text">右端の「外郭団体」</dt>
            <dd>市が出資したり、人やお金の面で続けて関わったりしている8団体と、市からの委託料・補助金の合計です。団体の決算の額で、左の予算の内訳ではないため、金額の帯ではつないでいません。予算書に団体名か施設名が出る4団体だけ、その款と点線で結びました。ほかの4団体は、どの款から払われたか分からないため、線を引いていません。公表は2023〜2025年度なので、2026年度の図には2025年度の額を出します。</dd></div>
          <div><dt className="font-bold text-mirai-text">いちばん右の「落札」</dt>
            <dd>市の工事・設計・測量などの入札で落札した事業者と、その年度の落札額（税抜き）の合計です。物品の購入、随意契約、入札にかけていない業務委託は含みません。落札額は契約全体の額で、左の予算の内訳でも、その年度に払った額でもありません。市の入札結果には担当課や予算の事業名がなく、どの事業の工事か分からないため、線は引いていません。データは2024〜2026年度（2026年度は12月21日の開札まで）です。列は、右上の歯車（表示設定）の「表示する列」で隠せます。<Link href="/vendors" className="text-primary-accent underline underline-offset-2">事業者の画面</Link>では、件名でも探せます。</dd></div>
          <div><dt className="font-bold text-mirai-text">事業ごとの支出先がない理由</dt>
            <dd>姫路市は、事業ごとの支出先や再委託を一覧で公表していません。推測で埋めず、列を設けていません。</dd></div>
        </dl>
        <h2 className="mb-2 mt-4 text-[13px] font-bold">データについて</h2>
        <ul className="m-0 list-disc space-y-1 pl-4 text-mirai-text-subtle">
          <li>2023〜2026年度の当初予算と、2023〜2025年度の決算です。一般会計、特別会計、企業会計の11会計（2023年度は12会計）が入っています。国民健康保険は、2つの勘定を別の会計として数えています。補正予算だけの図はありません。当初予算の図でも、事業の詳細に2025年度の決算額を出します。名前や区分が合わない事業と、水道・下水道は「記載なし」です。データを取り込んだ日：{DATA_IMPORTED_ON}</li>
          <li>決算の図では、会計に入った額と使った額が一致しません。残ったお金は、次の年度へ繰り越したり、積み立てたりします。</li>
          <li>決算の水道・下水道・都市開発整備は「項」までの税込の額で、目と事業は「内訳なし」とまとめました。市の決算書は、目ごとの額が税抜で、税込の予算と比べられないためです。</li>
          <li>国や市の「普通会計」の決算とは、会計の範囲が違うため、額が一致しません。</li>
          <li>全会計の合計には、会計の間の繰入れなど、同じお金を重ねて数えた分が含まれます。市が実際に使う額より大きくなります。</li>
          <li>会計から先の帯は、歳入の種類ごとの使い道を示すものではありません。どの収入がどの事業に使われたかは、この図からは分かりません。</li>
          <li>企業会計（水道、下水道と、2023年度の都市開発整備）は、事業ではなく「目」までの額です。収入と支出の予定額は一致しません。足りない分は、積み立てたお金などで補います。</li>
          <li>札幌市版では「局」の列がありますが、姫路市の予算書には局ごとの一覧がないため、「款」（使いみちの大きな区分）にしました。会計が違う款は、分けて並べています。</li>
          <li>事業の下の内訳は、予算書の説明欄に書かれた範囲だけです。同じ名前の事業でも、年度によってまとめ方が変わることがあります。</li>
          <li>市の資料（PDF）から読み取りました。予算は4年度とも各会計の総括表の合計と、決算は3年度とも市の「実質収支に関する調書」と企業会計決算総括表の合計と一致することを確かめました。引用するときは原本を確かめてください。</li>
        </ul>
        {documents.length > 0 && <>
          <h2 className="mb-2 mt-4 text-[13px] font-bold">この年度の出典</h2>
          <ul className="m-0 list-disc space-y-1 pl-4">
            {documents.map(d => <li key={d.url}><a href={d.url} target="_blank" rel="noopener noreferrer" className="text-primary-accent underline underline-offset-2">姫路市「{d.title}」（PDF）</a></li>)}
          </ul>
        </>}
        <h2 className="mb-2 mt-4 text-[13px] font-bold">このサイトについて</h2>
        <p className="text-mirai-text-subtle">市民向けの非公式な解説サイトです。姫路市の公開資料を加工したもので、姫路市やチームみらいが作成したものではありません。元のプログラムとソースコードについては<Link href="/terms#ip" className="text-primary-accent underline underline-offset-2">利用規約</Link>をご覧ください。</p>
  </HeaderHelp>;
}
