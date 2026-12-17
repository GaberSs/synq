import type { Editor } from '@tiptap/react';
import {
  Bold,
  Code,
  Heading1,
  Heading2,
  Italic,
  List,
  ListOrdered,
  Quote,
  Redo2,
  Strikethrough,
  Undo2,
} from 'lucide-react';
import type { ComponentType } from 'react';

interface ToolbarProps {
  editor: Editor | null;
}

interface Btn {
  icon: ComponentType<{ className?: string }>;
  label: string;
  isActive?: () => boolean;
  run: () => void;
  disabled?: () => boolean;
}

export function Toolbar({ editor }: ToolbarProps) {
  if (!editor) return <div className="h-11 shrink-0 border-b border-border" />;

  const groups: Btn[][] = [
    [
      { icon: Undo2, label: 'Desfazer', run: () => editor.chain().focus().undo().run(), disabled: () => !editor.can().undo() },
      { icon: Redo2, label: 'Refazer', run: () => editor.chain().focus().redo().run(), disabled: () => !editor.can().redo() },
    ],
    [
      { icon: Bold, label: 'Negrito', isActive: () => editor.isActive('bold'), run: () => editor.chain().focus().toggleBold().run() },
      { icon: Italic, label: 'Itálico', isActive: () => editor.isActive('italic'), run: () => editor.chain().focus().toggleItalic().run() },
      { icon: Strikethrough, label: 'Tachado', isActive: () => editor.isActive('strike'), run: () => editor.chain().focus().toggleStrike().run() },
      { icon: Code, label: 'Código', isActive: () => editor.isActive('code'), run: () => editor.chain().focus().toggleCode().run() },
    ],
    [
      { icon: Heading1, label: 'Título 1', isActive: () => editor.isActive('heading', { level: 1 }), run: () => editor.chain().focus().toggleHeading({ level: 1 }).run() },
      { icon: Heading2, label: 'Título 2', isActive: () => editor.isActive('heading', { level: 2 }), run: () => editor.chain().focus().toggleHeading({ level: 2 }).run() },
    ],
    [
      { icon: List, label: 'Lista', isActive: () => editor.isActive('bulletList'), run: () => editor.chain().focus().toggleBulletList().run() },
      { icon: ListOrdered, label: 'Lista numerada', isActive: () => editor.isActive('orderedList'), run: () => editor.chain().focus().toggleOrderedList().run() },
      { icon: Quote, label: 'Citação', isActive: () => editor.isActive('blockquote'), run: () => editor.chain().focus().toggleBlockquote().run() },
    ],
  ];

  return (
    <div className="flex h-11 shrink-0 items-center gap-1 overflow-x-auto border-b border-border px-2">
      {groups.map((group, gi) => (
        <div key={gi} className="flex items-center gap-0.5">
          {gi > 0 && <span className="mx-1 h-5 w-px bg-border" />}
          {group.map((b) => {
            const active = b.isActive?.() ?? false;
            const disabled = b.disabled?.() ?? false;
            return (
              <button
                key={b.label}
                type="button"
                title={b.label}
                aria-label={b.label}
                aria-pressed={active}
                disabled={disabled}
                onClick={b.run}
                className={
                  'grid size-8 place-items-center rounded-md transition-colors disabled:opacity-30 ' +
                  (active ? 'bg-accent text-accent-foreground' : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground')
                }
              >
                <b.icon className="size-4" />
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
