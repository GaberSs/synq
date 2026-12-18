import { Check, Copy, Download, X } from 'lucide-react';
import { useState } from 'react';
import { downloadMarkdown } from '@/lib/markdown';

export function ExportModal({ markdown, onClose }: { markdown: string; onClose: () => void }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard may be blocked in a sandbox — the textarea is selectable as a fallback */
    }
  };

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center bg-background/70 p-6 backdrop-blur-sm" onClick={onClose}>
      <div
        className="flex max-h-full w-full max-w-xl flex-col overflow-hidden rounded-xl border border-border bg-background shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <h2 className="text-sm font-semibold">Exportar como Markdown</h2>
          <button onClick={onClose} aria-label="Fechar" className="grid size-7 place-items-center rounded-md text-muted-foreground hover:text-foreground">
            <X className="size-4" />
          </button>
        </div>
        <textarea
          readOnly
          value={markdown}
          onFocus={(e) => e.currentTarget.select()}
          className="min-h-64 flex-1 resize-none bg-muted/40 px-4 py-3 font-mono text-xs leading-relaxed outline-none"
        />
        <div className="flex items-center justify-end gap-2 border-t border-border px-4 py-3">
          <button
            onClick={copy}
            className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            {copied ? <Check className="size-3.5 text-emerald-500" /> : <Copy className="size-3.5" />}
            {copied ? 'Copiado' : 'Copiar'}
          </button>
          <button
            onClick={() => downloadMarkdown(markdown)}
            className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground"
          >
            <Download className="size-3.5" />
            Baixar .md
          </button>
        </div>
      </div>
    </div>
  );
}
