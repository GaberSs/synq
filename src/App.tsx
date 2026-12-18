import { useMemo, useRef, useState } from 'react';
import type { Editor } from '@tiptap/react';
import { Download, History, Moon, Plug, Save, Sun, Unplug, Users, Zap } from 'lucide-react';
import { createCollab } from '@/lib/collab';
import { USERS } from '@/lib/users';
import { saveVersion } from '@/lib/versions';
import { toMarkdown } from '@/lib/markdown';
import { useVersions } from '@/hooks/useVersions';
import { HistoryPanel } from '@/components/HistoryPanel';
import { VersionPreview } from '@/components/VersionPreview';
import { ExportModal } from '@/components/ExportModal';
import {
  addReply,
  addThread,
  deleteThread,
  resolveThread,
  setBody,
  type CommentThread,
} from '@/lib/comments';
import { EditorPane } from '@/components/Editor';
import { PresenceBar } from '@/components/PresenceBar';
import { CommentsPanel } from '@/components/CommentsPanel';
import { useComments } from '@/hooks/useComments';
import { useTheme } from '@/hooks/useTheme';

const SEED = `
<h1>Bem-vindo ao Synq</h1>
<p>Este é um editor <strong>colaborativo em tempo real</strong>. Os dois painéis são clientes independentes que compartilham o mesmo documento via <em>CRDT</em> (Yjs).</p>
<p>Experimente:</p>
<ul>
  <li>Digite em um painel e veja aparecer no outro, com o cursor colorido de quem está editando.</li>
  <li>Selecione um trecho e clique em <strong>Comentar</strong> — o comentário sincroniza nos dois lados.</li>
  <li>Clique em <strong>Desconectar</strong>, edite os dois lados e reconecte — o Yjs mescla tudo sem conflito.</li>
</ul>
<blockquote>Mesma tecnologia de produção; aqui o transporte é em memória em vez de WebSocket.</blockquote>
`;

export default function App() {
  const collab = useMemo(() => createCollab(), []);
  const { theme, toggle } = useTheme();
  const [connected, setConnected] = useState(true);
  const [justMerged, setJustMerged] = useState(false);
  const [composingId, setComposingId] = useState<string | null>(null);

  const canonical = collab.a.doc; // comments are read from one synced doc
  const threads = useComments(canonical);
  const versions = useVersions(canonical);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [exportMd, setExportMd] = useState<string | null>(null);
  const editors = useRef<Partial<Record<'a' | 'b', Editor>>>({});

  const restore = (html: string) => {
    (editors.current.a ?? editors.current.b)?.commands.setContent(html);
    setHistoryOpen(false);
  };

  const exportMarkdown = () => {
    const ed = editors.current.a ?? editors.current.b;
    if (ed) setExportMd(toMarkdown(ed.getJSON()));
  };

  const removeMark = (id: string) => {
    (editors.current.a ?? editors.current.b)?.chain().unsetComment(id).run();
  };

  const toggleConnection = () => {
    const next = !connected;
    collab.setConnected(next);
    setConnected(next);
    if (next) {
      setJustMerged(true);
      window.setTimeout(() => setJustMerged(false), 1800);
    }
  };

  const handleAddComment = (key: 'a' | 'b') => (thread: CommentThread) => {
    addThread(collab[key].doc, thread);
    setComposingId(thread.id);
  };

  const submitBody = (id: string, body: string) => {
    setBody(canonical, id, body);
    setComposingId(null);
  };
  const cancelDraft = (id: string) => {
    deleteThread(canonical, id);
    removeMark(id);
    setComposingId(null);
  };
  const resolve = (id: string) => {
    resolveThread(canonical, id);
    removeMark(id);
  };
  const remove = (id: string) => {
    deleteThread(canonical, id);
    removeMark(id);
  };

  return (
    <div className="flex h-screen flex-col bg-background text-foreground">
      <header className="flex shrink-0 items-center justify-between gap-4 border-b border-border px-5 py-3">
        <div className="flex items-center gap-2.5">
          <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
            <Zap className="size-4" />
          </span>
          <div className="leading-tight">
            <h1 className="text-sm font-semibold">Synq</h1>
            <p className="text-xs text-muted-foreground">Editor colaborativo em tempo real</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={exportMarkdown}
            className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <Download className="size-3.5" />
            Exportar .md
          </button>
          <button
            type="button"
            onClick={() => saveVersion(canonical, USERS.a)}
            className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <Save className="size-3.5" />
            Salvar versão
          </button>
          <button
            type="button"
            onClick={() => setHistoryOpen(true)}
            className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <History className="size-3.5" />
            Histórico
            {versions.length > 0 && (
              <span className="rounded-full bg-primary/15 px-1.5 text-[10px] font-semibold text-primary">{versions.length}</span>
            )}
          </button>
          <span className="mx-0.5 h-5 w-px bg-border" />
          <button
            type="button"
            onClick={toggleConnection}
            className={
              'flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ' +
              (connected
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                : 'border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400')
            }
          >
            {connected ? <Plug className="size-3.5" /> : <Unplug className="size-3.5" />}
            {connected ? 'Conectado' : 'Offline'}
          </button>
          <button
            type="button"
            onClick={toggle}
            aria-label="Alternar tema"
            className="grid size-8 place-items-center rounded-lg border border-border text-muted-foreground transition-colors hover:text-foreground"
          >
            {theme === 'dark' ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </button>
        </div>
      </header>

      <div className="flex shrink-0 items-center gap-2 border-b border-border bg-muted/40 px-5 py-2 text-xs text-muted-foreground">
        <Users className="size-3.5" />
        <span>
          Dois clientes editando o mesmo documento.{' '}
          {connected ? 'Mudanças e comentários sincronizam na hora.' : 'Sincronização pausada — edite os dois lados e reconecte.'}
        </span>
        {justMerged && (
          <span className="ml-auto animate-pulse rounded-full bg-emerald-500/15 px-2 py-0.5 font-medium text-emerald-600 dark:text-emerald-400">
            Documentos mesclados ✓
          </span>
        )}
      </div>

      <div className="relative flex min-h-0 flex-1">
        {exportMd !== null && <ExportModal markdown={exportMd} onClose={() => setExportMd(null)} />}
        {historyOpen && (
          <HistoryPanel
            liveDoc={canonical}
            versions={versions}
            currentText={(editors.current.a ?? editors.current.b)?.getText() ?? ''}
            onClose={() => setHistoryOpen(false)}
            onRestore={restore}
            renderPreview={(version, onEditorReady) => (
              <VersionPreview liveDoc={canonical} version={version} onEditorReady={onEditorReady} />
            )}
          />
        )}
        <main className="grid min-h-0 flex-1 grid-cols-1 md:grid-cols-2">
          {(['a', 'b'] as const).map((key, i) => (
            <section
              key={key}
              className={'flex min-h-0 flex-col ' + (i === 0 ? 'border-b border-border md:border-b-0 md:border-r' : '')}
            >
              <div className="flex shrink-0 items-center justify-between gap-3 px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="size-2.5 rounded-full" style={{ background: USERS[key].color }} />
                  <span className="text-sm font-medium">{USERS[key].name}</span>
                  <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">cliente {key.toUpperCase()}</span>
                </div>
                <PresenceBar awareness={collab[key].awareness} />
              </div>
              <EditorPane
                peer={collab[key]}
                user={USERS[key]}
                seed={key === 'a' ? SEED : undefined}
                onReady={(ed) => (editors.current[key] = ed)}
                onAddComment={handleAddComment(key)}
              />
            </section>
          ))}
        </main>

        <CommentsPanel
          threads={threads}
          composingId={composingId}
          onSubmitBody={submitBody}
          onReply={(id, body) => addReply(canonical, id, { author: USERS.a, body, at: Date.now() })}
          onResolve={resolve}
          onDelete={remove}
          onCancelDraft={cancelDraft}
        />
      </div>
    </div>
  );
}
