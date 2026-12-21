'use client';
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

const render = (src, display) => katex.renderToString(src, { throwOnError: false, displayMode: display, strict: 'ignore', trust: false });

/**
 * Uzun blok formülü panel genişliğine sığdırır: yatay kaydırma çubuğu yerine
 * gerektiğinde küçültür. Böylece anlatım paneli hiçbir zaman yana kaymaz.
 */
function FitBlock({ html }) {
  const box = useRef(null);
  const inner = useRef(null);
  const content = useRef(null);
  const [fit, setFit] = useState({ scale: 1, height: 0 });

  useLayoutEffect(() => {
    const el = box.current, node = inner.current, body = content.current;
    if (!el || !node || !body) return;
    const measure = () => {
      const width = el.clientWidth;
      if (!width) return;
      // Doğal genişliği ölçmek için ölçeklemeyi geçici olarak kaldır.
      const prev = node.style.transform;
      node.style.transform = 'none';
      const rect = body.getBoundingClientRect();
      const natural = rect.width;
      const height = rect.height;
      node.style.transform = prev;
      const scale = natural > width + 0.5 ? Math.max(0.45, width / natural) : 1;
      setFit((f) => {
        const next = { scale, height: height * scale };
        return Math.abs(f.scale - next.scale) < 0.005 && Math.abs(f.height - next.height) < 0.5 ? f : next;
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [html]);

  return (
    <span ref={box} className="block w-full overflow-hidden py-1" style={{ height: fit.height || undefined }}>
      <span ref={inner} className="block w-full origin-top text-center" style={{ transform: `scale(${fit.scale})`, transformOrigin: 'top center' }}>
        <span ref={content} className="inline-block" dangerouslySetInnerHTML={{ __html: html }} />
      </span>
    </span>
  );
}

/** KaTeX ile tek formül. block: ayrı satırda, büyük. */
export function Tex({ children, block = false }) {
  const html = useMemo(() => render(String(children), block), [children, block]);
  if (block) return <FitBlock html={html} />;
  return <span dangerouslySetInnerHTML={{ __html: html }} />;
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
