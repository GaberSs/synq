import { useEffect, useState } from 'react';
import type * as Y from 'yjs';
import { commentsArray, listThreads, type CommentThread } from '@/lib/comments';

/** Live list of open comment threads from the shared doc. */
export function useComments(doc: Y.Doc): CommentThread[] {
  const [threads, setThreads] = useState<CommentThread[]>(() => listThreads(doc));
  useEffect(() => {
    const arr = commentsArray(doc);
    const update = () => setThreads(listThreads(doc));
    update();
    arr.observe(update);
    return () => arr.unobserve(update);
  }, [doc]);
  return threads;
}
