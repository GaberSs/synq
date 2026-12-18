import type { Editor } from '@tiptap/react';
import { History, RotateCcw, X } from 'lucide-react';
import { useRef, useState } from 'react';
import type * as Y from 'yjs';
import type { Version } from '@/lib/versions';
import { initials } from '@/lib/users';

interface HistoryPanelProps {
  liveDoc: Y.Doc;
  versions: Version[];
  onClose: () => void;
  onRestore: (html: string) => void;
  renderPreview: (version: Version, onEditorReady: (e: Editor) => void) => React.ReactNode;
}

export function HistoryPanel({ versions, onClose, onRestore, renderPreview }: HistoryPanelProps) {
  const [selected, setSelected] = useState<Version | null>(versions[0] ?? null);
  const previewEditor = useRef<Editor | null>(null);

  return (
    <div className="absolute inset-0 z-20 flex bg-background">
      {/* version list */}
      <div className="flex w-64 shrink-0 flex-col border-r border-border">
        <div className="flex items-center gap-2 border-b border-border px-4 py-3 text-sm font-semibold">
          <History className="size-4 text-muted-foreground" />
          Histórico de versões
        </div>
        <div className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto p-2">
          {versions.length === 0 && (
            <p className="mt-6 px-2 text-center text-sm text-muted-foreground">
              Nenhuma versão salva ainda. Use <strong>Salvar versão</strong> para criar um ponto de restauração.
            </p>
          )}
          {versions.map((v) => (
            <button
              key={v.id}
              onClick={() => setSelected(v)}
              className={
                'flex items-center gap-2 rounded-lg px-2.5 py-2 text-left transition-colors ' +
                (selected?.id === v.id ? 'bg-accent text-accent-foreground' : 'hover:bg-accent/60')
              }
            >
              <span className="grid size-6 shrink-0 place-items-center rounded-full text-[10px] font-semibold text-white" style={{ background: v.author.color }}>
                {initials(v.author.name)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{v.label}</span>
                <span className="block truncate text-xs text-muted-foreground">{v.author.name}</span>
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* preview */}
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-2.5">
          <span className="text-sm text-muted-foreground">
            {selected ? `Pré-visualização — ${selected.label}` : 'Selecione uma versão'}
          </span>
          <div className="flex items-center gap-2">
            {selected && (
              <button
                onClick={() => previewEditor.current && onRestore(previewEditor.current.getHTML())}
                className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground"
              >
                <RotateCcw className="size-3.5" />
                Restaurar esta versão
              </button>
            )}
            <button
              onClick={onClose}
              aria-label="Fechar histórico"
              className="grid size-8 place-items-center rounded-lg border border-border text-muted-foreground hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto max-w-2xl">
            {selected && renderPreview(selected, (e) => (previewEditor.current = e))}
          </div>
        </div>
      </div>
    </div>
  );
}
