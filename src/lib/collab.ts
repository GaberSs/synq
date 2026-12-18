import * as Y from 'yjs';
import { Awareness, applyAwarenessUpdate, encodeAwarenessUpdate } from 'y-protocols/awareness';

/**
 * In-memory simulation of a real-time collaboration backend.
 *
 * Two independent Y.Docs (one per "client") are kept in sync by relaying
 * Yjs update messages between them — exactly what a y-websocket / y-webrtc
 * provider does over the network, only here the transport is a function call.
 * This makes the demo self-contained while using the real CRDT machinery:
 * toggle the connection off, let both sides diverge, toggle it back on and
 * Yjs merges the histories automatically with no conflicts.
 *
 * Swapping this for a production backend is a one-line change per client:
 *   new WebsocketProvider(url, room, doc)  // provides doc sync + awareness
 */

export interface Peer {
  doc: Y.Doc;
  awareness: Awareness;
  /** Minimal provider shape TipTap's CollaborationCursor needs. */
  provider: { awareness: Awareness };
}

export interface Collab {
  a: Peer;
  b: Peer;
  setConnected: (value: boolean) => void;
  isConnected: () => boolean;
  onConnectionChange: (cb: (connected: boolean) => void) => () => void;
}

export function createCollab(): Collab {
  // gc:false keeps deleted content so document snapshots can be restored
  const docA = new Y.Doc({ gc: false });
  const docB = new Y.Doc({ gc: false });
  const awA = new Awareness(docA);
  const awB = new Awareness(docB);

  let connected = true;
  const listeners = new Set<(connected: boolean) => void>();
  const pending: { apply: () => void }[] = [];

  // --- document update relay ---
  const relayDoc = (to: Y.Doc) => (update: Uint8Array, origin: unknown) => {
    if (origin === 'relay') return; // avoid echo loops
    const apply = () => Y.applyUpdate(to, update, 'relay');
    if (connected) apply();
    else pending.push({ apply });
  };
  docA.on('update', relayDoc(docB));
  docB.on('update', relayDoc(docA));

  // --- awareness (cursor / presence) relay ---
  const relayAwareness =
    (from: Awareness, to: Awareness) =>
    (changes: { added: number[]; updated: number[]; removed: number[] }, origin: unknown) => {
      if (origin === 'relay') return;
      if (!connected) return;
      const changed = [...changes.added, ...changes.updated, ...changes.removed];
      applyAwarenessUpdate(to, encodeAwarenessUpdate(from, changed), 'relay');
    };
  awA.on('update', relayAwareness(awA, awB));
  awB.on('update', relayAwareness(awB, awA));

  function setConnected(value: boolean) {
    if (value === connected) return;
    connected = value;
    if (value) {
      // flush queued document updates, then re-sync presence both ways
      pending.splice(0).forEach((p) => p.apply());
      applyAwarenessUpdate(awB, encodeAwarenessUpdate(awA, [...awA.getStates().keys()]), 'relay');
      applyAwarenessUpdate(awA, encodeAwarenessUpdate(awB, [...awB.getStates().keys()]), 'relay');
    }
    listeners.forEach((cb) => cb(connected));
  }

  return {
    a: { doc: docA, awareness: awA, provider: { awareness: awA } },
    b: { doc: docB, awareness: awB, provider: { awareness: awB } },
    setConnected,
    isConnected: () => connected,
    onConnectionChange: (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
  };
}
