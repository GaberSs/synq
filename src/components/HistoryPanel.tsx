import type { Editor } from '@tiptap/react';
import { GitCompare, History, RotateCcw, X } from 'lucide-react';
import { useRef, useState } from 'react';
import type * as Y from 'yjs';
import type { Version } from '@/lib/versions';
import { initials } from '@/lib/users';
import { diffWords } from '@/lib/diff';

interface HistoryPanelProps {
  liveDoc: Y.Doc;
  versions: Version[];
  currentText: string;
  onClose: () => void;
  onRestore: (html: string) => void;
  renderPreview: (version: Version, onEditorReady: (e: Editor) => void) => React.ReactNode;
}

export function HistoryPanel({ versions, currentText, onClose, onRestore, renderPreview }: HistoryPanelProps) {
  const [selected, setSelected] = useState<Version | null>(versions[0] ?? null);
  const [showDiff, setShowDiff] = useState(false);
  const [versionText, setVersionText] = useState('');
  const previewEditor = useRef<Editor | null>(null);

  const diff = diffWords(versionText, currentText);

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
              onClick={() => {
                setSelected(v);
                setShowDiff(false);
              }}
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
                onClick={() => setShowDiff((d) => !d)}
                className={
                  'flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ' +
                  (showDiff ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:text-foreground')
                }
              >
                <GitCompare className="size-3.5" />
                Comparar com atual
              </button>
            )}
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
            <div className={showDiff ? 'hidden' : ''}>
              {selected &&
                renderPreview(selected, (e) => {
                  previewEditor.current = e;
                  setVersionText(e.getText());
                })}
            </div>
            {showDiff && (
              <div className="px-5 py-4">
                <div className="mb-3 flex gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <span className="inline-block size-2.5 rounded-sm bg-emerald-500/40" /> adicionado
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="inline-block size-2.5 rounded-sm bg-red-500/40" /> removido
                  </span>
                </div>
                <p className="prose-doc whitespace-pre-wrap leading-relaxed">
                  {diff.map((op, i) =>
                    op.type === 'same' ? (
                      <span key={i}>{op.text}</span>
                    ) : op.type === 'add' ? (
                      <span key={i} className="rounded bg-emerald-500/20 text-emerald-700 dark:text-emerald-300">
                        {op.text}
                      </span>
                    ) : (
                      <span key={i} className="rounded bg-red-500/20 text-red-700 line-through dark:text-red-300">
                        {op.text}
                      </span>
                    ),
                  )}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
