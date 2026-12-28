/**
 * 「自分で分析する」ページ（/analyze）の文言とデータ。
 * 札幌市版・姫路市版に改造: AI がサイトから直接データを引く仕組み（API・MCP）は無いため、
 * 「CSV をダウンロードして、依頼文と一緒に AI に渡す」手順に替えた。
 * 答えの例の数字は yosan_jigyo_4nen.csv の「事業」に「給食」を含む行の年度ごとの合計（tests/analyze-content.test.ts で照合）。
 */
import { withBase } from '@/app/lib/site-url';

export const DOWNLOAD_DIR = withBase('/downloads/himeji/');
export interface CityDownload { file: string; title: string; detail: string; unit: string; rows: number; source: string }
export const DOWNLOADS: readonly CityDownload[] = [
  { file: 'yosan_jigyo_4nen.csv', title: '当初予算（事業ごと）', detail: '2023〜2026年度・全会計', unit: '千円', rows: 4651, source: '各年度の一般会計・特別会計・公営企業会計予算' },
  { file: 'yosan_moku_4nen.csv', title: '当初予算（目ごと）', detail: '2023〜2026年度・全会計', unit: '千円', rows: 1230, source: '各年度の一般会計・特別会計・公営企業会計予算' },
  { file: 'seisaku_hyoka.csv', title: '総合計画の政策評価', detail: '26政策の市民アンケートと成果指標、市の5段階評価', unit: '指標ごと', rows: 222, source: '総合計画の政策評価（令和6〜8年度）' },
  { file: 'nyusatsu.csv', title: '工事と設計などの入札結果', detail: '2024・2025年度と、2026年度の途中まで', unit: '円（税抜き）', rows: 1930, source: '入札結果情報（工事・コンサル）' },
  { file: 'kikin.csv', title: '基金の残高', detail: '2024・2025年度末と、1年間の増減', unit: '円', rows: 23, source: '令和7年度 歳入歳出決算附属書類' },
  { file: 'dantai.csv', title: '外郭団体への委託料・補助金', detail: '2023〜2025年度、8団体', unit: '千円', rows: 24, source: '各団体の「法人の概要」' },
];
export const README_FILE = 'readme.txt';
export const MAIN_FILE = DOWNLOADS[0].file;

/** 依頼文。2行目の question だけ書き換えてもらう */
export const PROMPT = {
  before: '添付した「姫路市予算ビュー（非公式）」のデータと、その説明（readme.txt）を読んで調べてください。',
  label: '知りたいこと：',
  question: '姫路市は給食にいくら使う予定？ 2023〜2026年度の当初予算の推移をグラフにして。',
  after: '数字には、元になった年度・会計・款・事業の名前と、出典の資料名を付けてください。金額の単位に注意し、データから分かることと分からないことを分けて書いてください。',
} as const;

/** 3行の形を崩さないよう、改行は空白にまとめる。空のときは例の質問を使う */
export function buildPromptText(question: string = PROMPT.question): string {
  const q = question.replace(/\s*[\r\n]+\s*/g, ' ').trim() || PROMPT.question;
  return `${PROMPT.before}\n${PROMPT.label}${q}\n${PROMPT.after}`;
}
export const PROMPT_TEXT = buildPromptText();

/**
 * チャットの画面を開くボタン。依頼文は URL に入れない。
 * 入れると、ファイルを付ける前に自動で送信されることがあるため（元の版の ?q= は使わない）。
 */
export const CHAT_SERVICES = [
  { id: 'chatgpt', label: 'ChatGPT', url: 'https://chatgpt.com/' },
  { id: 'claude', label: 'Claude', url: 'https://claude.ai/new' },
] as const;

export const NOTICE = {
  hint: '押すと、依頼文をコピーして、新しいタブでチャットを開きます。',
  opened: 'チャットを開きました。ファイルを付けて、依頼文を貼り付けてください。',
  failed: 'コピーできませんでした。下の文を選んでコピーしてください',
} as const;

/** 答えの例（単位は千円） */
export const EXAMPLE_WORD = '給食';
export const EXAMPLE_SERIES: readonly { year: number; thousandYen: number; label: string }[] = [
  { year: 2023, thousandYen: 3_838_830, label: '38.4億' },
  { year: 2024, thousandYen: 3_788_712, label: '37.9億' },
  { year: 2025, thousandYen: 4_036_045, label: '40.4億' },
  { year: 2026, thousandYen: 4_353_805, label: '43.5億' },
];
export const EXAMPLE_LINK = `/budget-sankey?year=2026&fpq=${encodeURIComponent(EXAMPLE_WORD)}&ffp=1`;
/** 出典の書き方の例 */
export const attribution = (title: string) => `出典：${title}（姫路市の公開資料を個人が加工）`;
