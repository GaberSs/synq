import { EditorContent, useEditor, type Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Collaboration from '@tiptap/extension-collaboration';
import CollaborationCursor from '@tiptap/extension-collaboration-cursor';
import Placeholder from '@tiptap/extension-placeholder';
import { useEffect } from 'react';
import type { Peer } from '@/lib/collab';
import type { CollabUser } from '@/lib/users';
import { Comment } from '@/extensions/comment';
import { newId, type CommentThread } from '@/lib/comments';
import { Toolbar } from '@/components/Toolbar';

interface EditorPaneProps {
  peer: Peer;
  user: CollabUser;
  seed?: string;
  editable?: boolean;
  onReady?: (editor: Editor) => void;
  onAddComment?: (thread: CommentThread) => void;
}

export function EditorPane({ peer, user, seed, editable = true, onReady, onAddComment }: EditorPaneProps) {
  const editor = useEditor({
    editable,
    extensions: [
      StarterKit.configure({ history: false }),
      Collaboration.configure({ document: peer.doc, field: 'default' }),
      CollaborationCursor.configure({ provider: peer.provider, user }),
      Comment,
      Placeholder.configure({ placeholder: 'Comece a escrever… abra o outro painel e edite junto.' }),
    ],
    editorProps: { attributes: { class: 'prose-doc focus:outline-none' } },
    onCreate({ editor }) {
      if (seed && editor.isEmpty) editor.commands.setContent(seed);
      onReady?.(editor);
    },
  });

  useEffect(() => {
    editor?.chain().updateUser(user).run();
  }, [editor, user]);

  const addComment = () => {
    if (!editor) return;
    const { from, to } = editor.state.selection;
    if (from === to) return; // nothing selected
    const quote = editor.state.doc.textBetween(from, to, ' ').trim();
    if (!quote) return;
    const id = newId();
    editor.chain().focus().setComment(id).run();
    onAddComment?.({ id, author: user, quote, body: '', replies: [], resolved: false, at: Date.now() });
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Toolbar editor={editor} onComment={onAddComment ? addComment : undefined} />
      <div className="min-h-0 flex-1 overflow-y-auto">
        <EditorContent editor={editor} className="mx-auto max-w-2xl px-6 py-8" />
      </div>
    </div>
  );
}
