import * as Y from 'yjs';
import type { CollabUser } from '@/lib/users';

export interface Version {
  id: string;
  label: string;
  author: CollabUser;
  at: number;
  /** Encoded Yjs snapshot of the document at save time. */
  snapshot: Uint8Array;
}

/** Shared version history lives in a top-level Y.Array, synced like the doc. */
export function versionsArray(doc: Y.Doc): Y.Array<Version> {
  return doc.getArray<Version>('versions');
}

export function listVersions(doc: Y.Doc): Version[] {
  return versionsArray(doc)
    .toArray()
    .slice()
    .sort((a, b) => b.at - a.at); // newest first
}

export function saveVersion(doc: Y.Doc, author: CollabUser, label?: string) {
  const snapshot = Y.encodeSnapshot(Y.snapshot(doc));
  const at = Date.now();
  versionsArray(doc).push([
    {
      id: 'v_' + Math.random().toString(36).slice(2, 10),
      label: label || new Date(at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      author,
      at,
      snapshot,
    },
  ]);
}

/** Rebuild a read-only Y.Doc holding the document content at a snapshot. */
export function docFromVersion(liveDoc: Y.Doc, version: Version): Y.Doc {
  return Y.createDocFromSnapshot(liveDoc, Y.decodeSnapshot(version.snapshot));
}
