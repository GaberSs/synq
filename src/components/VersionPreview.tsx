import { EditorContent, useEditor, type Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Collaboration from '@tiptap/extension-collaboration';
import { useEffect, useMemo } from 'react';
import type * as Y from 'yjs';
import { Comment } from '@/extensions/comment';
import { docFromVersion, type Version } from '@/lib/versions';

interface VersionPreviewProps {
  liveDoc: Y.Doc;
  version: Version;
  onEditorReady?: (editor: Editor) => void;
}

/** Read-only rendering of the document as it was at a saved version. */
export function VersionPreview({ liveDoc, version, onEditorReady }: VersionPreviewProps) {
  const snapshotDoc = useMemo(() => docFromVersion(liveDoc, version), [liveDoc, version]);

  const editor = useEditor(
    {
      editable: false,
      extensions: [
        StarterKit.configure({ history: false }),
        Collaboration.configure({ document: snapshotDoc, field: 'default' }),
        Comment,
      ],
      editorProps: { attributes: { class: 'prose-doc' } },
      onCreate: ({ editor }) => onEditorReady?.(editor),
    },
    [snapshotDoc],
  );

  useEffect(() => () => snapshotDoc.destroy(), [snapshotDoc]);

  return <EditorContent editor={editor} className="px-5 py-4" />;
}
