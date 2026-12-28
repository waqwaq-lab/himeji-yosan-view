/** 姫路市版: 外郭団体（2026-12-28 作り直し） */
import type { AffiliateYear } from '@/types/city-pages';

export const AFFILIATES_PATH = '/data/himeji-affiliates.json';
/** 公表されている決算の年度 */
export const AFFILIATE_YEARS = [2023, 2024, 2025] as const;
/** 市からの委託料と補助金の合計。空欄（記載なし）は足さない */
export const paymentTotal = (y: AffiliateYear): number => (y.consign ?? 0) + (y.grant ?? 0);
