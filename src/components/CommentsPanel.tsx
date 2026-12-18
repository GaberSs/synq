import { Check, MessageSquare, Send, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { CommentThread } from '@/lib/comments';
import type { CollabUser } from '@/lib/users';
import { initials } from '@/lib/users';

interface CommentsPanelProps {
  threads: CommentThread[];
  composingId: string | null;
  onSubmitBody: (id: string, body: string) => void;
  onReply: (id: string, body: string) => void;
  onResolve: (id: string) => void;
  onDelete: (id: string) => void;
  onCancelDraft: (id: string) => void;
}

function Avatar({ user, size = 24 }: { user: CollabUser; size?: number }) {
  return (
    <span
      className="grid shrink-0 place-items-center rounded-full font-semibold text-white"
      style={{ background: user.color, width: size, height: size, fontSize: size * 0.42 }}
    >
      {initials(user.name)}
    </span>
  );
}

function ThreadCard({
  thread,
  composing,
  onSubmitBody,
  onReply,
  onResolve,
  onDelete,
  onCancelDraft,
}: {
  thread: CommentThread;
  composing: boolean;
} & Omit<CommentsPanelProps, 'threads' | 'composingId'>) {
  const [draft, setDraft] = useState('');
  const [reply, setReply] = useState('');
  const draftRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (composing) draftRef.current?.focus();
  }, [composing]);

  const isDraft = composing && !thread.body;

  return (
    <div className="rounded-lg border border-border bg-background p-3 shadow-sm">
      <div className="mb-2 border-l-2 border-primary/60 pl-2 text-xs italic text-muted-foreground line-clamp-2">
        “{thread.quote}”
      </div>

      {isDraft ? (
        <div className="flex flex-col gap-2">
          <textarea
            ref={draftRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Escreva um comentário…"
            rows={2}
            className="w-full resize-none rounded-md border border-border bg-muted/40 px-2 py-1.5 text-sm outline-none focus:border-primary"
          />
          <div className="flex justify-end gap-2">
            <button onClick={() => onCancelDraft(thread.id)} className="rounded-md px-2 py-1 text-xs text-muted-foreground hover:bg-accent">
              Cancelar
            </button>
            <button
              onClick={() => draft.trim() && onSubmitBody(thread.id, draft.trim())}
              disabled={!draft.trim()}
              className="rounded-md bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground disabled:opacity-40"
            >
              Comentar
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="flex items-start gap-2">
            <Avatar user={thread.author} />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold">{thread.author.name}</p>
              <p className="text-sm leading-snug">{thread.body}</p>
            </div>
          </div>

          {thread.replies.map((r, i) => (
            <div key={i} className="mt-2 flex items-start gap-2 pl-3">
              <Avatar user={r.author} size={20} />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold">{r.author.name}</p>
                <p className="text-sm leading-snug">{r.body}</p>
              </div>
            </div>
          ))}

          <div className="mt-2 flex items-center gap-1.5">
            <input
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && reply.trim()) {
                  onReply(thread.id, reply.trim());
                  setReply('');
                }
              }}
              placeholder="Responder…"
              className="min-w-0 flex-1 rounded-md border border-border bg-muted/40 px-2 py-1 text-sm outline-none focus:border-primary"
            />
            <button
              onClick={() => {
                if (reply.trim()) {
                  onReply(thread.id, reply.trim());
                  setReply('');
                }
              }}
              aria-label="Enviar resposta"
              className="grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              <Send className="size-3.5" />
            </button>
            <button
              onClick={() => onResolve(thread.id)}
              title="Resolver"
              aria-label="Resolver comentário"
              className="grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-emerald-500/15 hover:text-emerald-600"
            >
              <Check className="size-4" />
            </button>
            <button
              onClick={() => onDelete(thread.id)}
              title="Excluir"
              aria-label="Excluir comentário"
              className="grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-red-500/15 hover:text-red-600"
            >
              <Trash2 className="size-3.5" />
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export function CommentsPanel(props: CommentsPanelProps) {
  const { threads, composingId } = props;
  return (
    <aside className="flex w-72 shrink-0 flex-col border-l border-border bg-muted/20">
      <div className="flex items-center gap-2 border-b border-border px-4 py-3 text-sm font-semibold">
        <MessageSquare className="size-4 text-muted-foreground" />
        Comentários
        <span className="ml-auto rounded-full bg-muted px-2 py-0.5 text-xs font-normal text-muted-foreground">{threads.length}</span>
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-3">
        {threads.length === 0 && (
          <p className="mt-6 px-2 text-center text-sm text-muted-foreground">
            Selecione um trecho e clique em <strong>Comentar</strong> para iniciar uma discussão.
          </p>
        )}
        {threads.map((t) => (
          <ThreadCard key={t.id} thread={t} composing={composingId === t.id} {...props} />
        ))}
      </div>
    </aside>
  );
}
