import { VENDOR_NOTES } from '@/app/lib/city-vendors';

/** 姫路市版: 市の表記だけでは誰か分からない落札者への注（2026-12-28 追加）。名前と集計は市の表記のまま変えない */
export function VendorNote({ name }: { name: string }) {
  const note = VENDOR_NOTES[name];
  return note ? <p role="note" className="rounded-lg bg-mirai-surface px-2 py-1.5 text-xs leading-relaxed text-mirai-text-secondary">
    <span className="font-bold">注：</span>{note.text}<a href={note.url} target="_blank" rel="noopener noreferrer" className="ml-1 text-primary-accent underline underline-offset-2">{note.source} ↗</a></p> : null;
}
