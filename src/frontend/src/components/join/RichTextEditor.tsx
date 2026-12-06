'use client';

import { useRef } from 'react';
import { Bold, Italic, ListOrdered, Underline } from 'lucide-react';

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
}

export function RichTextEditor({
  value,
  onChange,
  placeholder = 'Tuliskan kesan dan ceritamu di sini...',
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);

  function execFormat(command: string) {
    document.execCommand(command, false);
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-white/15 bg-white/5">
      <div className="flex items-center gap-1 border-b border-white/10 bg-white/5 px-3 py-2">
        <button
          type="button"
          onClick={() => execFormat('bold')}
          title="Bold"
          className="rounded-lg p-2 text-slate-300 hover:bg-white/10 hover:text-white"
        >
          <Bold className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => execFormat('italic')}
          title="Italic"
          className="rounded-lg p-2 text-slate-300 hover:bg-white/10 hover:text-white"
        >
          <Italic className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => execFormat('underline')}
          title="Underline"
          className="rounded-lg p-2 text-slate-300 hover:bg-white/10 hover:text-white"
        >
          <Underline className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => execFormat('insertOrderedList')}
          title="Numbering"
          className="rounded-lg p-2 text-slate-300 hover:bg-white/10 hover:text-white"
        >
          <ListOrdered className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        data-placeholder={placeholder}
        onInput={(e) => onChange((e.target as HTMLDivElement).innerHTML)}
        dangerouslySetInnerHTML={value && !editorRef.current ? { __html: value } : undefined}
        className="min-h-[140px] p-4 text-sm leading-relaxed text-white focus:outline-none [&_ol]:list-decimal [&_ol]:pl-5"
      />
    </div>
  );
}
