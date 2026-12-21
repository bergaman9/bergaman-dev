/**
 * export-trafo-bundle.mjs
 * -----------------------
 * "Trafo Tipleri Rehberi" 3D simülasyonunu (src/app/elektrik/3d/trafo/) ve bu
 * modülün doğrudan/geçişli bağımlı olduğu paylaşımlı Three.js/yardımcı dosyaları
 * tek bir JSON kod-paketine toplamaya yarayan geliştirici aracı.
 *
 * Kullanım:
   node scripts/export-trafo-bundle.mjs
   node scripts/export-trafo-bundle.mjs --out .exports/trafo-bundle.json
   node scripts/export-trafo-bundle.mjs --format markdown --out public/_exports/trafo-bundle.md
 *
 * Güvenlik:
   - .env*, secret, token, key, password gibi dosyalar asla dahil edilmez.
   - node_modules, .next, .vercel, build, out hariç tutulur.
   - Sadece trafo modülünün import zinciriyle erişilebilir dosyalar toplanır.
   - Bu script tek seferlik / localhost geliştirici aracıdır; production'da
     dosya sunma rotası oluşturmaz.
 */

import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import * as fs from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..'); // repo kökü (scripts/ üstü)
const TRAFO_DIR = join(ROOT, 'src', 'app', 'elektrik', '3d', 'trafo');

// ---------------------------------------------------------------------------
// Yapılandırma
// ---------------------------------------------------------------------------

const DEFAULT_OUT = join(ROOT, '.exports', 'trafo-bundle.json');

// İçeriğin asla alınmayacağı dosya / dizin kalıpları (güvenlik + kirlilik)
const EXCLUDE_PATTERNS = [
  // Hassas ortam / sırlar
  '.env',
  '.env.',
  '.secret',
  'secret',
  'secrets',
  '.key',
  'private',
  'credentials',
  'token',
  'password',
  // Next.js / build / runtime artifacts
  'node_modules',
  '.next/',
  '/out/',
  '/build/',
  '.vercel',
  // Diğer
  '.git/',
  '.exports/',
  'public/_exports/',
];

// Import izleme için varsayılan uzantılar (Next.js / ESM çözümleme sırası)
const RESOLVE_EXTENSIONS = ['.js', '.mjs', '.jsx', '.ts', '.tsx', '.json'];

// ---------------------------------------------------------------------------
// Yardımcılar
// ---------------------------------------------------------------------------

function isExcluded(filePath) {
  const rel = relative(ROOT, filePath).split(sep).join('/');
  const lower = rel.toLowerCase();
  return EXCLUDE_PATTERNS.some((p) => lower.includes(p.toLowerCase()));
}

function stripUseClient(code) {
  // 'use client' direktifini kaldır (paket içi tekil çalışım için)
  return code.replace(/^('use client'|"use client");?\s*\n/m, '');
}

function resolveImport(importPath, fromFile) {
  // Node.js / paket importları (three, zustand, react vb.) -> dış bırakılır
  if (importPath.startsWith('.') || importPath.startsWith('/')) {
    // Yerel / proje içi import
    const baseDir = dirname(fromFile);
    for (const ext of RESOLVE_EXTENSIONS) {
      const candidate = resolve(baseDir, importPath + ext);
      try {
        // existsSync yerine erişim denemesi
        fs.accessSync(candidate);
        return candidate;
      } catch {
        // dene bir biraderi
      }
    }
    // index.js / index.mjs dene
    for (const ext of RESOLVE_EXTENSIONS) {
      const candidate = resolve(baseDir, importPath, 'index' + ext);
      try {
        fs.accessSync(candidate);
        return candidate;
      } catch {
        /* yok */
      }
    }
    return null;
  }
  // Paket importı (ör. 'three', 'zustand') -> bundle dışı, harici bağımlılık
  return null;
}

function extractImports(code) {
  const imports = [];
  const importRegex = /import\s+(?:[^;]*?\s+from\s+)?['"]([^'"]+)['"]/g;
  let m;
  while ((m = importRegex.exec(code)) !== null) {
    imports.push(m[1]);
  }
  return imports;
}

async function readText(filePath) {
  const text = await readFile(filePath, 'utf8');
  return text;
}

// ---------------------------------------------------------------------------
// Ana paketleme mantığı
// ---------------------------------------------------------------------------

export async function buildBundle({ out = DEFAULT_OUT, format = 'json' } = {}) {
  const visited = new Map(); // absolute path -> { rel, code, imports }

  async function visit(filePath, depth = 0) {
    if (visited.has(filePath)) return;
    if (isExcluded(filePath)) return;

    let code;
    try {
      code = await readText(filePath);
    } catch {
      return; // okunamıyorsa atla
    }

    const rel = relative(ROOT, filePath).split(sep).join('/');
    visited.set(filePath, { rel, code, imports: [], resolved: [] });

    const rawImports = extractImports(code);
    const entry = visited.get(filePath);

    for (const imp of rawImports) {
      const resolved = resolveImport(imp, filePath);
      if (!resolved) continue; // paket import veya çözümlenemeyen
      entry.resolved.push({ from: imp, to: resolved });
      entry.imports.push(imp);
      await visit(resolved, depth + 1);
    }
  }

  // 1) Trafo modülündeki tüm dosyaları topla
  const trafoFiles = [];

  async function collectDir(dir) {
    const entries = await readdir(dir, { withFileTypes: true });
    for (const ent of entries) {
      const full = join(dir, ent.name);
      if (ent.isDirectory()) {
        await collectDir(full);
      } else if (ent.isFile() && /\.(js|mjs|jsx|ts|tsx|json)$/i.test(ent.name)) {
        trafoFiles.push(full);
      }
    }
  }
  await collectDir(TRAFO_DIR);

  // 2) Her trafo dosyasından başlayarak dependency zincirini gez
  for (const f of trafoFiles) await visit(f);

  // 3) Paketi hazırla
  const files = Array.from(visited.values()).sort((a, b) => a.rel.localeCompare(b.rel));
  const totalBytes = files.reduce((sum, f) => sum + Buffer.byteLength(f.code, 'utf8'), 0);

  const manifest = {
    generatedAt: new Date().toISOString(),
    generator: 'scripts/export-trafo-bundle.mjs',
    sourceModule: 'src/app/elektrik/3d/trafo',
    format,
    fileCount: files.length,
    totalBytes,
    totalSizeKB: (totalBytes / 1024).toFixed(2),
    excludes: EXCLUDE_PATTERNS,
    files: files.map((f) => ({
      path: f.rel,
      sha256: createHash('sha256').update(f.code, 'utf8').digest('hex'),
      bytes: Buffer.byteLength(f.code, 'utf8'),
      imports: f.imports,
      resolved: f.resolved.map((r) => ({ from: r.from, to: relative(ROOT, r.to).split(sep).join('/') })),
    })),
  };

  const bundle = {
    manifest,
    contextManifest: buildContextManifest(),
    fileTree: buildFileTree(files),
    files: files.map((f) => ({
      path: f.rel,
      code: stripUseClient(f.code),
    })),
  };

  // 4) Yaz
  fs.mkdirSync(dirname(out), { recursive: true });
  if (format === 'markdown') {
    const md = renderMarkdown(bundle);
    await writeFile(out, md, 'utf8');
  } else {
    await writeFile(out, JSON.stringify(bundle, null, 2), 'utf8');
  }

  return { out, format, manifest, bundle };
}

function buildContextManifest() {
  const lines = [
    '# Context Manifest — Trafo Tipleri Rehberi 3D Simülasyonu',
    '',
    'Bu paket, bergaman-dev deposundaki \'src/app/elektrik/3d/trafo/\' modülünü ve doğrudan /',
    'geçişli paylaşımlı bağımlılıklarını (Stage, Shell, Dock, Tex, ui, settings, cn, audio,',
    'geo, parts, textures, world, foliage, car, house) içeren tek bir kod-paketidir.',
    '',
    '## 1. Export isimleri (korunmalı)',
    '',
    "- 'useTrafo' (zustand store) — ./store.js: simülasyon durumu (ders seçimi, şalterler,",
    "  xr, labels, flux, side, toast, say, toggle*, resetSwitch, go, show, closeInfo, setHint",
    "- 'MODELS' — ./models.js: { temel, mantel, toroid, ucfaz, yagli, kuru, direk, akim }",
    "- 'PARTS', 'LESSONS', 'VIEWS', 'fmt', 'single', 'power', 'line', 'village',",
    "  'sizes', 'LINES' — ./data.js: dersler, parça sözlüğü, kamera görünümleri,",
    "  formatlayıcı ve hesap yardımcıları",
    "- 'MAT', 'M', 'Part', 'Flux', 'Winding', 'RingWinding', 'coreGeometry',",
    "  'coilGeometry', 'bushingGeometry', 'lathe' — ./parts.js: malzeme kartları,",
    "  parça bileşenleri, akı/tekne geometrik yardımcıları",
    "- 'Stage', 'useCameraTo', 'AnchorTracker' — ../Stage.js: 3B sahne kabuğu,",
    "  kamera denetimi, etiket takibi",
    "- 'Shell' — ../Shell.js: tam ekran simülasyon kabuğu, ses-kilitleme",
    "- 'Icon' — ../Dock.js: simge düğmesi yardımcısı",
    "- 'Rich', 'Tex', 'plain' — ../Tex.js: KaTeX formül işleme",
    "- 'HudButton, InfoCard, Panel, Row, SelectField, SliderField, Toast, Hint, glass' — ../ui.js",
    "- 'QUALITY', 'useSettings' — ../settings.js: kalite/ses zustand store'u",
    "- 'cn' — ../cn.js: clsx + tailwind-merge birleştirici",
    "- 'sfx' — ../audio.js: Web Audio sesleri (dosya gerektirmez)",
    "- 'gBox', 'gCyl', 'merge', 'disposeObject', 'gTris', 'rng' — ../geo.js",
    "- 'Box', 'Cyl', 'Cable', 'Tag', 'Hot', 'Label', 'Ground', 'Prop',",
    "  'Round', 'Tree', 'Hedge' — ../parts.js (paylaşılan)",
    "- 'TEX', 'pbr' — ../textures.js: Canvas tabanlı PBR dokular",
    "- 'Block', 'Lamp', 'Street', 'StreetProps', 'PoleLine', 'Fence',",
    "  'GateFence', 'makeGround', 'obs', 'Car' — ../world.js (+ car, house)",
    '',
    '## 2. Malzeme / dispose kuralları',
    '',
    '- Tüm Three.js geometri ve malzeme kaynakları \'useMemo\' ile önbelleklenir ve',
    "  'useEffect(() => () => g.dispose(), [g])' ile serbest bırakılır",
    "  (ör. ./parts.js Winding, RingWinding).",
    "- 'disposeObject(root)' (../geo.js) ağaç üzerinden tüm geometri/doku/",
    "  malzeme dispose'larını çağırır (Prop bileşeninde kullanılır).",
    "- 'meshStandardMaterial' varsayılan malzemedir; saydamlık / röntgen görünümü",
    "  için 'transparent', 'opacity', 'depthWrite={false}' kullanılır.",
    "- 'MAT' sabitleri (steel, copper, enamel, tank, porcelain, resin, brass, galv,",
    "  dark, wood, paper) ./trafo/parts.js içinde tanımlanır ve değiştirilmemelidir.",
    '',
    '## 3. State / parametre şeması',
    '',
    'useTrafo başlangıç state\'i (./store.js):',
    '',
    '```js',
    '{',
    "  i: 0, nonce: 0, xray: false, flux: true, labels: true, side: true,",
    "  info: null, hint: null, toast: null,",
    '  V1: 230, N1: 720, N2: 76, P: 60,          // tek fazlı hesap',
    '  S: 400, U1: 34.5, load: 60,               // üç fazlı hesap',
    "  homes: 60, kw: 2.5,                       // köy besleme",
    "  lineP: 8, lineL: 12, lineT: 'havai',      // hat karşılaştırması",
    '  ct: 200, I1: 150,                         // akım trafosu',
    "  iso: true, cb: true, es: false, tripped: false, arc: false, // şalterler",
    '}',
    '```',
    '',
    'Önemli eylemler: \'set(patch)\', \'go(i)\', \'toggle(k)\',',
    '\'toggleCb/toggleIso/toggleEs\', \'makeFault\', \'resetSwitch\',',
    '\'show(k, anchor)\', \'closeInfo\', \'setHint(h)\'.',
    '',
    '## 4. Kamera / etiket desenleri',
    '',
    '- Kamera görünümleri: \'VIEWS\' (./data.js), her dersin \'cam.pos\' ve \'cam.tgt\' ile.',
    "- 'useCameraTo(controlsRef, views, view, nonce)' (../Stage.js) — ders geçişinde",
    "  yumuşak kamera taşıması; 'nonce' değişikliğiyle sıfırlama.",
    "- Etiketler: 'Part' bileşeni 'at=[x,y,z]' konumunda 'Label' render eder;",
    "  'AnchorTracker' DOM üzerindeki InfoCard'ı 3B anchor noktasına Projects eder.",
    "- Röntgen modu: 's.xray' true olduğunda kavanoz/sabitler saydam veya içi görünür",
    "  yapılır (./models.js Oil, Dry, kosk.js).",
    '',
    '## 5. Simülasyon akışı',
    '',
    "1. 'TrafoClient' (./Client.js) 'LESSONS[s.i]' ile aktif dersi seçer.",
    "2. 'Scene' 'Model = MODELS[lesson.k]' render eder; 'useCameraTo' kamera seçilir.",
    "3. Sağ panel 'Calc = CALC[lesson.calc]' (tek/grup/guc/ev/ct/hat/kesici) ile",
    "   hesap kartını gösterir.",
    "4. Kullanıcı etkileşimi (şalter, slider, xray, labels) Zustand store üzerinden",
    "   'useTrafo' ile yansır.",
  ];
  return lines.join('\n');
}

function buildFileTree(files) {
  const tree = {};
  for (const f of files) {
    const parts = f.rel.split('/');
    let node = tree;
    for (const p of parts) {
      if (!node.children) node.children = {};
      if (!node.children[p]) node.children[p] = { name: p, bytes: 0 };
      node = node.children[p];
    }
    node.bytes = f.bytes;
    node.type = 'file';
  }
  return tree;
}

function renderMarkdown(bundle) {
  const { manifest, contextManifest, files } = bundle;
  let md = `# Trafo Tipleri Rehberi — Kod Paketi\n\n`;
  md += `Oluşturulma: ${manifest.generatedAt}\n`;
  md += `Kaynak modül: \`${manifest.sourceModule}\`\n`;
  md += `Dosya sayısı: ${manifest.fileCount}\n`;
  md += `Toplam boyut: ${manifest.totalSizeKB} KB\n\n`;
  md += `## Context Manifest (LLM Kılavuzu)\n\n${contextManifest}\n\n`;
  md += `## Dosya Ağacı\n\n`;
  // Basit dosya listesi
  for (const f of files) {
    md += `- \`${f.path}\` (${f.bytes} bayt)\n`;
  }
  md += `\n## Kaynak Kodlar\n\n`;
  for (const f of files) {
    md += `### \`${f.path}\`\n\n\`\`\`javascript\n${f.code}\n\`\`\`\n\n`;
  }
  return md;
}

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

async function main() {
  const args = process.argv.slice(2);
  let out = DEFAULT_OUT;
  let format = 'json';

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--out' && args[i + 1]) { out = args[i + 1]; i++; }
    else if (args[i] === '--format' && args[i + 1]) { format = args[i + 1]; i++; }
    else if (args[i] === '--help' || args[i] === '-h') {
      console.log('Kullanım: node scripts/export-trafo-bundle.mjs [--out dosya] [--format json|markdown]');
      process.exit(0);
    }
  }

  const result = await buildBundle({ out, format });
  console.log(`✓ Paket oluşturuldu: ${result.out}`);
  console.log(`  Biçim: ${result.format}`);
  console.log(`  Dosya: ${result.manifest.fileCount}`);
  console.log(`  Boyut: ${result.manifest.totalSizeKB} KB`);
  console.log(`  Kaynak: ${manifestSource()}`);
  console.log(`\nYerel erişim: file://${result.out}`);
  console.log(`\nNot: Bu script production'da dosya sunma açığı oluşturmaz; sadece yerel dosya sistemi üzerinden çalışır.`);
}

function manifestSource() {
  return 'src/app/elektrik/3d/trafo + paylaşımlı 3d yardımcıları';
}

main().catch((err) => {
  console.error('✗ Hata:', err.message);
  process.exit(1);
});
