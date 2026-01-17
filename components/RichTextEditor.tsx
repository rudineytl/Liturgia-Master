
import React, { useRef, useEffect } from 'react';

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  minHeight?: string;
}

const RichTextEditor: React.FC<RichTextEditorProps> = ({ value, onChange, placeholder, minHeight = '150px' }) => {
  const editorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (editorRef.current) {
      const stringValue = typeof value === 'string' ? value : String(value || "");
      // Atualiza apenas se o conteúdo for realmente diferente para evitar loops
      if (editorRef.current.innerHTML !== stringValue) {
        editorRef.current.innerHTML = stringValue;
      }
    }
  }, [value]);

  const execCommand = (command: string, arg?: string) => {
    document.execCommand(command, false, arg);
    if (editorRef.current) {
      onChange(String(editorRef.current.innerHTML || ""));
    }
    editorRef.current?.focus();
  };

  const handleInput = (e: React.FormEvent<HTMLDivElement>) => {
    const content = e.currentTarget.innerHTML;
    onChange(String(content || ""));
  };

  return (
    <div className="border-2 border-slate-300 dark:border-slate-700 rounded-2xl overflow-hidden focus-within:border-amber-500 focus-within:ring-4 focus-within:ring-amber-500/10 transition-all bg-white dark:bg-slate-950 shadow-inner">
      <div className="bg-slate-100 dark:bg-slate-900 p-3 border-b-2 border-slate-200 dark:border-slate-800 flex gap-2 items-center sticky top-0 z-10">
        <button
          type="button"
          onMouseDown={(e) => { e.preventDefault(); execCommand('bold'); }}
          className="p-2 bg-white dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl text-slate-900 dark:text-white font-black w-12 h-12 flex items-center justify-center transition-all border border-slate-200 dark:border-slate-700 shadow-sm active:scale-90"
          title="Negrito"
        >
          <span className="text-xl">B</span>
        </button>
        <button
          type="button"
          onMouseDown={(e) => { e.preventDefault(); execCommand('foreColor', '#e11d48'); }}
          className="p-2 bg-rose-50 dark:bg-rose-950/30 hover:bg-rose-100 dark:hover:bg-rose-900/50 rounded-xl text-rose-600 font-bold w-12 h-12 flex items-center justify-center transition-all border-2 border-rose-200 dark:border-rose-900/50 shadow-sm active:scale-90"
          title="Texto Vermelho (Destaque/Rubrica)"
        >
          <span className="text-xl">V</span>
        </button>
        <div className="w-px h-8 bg-slate-300 dark:bg-slate-700 mx-1" />
        <button
          type="button"
          onMouseDown={(e) => { e.preventDefault(); execCommand('removeFormat'); }}
          className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl text-slate-500 w-12 h-12 flex items-center justify-center transition-all"
          title="Limpar Formatação"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M3 12l6.414 6.414a2 2 0 002.828 0L21 9" /></svg>
        </button>
      </div>
      <div
        ref={editorRef}
        contentEditable
        onInput={handleInput}
        className="p-6 md:p-8 outline-none font-lora text-2xl lg:text-3xl leading-relaxed text-slate-900 dark:text-slate-100 overflow-y-auto min-h-[300px]"
        style={{ minHeight }}
        data-placeholder={String(placeholder || "Comece a escrever...")}
      />
    </div>
  );
};

export default RichTextEditor;
