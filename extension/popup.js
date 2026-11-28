'use strict';

// SVG icon paths
const icon = {
  image: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="1.6"/><path d="m21 15-5-5L5 21"/>',
  compress: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M12 12v5m-2-2 2 2 2-2"/>',
  merge: '<path d="M6 3v6a4 4 0 0 0 4 4h4a4 4 0 0 1 4 4v4M18 3v6a4 4 0 0 1-4 4"/><path d="m15 18 3 3 3-3"/>',
  split: '<path d="M12 3v18M4 7h5M4 12h5M4 17h5M15 7h5M15 12h5M15 17h5"/>',
  rotate: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
  extract: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 14h6M12 11v6"/>',
  organize: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M14 17.5h7M17.5 14v7"/>',
  toPdf: '<rect x="3" y="4" width="9" height="9" rx="2"/><path d="M15 8h3a3 3 0 0 1 3 3v9H11v-4"/>',
  toImage: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><circle cx="10" cy="13" r="1.3"/><path d="m18 18-3-3-6 3"/>',
  toWord: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 13l1.5 4 1.5-3 1.5 3 1.5-4"/>',
};

const TOOLS = [
  { title: 'PDF to Word',       desc: 'Convert PDF to editable .docx.',      href: 'pdf-to-word/index.html',       cat: 'Convert', icon: 'toWord',   tone: '#a78bfa', tag: 'New' },
  { title: 'Image Compress',    desc: 'Shrink JPG/PNG/WebP to target KB.',    href: 'image-compress/index.html',    cat: 'Image',   icon: 'image',    tone: '#ffb454', tag: 'Popular' },
  { title: 'Word to PDF',       desc: 'Convert DOCX or DOC to PDF.',          href: 'word-to-pdf/index.html',       cat: 'Convert', icon: 'toPdf',    tone: '#38bdf8' },
  { title: 'Excel to PDF',      desc: 'Convert XLSX or XLS to PDF.',          href: 'excel-to-pdf/index.html',      cat: 'Convert', icon: 'toPdf',    tone: '#22c55e' },
  { title: 'HTML to PDF',       desc: 'Convert HTML or web pages to PDF.',    href: 'html-to-pdf/index.html',       cat: 'Convert', icon: 'toPdf',    tone: '#f59e0b' },
  { title: 'Spreadsheet→PDF',  desc: 'Convert CSV, XLSX, or XLS to PDF.',    href: 'spreadsheet-to-pdf/index.html',cat: 'Convert', icon: 'toPdf',    tone: '#4cc9f0' },
  { title: 'PDF Compress',      desc: 'Reduce PDF to 100 KB, 200 KB etc.',    href: 'pdf-compress/index.html',      cat: 'PDF',     icon: 'compress', tone: '#a99dff', tag: 'Popular' },
  { title: 'Merge PDF',         desc: 'Combine multiple PDFs into one.',      href: 'pdf-merge/index.html',         cat: 'PDF',     icon: 'merge',    tone: '#4cc9f0' },
  { title: 'Split PDF',         desc: 'Split by page range or one per page.', href: 'pdf-split/index.html',         cat: 'PDF',     icon: 'split',    tone: '#f472b6' },
  { title: 'Rotate PDF',        desc: 'Turn pages 90°, 180° or 270°.',        href: 'pdf-rotate/index.html',        cat: 'PDF',     icon: 'rotate',   tone: '#3ddc97' },
  { title: 'Extract Pages',     desc: 'Pull selected pages into a new PDF.',  href: 'pdf-extract/index.html',       cat: 'PDF',     icon: 'extract',  tone: '#fb923c' },
  { title: 'Organize PDF',      desc: 'Reorder or delete pages visually.',    href: 'pdf-organize/index.html',      cat: 'PDF',     icon: 'organize', tone: '#a78bfa' },
  { title: 'Image to PDF',      desc: 'Combine images into a single PDF.',    href: 'image-to-pdf/index.html',      cat: 'Convert', icon: 'toPdf',    tone: '#22d3ee' },
  { title: 'PDF to Image',      desc: 'Export PDF pages as PNG or JPG.',      href: 'pdf-to-image/index.html',      cat: 'Convert', icon: 'toImage',  tone: '#f87171' },
];

// DOM refs
const viewHome  = document.getElementById('view-home');
const viewTool  = document.getElementById('view-tool');
const grid      = document.getElementById('grid');
const searchInput = document.getElementById('search');
const chipsEl   = document.getElementById('chips');
const empty     = document.getElementById('empty');
const toolFrame = document.getElementById('tool-frame');
const toolTitle = document.getElementById('tool-title');
const backBtn   = document.getElementById('back-btn');
const popOut    = document.getElementById('pop-out');

let activeCategory = 'All';
let currentHref = '';

// ── Navigation ────────────────────────────────────
function openTool(tool) {
  currentHref = tool.href;
  const url = chrome.runtime.getURL(tool.href);
  toolTitle.textContent = tool.title;
  toolFrame.src = url;
  viewHome.classList.add('hidden');
  viewTool.classList.remove('hidden');
}

function goHome() {
  viewTool.classList.add('hidden');
  viewHome.classList.remove('hidden');
  toolFrame.src = '';           // stop loading / free resources
  currentHref = '';
}

backBtn.addEventListener('click', goHome);

popOut.addEventListener('click', () => {
  if (currentHref) chrome.tabs.create({ url: chrome.runtime.getURL(currentHref) });
});

// ── Tool list rendering ───────────────────────────
function renderTools() {
  const q = searchInput.value.trim().toLowerCase();
  const matches = TOOLS.filter(t =>
    (activeCategory === 'All' || t.cat === activeCategory) &&
    `${t.title} ${t.desc}`.toLowerCase().includes(q)
  );

  grid.innerHTML = matches.map(t => `
    <div class="tool-row" data-idx="${TOOLS.indexOf(t)}" style="--tone:${t.tone}">
      <span class="tool-ico"><svg viewBox="0 0 24 24" aria-hidden="true">${icon[t.icon]}</svg></span>
      <span class="tool-text">
        <span class="tool-title">${t.title}</span>
        <span class="tool-desc">${t.desc}</span>
      </span>
      ${t.tag ? `<span class="tool-tag ${t.tag === 'New' ? 'new' : ''}">${t.tag}</span>` : ''}
    </div>
  `).join('');

  empty.hidden = matches.length > 0;

  grid.querySelectorAll('.tool-row').forEach(row => {
    row.addEventListener('click', () => openTool(TOOLS[+row.dataset.idx]));
  });
}

// ── Category chips ────────────────────────────────
chipsEl.addEventListener('click', e => {
  const btn = e.target.closest('[data-cat]');
  if (!btn) return;
  activeCategory = btn.dataset.cat;
  chipsEl.querySelectorAll('.chip').forEach(c => c.classList.toggle('active', c === btn));
  renderTools();
});

searchInput.addEventListener('input', renderTools);

// ── Header action buttons ─────────────────────────
document.getElementById('open-full').addEventListener('click', () => {
  chrome.tabs.create({ url: chrome.runtime.getURL('index.html') });
});

document.getElementById('open-panel').addEventListener('click', () => {
  chrome.tabs.query({ active: true, currentWindow: true }, tabs => {
    if (tabs[0]) {
      chrome.sidePanel.open({ tabId: tabs[0].id }).catch(() => {
        chrome.tabs.create({ url: chrome.runtime.getURL('index.html') });
      });
    }
    window.close();
  });
});

// ── Init ──────────────────────────────────────────
renderTools();
searchInput.focus();
