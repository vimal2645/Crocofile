(function () {
  'use strict';

  // Grab libraries exposed globally
  const pdfjs = window.pdfjsLib;
  const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } = window.docx;

  // DOM elements
  const zone = document.getElementById('zone');
  const input = document.getElementById('input');
  const runBtn = document.getElementById('run');
  const resultEl = document.getElementById('result');
  const infoEl = document.getElementById('info');

  let pdfFile = null;

  // ---------------------------------------------------------------------------
  // Setup PDF.js worker path – works for both web root and chrome-extension://
  // ---------------------------------------------------------------------------
  const workerBase = (() => {
    try {
      if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.getURL) {
        return chrome.runtime.getURL('vendor/pdf.worker.min.js');
      }
    } catch (_) {}
    return '/vendor/pdf.worker.min.js';
  })();
  pdfjs.GlobalWorkerOptions.workerSrc = workerBase;

  // ---------------------------------------------------------------------------
  // Drop-zone setup
  // ---------------------------------------------------------------------------
  setupDropZone(zone, input, {
    accept: 'application/pdf',
    multiple: false,
    onFiles: files => {
      const f = files[0];
      if (!isPDF(f)) return showToast('Please select a PDF file.', 'error');
      pdfFile = f;
      window.renderSelectedFile(zone, pdfFile);
      runBtn.disabled = false;
      resultEl.classList.add('hidden');
      infoEl.classList.add('hidden');
    }
  });

  // ---------------------------------------------------------------------------
  // Core conversion on button click
  // ---------------------------------------------------------------------------
  runBtn.addEventListener('click', async () => {
    if (!pdfFile) return showToast('Please select a PDF first.', 'error');

    showSpinner(runBtn, 'Converting...');
    // Yield to browser paint cycle so spinner renders
    await new Promise(r => setTimeout(r, 10));

    try {
      const arrayBuf = await pdfFile.arrayBuffer();
      const pdf = await pdfjs.getDocument({ data: arrayBuf }).promise;

      const allPageBlocks = [];
      let hasSelectableText = false;

      // -----------------------------------------------------------------------
      // Extract text content page by page
      // -----------------------------------------------------------------------
      for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
        const page = await pdf.getPage(pageNum);
        const content = await page.getTextContent({ normalizeWhitespace: true });
        const viewport = page.getViewport({ scale: 1 });

        if (content.items.length > 0) hasSelectableText = true;

        // Build a flat list of text segments with position info
        const segments = content.items
          .filter(item => item.str && item.str.trim())
          .map(item => {
            const [scaleX, , , scaleY, posX, posY] = item.transform;
            const fontSize = Math.abs(scaleY) || Math.abs(scaleX) || 12;
            return {
              str: item.str,
              x: posX,
              // PDF Y-axis is bottom-up; flip for reading order
              y: viewport.height - posY,
              fontSize,
              fontName: (item.fontName || '').toLowerCase(),
              width: item.width,
            };
          });

        allPageBlocks.push({ pageNum, segments, viewportHeight: viewport.height });
      }

      // -----------------------------------------------------------------------
      // Handle scanned-only PDFs
      // -----------------------------------------------------------------------
      if (!hasSelectableText) {
        infoEl.textContent = '⚠️ This PDF appears to contain only scanned images. No selectable text was found, so the Word document will be empty. For scanned PDFs, OCR (Optical Character Recognition) is needed.';
        infoEl.classList.remove('hidden');
        hideSpinner(runBtn);
        return;
      }

      // -----------------------------------------------------------------------
      // Reconstruct paragraphs from raw segments
      // -----------------------------------------------------------------------
      const docxChildren = [];

      for (const { segments } of allPageBlocks) {
        if (!segments.length) continue;

        // 1) Determine median font size for the page (used to detect headings)
        const sortedFontSizes = [...segments].map(s => s.fontSize).sort((a, b) => a - b);
        const medianFontSize = sortedFontSizes[Math.floor(sortedFontSizes.length / 2)] || 12;

        // 2) Sort segments in reading order: top-to-bottom, left-to-right
        segments.sort((a, b) => a.y - b.y || a.x - b.x);

        // 3) Cluster segments into lines (items within ~3px vertically = same line)
        const lines = [];
        let currentLine = [];
        let lastY = null;
        const LINE_GAP_THRESHOLD = 4;

        for (const seg of segments) {
          if (lastY === null || Math.abs(seg.y - lastY) <= LINE_GAP_THRESHOLD) {
            currentLine.push(seg);
          } else {
            if (currentLine.length) lines.push(currentLine);
            currentLine = [seg];
          }
          lastY = seg.y;
        }
        if (currentLine.length) lines.push(currentLine);

        // 4) Cluster lines into paragraphs (large vertical gap = new paragraph)
        const paragraphLines = [];
        let currentPara = [];
        let prevLineY = null;
        let prevLineSize = medianFontSize;

        for (const line of lines) {
          const lineY = line[0].y;
          const lineSize = Math.max(...line.map(s => s.fontSize));
          const typicalLineHeight = prevLineSize * 1.5;

          if (prevLineY !== null && (lineY - prevLineY) > typicalLineHeight * 1.4) {
            if (currentPara.length) paragraphLines.push(currentPara);
            currentPara = [];
          }
          currentPara.push(line);
          prevLineY = lineY;
          prevLineSize = lineSize;
        }
        if (currentPara.length) paragraphLines.push(currentPara);

        // 5) Build docx Paragraph nodes
        for (const paraLines of paragraphLines) {
          if (!paraLines.length) continue;

          // Flatten all runs in the paragraph
          const allRuns = paraLines.flat();
          if (!allRuns.length) continue;

          const paraText = allRuns.map(s => s.str).join(' ').replace(/\s+/g, ' ').trim();
          if (!paraText) continue;

          const maxFontSize = Math.max(...allRuns.map(s => s.fontSize));
          const isBold = allRuns.some(s => s.fontName.includes('bold'));
          const isItalic = allRuns.some(s => s.fontName.includes('italic') || s.fontName.includes('oblique'));

          // Decide heading level based on font size relative to median
          const ratio = maxFontSize / medianFontSize;
          let headingLevel = null;
          if (ratio >= 1.8) headingLevel = HeadingLevel.HEADING_1;
          else if (ratio >= 1.4) headingLevel = HeadingLevel.HEADING_2;
          else if (ratio >= 1.2) headingLevel = HeadingLevel.HEADING_3;

          const textRun = new TextRun({
            text: paraText,
            bold: headingLevel ? true : isBold,
            italics: isItalic,
            size: Math.round(Math.min(maxFontSize, 72) * 2), // docx uses half-points
          });

          const para = headingLevel
            ? new Paragraph({ heading: headingLevel, children: [textRun] })
            : new Paragraph({ children: [textRun] });

          docxChildren.push(para);
        }

        // Add a blank paragraph between pages for spacing
        docxChildren.push(new Paragraph({ children: [new TextRun('')] }));
      }

      // -----------------------------------------------------------------------
      // Generate .docx file
      // -----------------------------------------------------------------------
      const doc = new Document({
        sections: [{
          properties: {},
          children: docxChildren.length ? docxChildren : [new Paragraph({ children: [new TextRun('(No text found in PDF.)')] })]
        }]
      });

      const blob = await Packer.toBlob(doc);
      const outputName = pdfFile.name.replace(/\.pdf$/i, '') + '.docx';
      renderDownloadResults(resultEl, [{ blob, filename: outputName }], `Word document ready — ${formatBytes(blob.size)}`);
      showToast('Conversion complete!', 'success');

    } catch (err) {
      console.error('PDF to Word conversion failed:', err);
      showToast('Conversion failed. Please try another PDF.', 'error');
      resultEl.textContent = 'Conversion failed. The PDF may be encrypted or malformed.';
      resultEl.classList.remove('hidden');
    } finally {
      hideSpinner(runBtn);
    }
  });
})();
