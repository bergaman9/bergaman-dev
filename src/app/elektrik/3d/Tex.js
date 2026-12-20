'use client';
import { useMemo } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

const render = (src, display) => katex.renderToString(src, { throwOnError: false, displayMode: display, strict: 'ignore', trust: false });

/** KaTeX ile tek formül. block: ayrı satırda, büyük. */
export function Tex({ children, block = false }) {
  const html = useMemo(() => render(String(children), block), [children, block]);
  return <span className={block ? 'block overflow-x-auto py-1 text-center' : undefined} dangerouslySetInnerHTML={{ __html: html }} />;
}

/** $...$ aralarını formül olarak çizen metin; $$...$$ ayrı satırlık formüldür. */
export function Rich({ children }) {
  const text = Array.isArray(children) && children.every((c) => typeof c === 'string' || typeof c === 'number') ? children.join('') : children;
  const parts = useMemo(() => (typeof text === 'string' ? text.split(/(\$\$[^$]+\$\$|\$[^$]+\$)/g) : null), [text]);
  if (!parts || parts.length === 1) return children;
  return parts.map((p, i) => {
    if (p.startsWith('$$')) return <Tex key={i} block>{p.slice(2, -2)}</Tex>;
    if (p.startsWith('$')) return <Tex key={i}>{p.slice(1, -1)}</Tex>;
    return p;
  });
}

/** Erişilebilir ad için formül işaretlerini temizler. */
export const plain = (s) => String(s).replace(/\$/g, '').replace(/\\(text|mathrm)\{([^}]*)\}/g, '$2').replace(/[_{}\\^]/g, '').replace(/\bcdot\b/g, '·').replace(/\bsqrt\b/g, '√').replace(/\bphi\b/g, 'φ');
