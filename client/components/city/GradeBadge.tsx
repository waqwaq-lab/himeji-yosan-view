import type { Grade } from '@/types/city-pages';
import { GRADE_COLORS, GRADE_LABELS } from '@/app/lib/city-policies';

/** 市が付けた S〜D の評価（姫路市版で追加）。compact は、見出しのある表の中で名前を省く */
export function GradeBadge({ grade, label, compact = false }: { grade: Grade; label: string; compact?: boolean }) {
  return <span className="inline-flex items-center gap-1.5 text-xs text-mirai-text-secondary" title={`${label}：${grade}（${GRADE_LABELS[grade]}）`}>
    {!compact && label}<b className="inline-flex size-6 items-center justify-center rounded-md text-sm text-white" style={{ backgroundColor: GRADE_COLORS[grade] }}>{grade}</b>
  </span>;
}
