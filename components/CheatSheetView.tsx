
import React, { useEffect, useRef } from 'react';

interface CheatSheetViewProps {
  data: {
    courseName: string;
    markdown: string;
    pages: string[];
    isMaster?: boolean;
  };
}

const CheatSheetView: React.FC<CheatSheetViewProps> = ({ data }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      renderContent();
    }
  }, [data.markdown, data.pages]);

  const renderContent = () => {
    if (!containerRef.current) return;
    
    // 1. Initial Markdown transformation
    let html = convertToCheatSheetHtml(data.markdown);
    
    // 2. Selective Visuals (Tiny thumbnails for cheat sheet)
    html = html.replace(/\[\[SLIDE_(\d+)\]\]/g, (match, p1) => {
      const pageIndex = parseInt(p1) - 1;
      if (data.pages[pageIndex]) {
        return `
          <div class="my-2 p-1 bg-slate-100 rounded-lg border border-slate-200 overflow-hidden inline-block w-full">
            <img src="data:image/jpeg;base64,${data.pages[pageIndex]}" alt="Slide ${p1}" class="w-full h-auto rounded-md grayscale hover:grayscale-0 transition-all" />
            <p class="text-[7px] text-slate-400 font-bold text-center mt-1">S-${p1}</p>
          </div>
        `;
      }
      return '';
    });

    containerRef.current.innerHTML = html;

    // 3. Trigger KaTeX rendering
    // @ts-ignore
    if (window.katex) {
      const originalCompatMode = document.compatMode;
      try { Object.defineProperty(document, 'compatMode', { get: () => 'CSS1Compat', configurable: true }); } catch (e) {}

      const mathElements = containerRef.current.querySelectorAll('.math-tex');
      mathElements.forEach((el: any) => {
        try {
          const formula = el.getAttribute('data-formula') || el.textContent;
          const isDisplay = el.classList.contains('math-display');
          // @ts-ignore
          el.innerHTML = window.katex.renderToString(formula, {
            displayMode: isDisplay,
            throwOnError: false,
            fontSize: 'small'
          });
        } catch (e) { console.error(e); }
      });

      try { Object.defineProperty(document, 'compatMode', { get: () => originalCompatMode, configurable: true }); } catch (e) {}
    }
  };

  const exportToWord = () => {
    const header = `<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
    <head><meta charset='utf-8'><title>Cheat Sheet</title>
    <style>
      body { font-family: 'Arial Narrow', sans-serif; font-size: 8pt; padding: 20px; }
      h3 { font-size: 10pt; color: #1e40af; border-bottom: 1pt solid #1e40af; margin-top: 10px; }
      p, li { margin: 2px 0; line-height: 1.1; }
      .column { width: 30%; display: inline-block; vertical-align: top; margin-right: 2%; }
      img { max-width: 100%; height: auto; margin: 5px 0; }
    </style></head><body>`;
    const footer = "</body></html>";
    const content = containerRef.current?.innerHTML || "";
    const sourceHTML = header + content + footer;
    
    const source = 'data:application/vnd.ms-word;charset=utf-8,' + encodeURIComponent(sourceHTML);
    const fileDownload = document.createElement("a");
    document.body.appendChild(fileDownload);
    fileDownload.href = source;
    fileDownload.download = `${data.courseName}_CheatSheet.doc`;
    fileDownload.click();
    document.body.removeChild(fileDownload);
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-white overflow-hidden">
      <div className="border-b border-slate-100 px-8 py-4 flex justify-between items-center bg-slate-50">
        <div>
          <h2 className="text-lg font-black text-slate-900 tracking-tight">Cheat Sheet: {data.courseName}</h2>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Ultra-dense exam reference</p>
        </div>
        <button
          onClick={exportToWord}
          className="px-4 py-2 bg-slate-900 text-white text-[10px] font-black rounded-xl hover:bg-black transition-all shadow-md active:scale-95"
        >
          Download Cheat Sheet (Word)
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 bg-slate-100">
        <div className="max-w-[1000px] mx-auto bg-white shadow-2xl rounded-lg p-6 min-h-screen">
          <div ref={containerRef} className="cheat-sheet-content">
            {/* Rendered content */}
          </div>
        </div>
      </div>

      <style>{`
        .cheat-sheet-content {
          font-size: 9px;
          line-height: 1.3;
          color: #1e293b;
        }
        .cheat-sheet-content h3 {
          font-size: 11px;
          font-weight: 800;
          margin-top: 12px;
          margin-bottom: 4px;
          color: #1e40af;
          border-bottom: 1px solid #bfdbfe;
          padding-bottom: 2px;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        .cheat-sheet-content p { margin-bottom: 4px; }
        .cheat-sheet-content ul { padding-left: 12px; margin-bottom: 8px; }
        .cheat-sheet-content li { margin-bottom: 2px; }
        .cheat-sheet-column {
          width: 31%;
          display: inline-block;
          vertical-align: top;
          padding: 0 1%;
          border-right: 1px dashed #e2e8f0;
        }
        .cheat-sheet-column:last-child { border-right: none; }
        .cheat-sheet-content strong { color: #0f172a; font-weight: 700; }
        .math-tex { display: inline-block; }
      `}</style>
    </div>
  );
};

function convertToCheatSheetHtml(md: string): string {
  const mathMap: Record<string, { formula: string, isDisplay: boolean }> = {};
  let mathCounter = 0;

  let protectedMd = md
    .replace(/\$\$(.*?)\$\$/gs, (match, p1) => {
      const id = `__MATH_BLOCK_${mathCounter++}__`;
      mathMap[id] = { formula: p1.trim(), isDisplay: true };
      return id;
    })
    .replace(/\$(.*?)\$/g, (match, p1) => {
      const id = `__MATH_INLINE_${mathCounter++}__`;
      mathMap[id] = { formula: p1.trim(), isDisplay: false };
      return id;
    });

  // Handle columns
  let html = protectedMd.split('[COLUMN_BREAK]').map(col => {
    let colHtml = col
      .replace(/^### (.*$)/gim, '<h3>$1</h3>')
      .replace(/^## (.*$)/gim, '<h3>$1</h3>')
      .replace(/^# (.*$)/gim, '<h3>$1</h3>')
      .replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>')
      .replace(/\n\n/gim, '</p><p>')
      .replace(/^\* (.*$)/gim, '<li>$1</li>');
    
    colHtml = colHtml.replace(/(<li>.*<\/li>)/gs, '<ul>$1</ul>');
    return `<div class="cheat-sheet-column">${colHtml}</div>`;
  }).join('');

  Object.keys(mathMap).forEach(id => {
    const { formula, isDisplay } = mathMap[id];
    const escapedFormula = formula.replace(/"/g, '&quot;');
    const replacement = isDisplay 
      ? `<div class="math-tex math-display" data-formula="${escapedFormula}"></div>`
      : `<span class="math-tex math-inline" data-formula="${escapedFormula}"></span>`;
    html = html.replace(id, replacement);
  });

  return html;
}

export default CheatSheetView;
