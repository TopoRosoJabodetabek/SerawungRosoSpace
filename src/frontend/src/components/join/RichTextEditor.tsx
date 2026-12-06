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
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-white/15 dark:bg-ksi-deep/80">
      <div className="flex items-center gap-1 border-b border-slate-200 bg-ksi-softBlue/60 px-3 py-2 dark:border-white/10 dark:bg-white/5">
        <button
          type="button"
          onClick={() => execFormat('bold')}
          title="Bold"
          className="rounded-lg p-2 text-ksi-navy hover:bg-white dark:text-slate-200 dark:hover:bg-white/10"
        >
          <Bold className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => execFormat('italic')}
          title="Italic"
          className="rounded-lg p-2 text-ksi-navy hover:bg-white dark:text-slate-200 dark:hover:bg-white/10"
        >
          <Italic className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => execFormat('underline')}
          title="Underline"
          className="rounded-lg p-2 text-ksi-navy hover:bg-white dark:text-slate-200 dark:hover:bg-white/10"
        >
          <Underline className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => execFormat('insertOrderedList')}
          title="Numbering"
          className="rounded-lg p-2 text-ksi-navy hover:bg-white dark:text-slate-200 dark:hover:bg-white/10"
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
        className="min-h-[140px] p-4 text-sm leading-relaxed text-ksi-charcoal focus:outline-none dark:text-white [&_ol]:list-decimal [&_ol]:pl-5"
      />
    </div>
  );
}
