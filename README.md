<div align="center">

# Synq

**A real-time collaborative document editor — CRDT sync and live cursors, in React + TypeScript.**

Two independent clients edit the same rich-text document side by side: type in one and it appears in the other instantly, with the other user's colored cursor. Go offline, let both sides diverge, reconnect — the edits merge with no conflicts.

[**▶ Live demo**](https://claude.ai/artifact/SiYhB1ktGuWAwAtcgKD6gR)

![React](https://img.shields.io/badge/React-19-087ea4)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6)
![Vite](https://img.shields.io/badge/Vite-8-646cff)
![Yjs](https://img.shields.io/badge/Yjs-CRDT-6366f1)
![TipTap](https://img.shields.io/badge/TipTap-ProseMirror-000000)

</div>

---

## What it demonstrates

- **Conflict-free real-time sync (CRDT)** — built on [Yjs](https://github.com/yjs/yjs). Concurrent edits from multiple clients merge deterministically, with no "last write wins" data loss.
- **Live cursors & presence** — every client broadcasts its cursor, selection and identity through Yjs *awareness*; you see who is in the document and exactly where they are typing, with colored carets and name flags.
- **Offline-first merge** — disconnect a client, keep editing on both sides, reconnect: queued updates flush and Yjs reconciles the two histories automatically. This is the hard problem collaborative editors exist to solve, shown in one click.
- **Version history (time travel)** — snapshot the document at any point using Yjs snapshots (docs run with GC off so deleted content is retained); browse past versions, preview any one read-only, **diff it against the current document** (word-level, added/removed highlighting), and restore it — the revert syncs to every client through the CRDT.
- **Markdown export** — serialize the document to Markdown (headings, emphasis, lists, blockquotes, code) to copy or download.
- **Threaded comments on selections** — highlight any span and attach a comment; the anchor is a mark in the shared document, so the highlight, the thread, replies and resolving all sync across clients in real time and move with the text as it is edited.
- **Rich text** — headings, bold/italic/strike, inline code, lists and blockquotes via [TipTap](https://tiptap.dev/) (ProseMirror), with undo/redo backed by the shared CRDT.

## How the demo works (and how it maps to production)

The demo is **self-contained**: it runs two editor clients in one page and relays Yjs update messages between them **in memory**. That transport is the only thing that changes in production — swap the relay for a provider and the exact same editor code becomes a networked app:

```ts
// demo (this repo): in-memory relay between two Y.Docs
docA.on('update', (u, origin) => origin !== 'relay' && Y.applyUpdate(docB, u, 'relay'));

// production: one line per client, same Y.Doc
new WebsocketProvider('wss://your-server', 'room-id', doc); // sync + awareness over the network
```

The CRDT, the cursors, the merge logic — all real. Only the wire is simulated, so the demo needs no backend.

## Stack

React 19 · TypeScript · Vite · Tailwind CSS v4 · Yjs (CRDT) · y-protocols (awareness) · TipTap / ProseMirror · lucide-react

## Getting started

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## Project structure

```
src/
  lib/
    collab.ts        two Y.Docs + awareness, with a pluggable in-memory relay (the "backend")
    users.ts         collaborator identities (name + color)
  hooks/useTheme.ts  light/dark persistence
    comments.ts      shared comment threads (Y.Array), synced with the doc
    versions.ts      Yjs snapshots: save, list and rebuild past document states
  extensions/
    comment.ts       ProseMirror mark that anchors a thread to a text span
  components/
    Editor.tsx       one collaborative TipTap pane bound to a client's doc + awareness
    Toolbar.tsx      formatting controls + comment action
    PresenceBar.tsx  live avatars read from awareness state
    CommentsPanel.tsx  threads, replies and resolve, synced across clients
    HistoryPanel.tsx   version list + read-only preview + restore
    VersionPreview.tsx read-only editor bound to a snapshot document
  App.tsx            two panes, comments rail, history, connection + theme toggles
```

## License

MIT
