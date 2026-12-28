/**
 * 姫路市版（2026-12-28 追加）: バブル図の丸にする範囲。本家（政府予算ビュー）のバブル図とそろえる。
 * 本家の丸は国の行政事業レビューの対象で、職員の人件費、一般的な事務費、国債費、他会計への繰入れ、予備費は入っていない。
 * 積立金はレビューの決まりに記載が無いが、本家の丸には無いので外す。減価償却費などは国の会計に無い、企業会計だけの項目。
 * 予算書の名前で決め、事業かどうか紛らわしいもの（負担金、還付金、施設の管理費など）は残す。サンキー図には全部入っている。
 */
import type { CityMapProgram } from '@/types/city-pages';

const RULES: readonly (readonly [string, RegExp])[] = [
  ['職員などの給与', /^(報酬給与費|会計年度任用職員給与費)$/],
  ['一般的な事務費', /^(行政管理費|総務事務費|管理事務費|事務費|運営事務費|業務運営事務費|調整管理費|総係費?)$/],
  ['基金への積立金', /積立金$|^基金造成費$/],
  ['借金の返済と利子', /^(市債償還元金|市債償還利子|一時借入金利子|資金借入償還事務等経費|市債借入償還事務取扱手数料|企業債償還金|支払利息(及び)?企業債取扱諸費)$/],
  ['減価償却費や消費税など、会計上の項目', /^(減価償却費?|資産減耗費?|消費税及び?地方消費税?|投資有価証券購入費|雑支出)$/],
  ['ほかの会計への繰出金', /繰出金$/],
  ['予備費', /^予備費$/],
];
/** 特別会計・企業会計の事業名の後ろに付けた「（会計の名前）」を外す */
const plainName = (p: CityMapProgram) => p.city.account === '一般会計' ? p.name : p.name.replace(/（[^（）]*(（[^（）]*）)?[^（）]*）$/, '');
/** 丸にしない理由。丸にするものは null */
export const outOfScope = (p: CityMapProgram): string | null => RULES.find(([, re]) => re.test(plainName(p)))?.[0] ?? null;
/** 外した種類と件数（多い順）。画面の説明に出す */
export function excludedCounts(items: readonly CityMapProgram[]): { reason: string; count: number }[] {
  return RULES.map(([reason]) => ({ reason, count: items.filter(p => outOfScope(p) === reason).length })).sort((a, b) => b.count - a.count);
}
