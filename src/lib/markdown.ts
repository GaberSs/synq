import type { JSONContent } from '@tiptap/react';

/** Serialize the inline content (text nodes with marks, hard breaks) of a block. */
function inline(nodes: JSONContent[] | undefined): string {
  if (!nodes) return '';
  return nodes
    .map((n) => {
      if (n.type === 'hardBreak') return '  \n';
      if (n.type !== 'text') return inline(n.content);
      let text = n.text ?? '';
      for (const mark of n.marks ?? []) {
        if (mark.type === 'bold') text = `**${text}**`;
        else if (mark.type === 'italic') text = `*${text}*`;
        else if (mark.type === 'strike') text = `~~${text}~~`;
        else if (mark.type === 'code') text = `\`${text}\``;
      }
      return text;
    })
    .join('');
}

function block(node: JSONContent, depth = 0): string {
  const kids = node.content ?? [];
  switch (node.type) {
    case 'heading':
      return `${'#'.repeat(node.attrs?.level ?? 1)} ${inline(kids)}`;
    case 'paragraph':
      return inline(kids);
    case 'blockquote':
      return kids
        .map((c) => block(c, depth))
        .join('\n\n')
        .split('\n')
        .map((l) => `> ${l}`)
        .join('\n');
    case 'codeBlock':
      return '```\n' + inline(kids) + '\n```';
    case 'bulletList':
    case 'orderedList': {
      const ordered = node.type === 'orderedList';
      return kids
        .map((li, i) => {
          const marker = ordered ? `${i + 1}. ` : '- ';
          const body = (li.content ?? []).map((c) => block(c, depth + 1)).join('\n\n');
          const pad = ' '.repeat(marker.length);
          const [first, ...rest] = body.split('\n');
          return marker + first + rest.map((l) => '\n' + pad + l).join('');
        })
        .join('\n');
    }
    default:
      return inline(kids);
  }
}

/** Convert a TipTap/ProseMirror document (editor.getJSON()) to Markdown. */
export function toMarkdown(doc: JSONContent): string {
  return (doc.content ?? [])
    .map((n) => block(n))
    .join('\n\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim() + '\n';
}

export function downloadMarkdown(markdown: string, filename = 'synq-documento.md') {
  const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
