import React from 'react';

// Hoisted module-level RegExp per Vercel React Best Practices (js-hoist-regexp)
const INLINE_CODE_SPLIT = /(`[^`]+`)/g;
const CODE_TOKEN_SOURCE =
  /(\/\/[^\n]*|#[^\n]*|\/\*[\s\S]*?\*\/)|(`(?:\\[\s\S]|[^`])*`|'(?:\\.|[^'\n])*'|"(?:\\.|[^"\n])*")|\b(import|from|export|class|interface|type|const|let|async|await|return|for|of|if|else|while|new|readonly|constructor|true|false|null|undefined)\b|\b(test|expect|describe|step|use|goto|getByRole|getByLabel|getByTestId|getByText|frameLocator|filter|route|fulfill|waitForResponse|waitForEvent|newContext|storageState)\b|\b(\d+)\b/g;

export function InlineCodeText({ text }: { text: string }) {
  const parts = String(text || '').split(INLINE_CODE_SPLIT);
  return (
    <>
      {parts.map((part, idx) => {
        if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
          return (
            <code
              key={idx}
              className="rounded border border-gray-200 bg-gray-100 px-1.5 py-0.5 font-mono text-[0.86em] font-medium text-gray-800 break-words dark:border-zinc-700 dark:bg-zinc-800 dark:text-emerald-300"
            >
              {part.slice(1, -1)}
            </code>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </>
  );
}

export function HighlightedCode({ code }: { code: string }) {
  const regex = new RegExp(CODE_TOKEN_SOURCE.source, 'g');
  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = regex.exec(code)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(code.slice(lastIndex, match.index));
    }
    const [full, cmt, str, kw, fn, num] = match;
    if (cmt) {
      nodes.push(
        <span key={key++} className="tok-cmt text-slate-400 italic">
          {cmt}
        </span>,
      );
    } else if (str) {
      nodes.push(
        <span key={key++} className="tok-str text-[#98c379]">
          {str}
        </span>,
      );
    } else if (kw) {
      nodes.push(
        <span key={key++} className="tok-kw font-semibold text-[#c678dd]">
          {kw}
        </span>,
      );
    } else if (fn) {
      nodes.push(
        <span key={key++} className="tok-fn text-[#61afef]">
          {fn}
        </span>,
      );
    } else if (num) {
      nodes.push(
        <span key={key++} className="tok-num text-[#d19a66]">
          {num}
        </span>,
      );
    } else {
      nodes.push(full);
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < code.length) {
    nodes.push(code.slice(lastIndex));
  }

  return <>{nodes}</>;
}
