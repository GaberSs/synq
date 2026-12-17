import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Collaboration from '@tiptap/extension-collaboration';
import CollaborationCursor from '@tiptap/extension-collaboration-cursor';
import Placeholder from '@tiptap/extension-placeholder';
import { useEffect } from 'react';
import type { Peer } from '@/lib/collab';
import type { CollabUser } from '@/lib/users';
import { Toolbar } from '@/components/Toolbar';

interface EditorPaneProps {
  peer: Peer;
  user: CollabUser;
  /** Seed content — pass only to ONE pane so the shared doc isn't double-seeded. */
  seed?: string;
  editable?: boolean;
}

export function EditorPane({ peer, user, seed, editable = true }: EditorPaneProps) {
  const editor = useEditor({
    editable,
    extensions: [
      StarterKit.configure({ history: false }), // Yjs owns undo/redo history
      Collaboration.configure({ document: peer.doc, field: 'default' }),
      CollaborationCursor.configure({ provider: peer.provider, user }),
      Placeholder.configure({ placeholder: 'Comece a escrever… abra o outro painel e edite junto.' }),
    ],
    editorProps: {
      attributes: { class: 'prose-doc focus:outline-none' },
    },
    onCreate({ editor }) {
      if (seed && editor.isEmpty) editor.commands.setContent(seed);
    },
  });

  // keep the cursor label in sync if the user changes
  useEffect(() => {
    editor?.chain().updateUser(user).run();
  }, [editor, user]);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Toolbar editor={editor} />
      <div className="min-h-0 flex-1 overflow-y-auto">
        <EditorContent editor={editor} className="mx-auto max-w-2xl px-6 py-8" />
      </div>
    </div>
  );
}
