import * as Y from 'yjs';
import type { CollabUser } from '@/lib/users';

export interface Reply {
  author: CollabUser;
  body: string;
  at: number;
}

export interface CommentThread {
  id: string;
  author: CollabUser;
  quote: string;
  body: string;
  replies: Reply[];
  resolved: boolean;
  at: number;
}

/** Shared comment threads live in a top-level Y.Array, synced like the document. */
export function commentsArray(doc: Y.Doc): Y.Array<CommentThread> {
  return doc.getArray<CommentThread>('comments');
}

export function listThreads(doc: Y.Doc): CommentThread[] {
  return commentsArray(doc)
    .toArray()
    .filter((t) => !t.resolved)
    .sort((a, b) => a.at - b.at);
}

export function addThread(doc: Y.Doc, thread: CommentThread) {
  commentsArray(doc).push([thread]);
}

function mutate(doc: Y.Doc, id: string, fn: (t: CommentThread) => CommentThread | null) {
  const arr = commentsArray(doc);
  for (let i = 0; i < arr.length; i++) {
    const t = arr.get(i);
    if (t.id === id) {
      const next = fn(t);
      doc.transact(() => {
        arr.delete(i, 1);
        if (next) arr.insert(i, [next]);
      });
      return;
    }
  }
}

export function setBody(doc: Y.Doc, id: string, body: string) {
  mutate(doc, id, (t) => ({ ...t, body }));
}

export function addReply(doc: Y.Doc, id: string, reply: Reply) {
  mutate(doc, id, (t) => ({ ...t, replies: [...t.replies, reply] }));
}

export function resolveThread(doc: Y.Doc, id: string) {
  mutate(doc, id, (t) => ({ ...t, resolved: true }));
}

export function deleteThread(doc: Y.Doc, id: string) {
  mutate(doc, id, () => null);
}

export const newId = () => 'c_' + Math.random().toString(36).slice(2, 10);
