import React, { useEffect, useRef } from 'react';

interface SummaryViewProps {
  data: {
    courseName: string;
    summaryMarkdown: string;
    pages: string[];
    fileNames: string[];
    isMaster?: boolean;
  };
}

const SummaryView: React.FC<SummaryViewProps> = ({ data }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      renderContent();
    }
  }, [data.summaryMarkdown, data.pages]);

  const renderContent = () => {
    if (!containerRef.current) return;
    
    // 1. Initial Markdown to HTML transformation
    let html = convertMarkdownToHtml(data.summaryMarkdown);
    
    // 2. Replace Slide Markers with actual images (Selective)
    html = html.replace(/\[\[SLIDE_(\d+)\]\]/g, (match, p1) => {
      const pageIndex = parseInt(p1) - 1;
      if (data.pages[pageIndex]) {
        return `
          <div class="my-10 p-2 bg-slate-50 rounded-3xl border border-slate-200 shadow-lg overflow-hidden max-w-2xl mx-auto transform transition-all hover:shadow-xl">
            <img src="data:image/jpeg;base64,${data.pages[pageIndex]}" alt="Slide ${p1}" class="w-full h-auto rounded-2xl" />
            <div class="flex items-center justify-center space-x-2 py-3">
              <span class="h-px w-8 bg-slate-200"></span>
              <p class="text-[10px] text-slate-400 font-black uppercase tracking-[0.3em]">Lecture Reference: Slide ${p1}</p>
              <span class="h-px w-8 bg-slate-200"></span>
            </div>
          </div>
        `;
      }
      return `<div class="p-4 bg-slate-50 border border-dashed border-slate-200 rounded-xl text-xs text-slate-400 text-center my-4 italic">Visual reference ${p1} (image unavailable)</div>`;
    });

    // 3. Apply Block Styling based on Research Template
    html = html.replace(/(Block [A-D] — .*?)(?=<div|Block|$)/gs, (match) => {
      return `<div class="p-6 my-6 bg-slate-50/50 rounded-2xl border-l-4 border-blue-500 shadow-sm">${match}</div>`;
    });

    containerRef.current.innerHTML = html;

    // 4. Trigger KaTeX rendering with Quirks Mode Bypass
    // @ts-ignore
    if (window.katex) {
      const originalCompatMode = document.compatMode;
      try {
        Object.defineProperty(document, 'compatMode', { get: () => 'CSS1Compat', configurable: true });
      } catch (e) {
        console.warn("Could not spoof compatMode");
      }

      const mathElements = containerRef.current.querySelectorAll('.math-tex');
      mathElements.forEach((el: any) => {
        try {
          const formula = el.getAttribute('data-formula') || el.textContent;
          const isDisplay = el.classList.contains('math-display');
          
          // @ts-ignore
          el.innerHTML = window.katex.renderToString(formula, {
            displayMode: isDisplay,
            throwOnError: false,
            trust: true,
            strict: false
          });
        } catch (e) {
          console.error("KaTeX failed to render formula:", e);
        }
      });

      try {
        Object.defineProperty(document, 'compatMode', { get: () => originalCompatMode, configurable: true });
      } catch (e) { /* ignore */ }
    }
  };

  const exportToWord = () => {
    const header = "<html xmlns:o='urn:schemas-microsoft-com:office:office' "+
            "xmlns:w='urn:schemas-microsoft-com:office:word' "+
            "xmlns='http://www.w3.org/TR/REC-html40'>"+
            "<head><meta charset='utf-8'><title>Lecture Summary</title><style>body{font-family:'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 40px;} h1{color:#1a365d; border-bottom: 2px solid #3182ce;} h2{color:#2d3748; margin-top: 30px;} p{color:#4a5568; line-height: 1.6;} img{max-width:500px; display:block; margin:20px auto; border-radius: 10px;}</style></head><body>";
    const footer = "</body></html>";
    const sourceHTML = header + containerRef.current?.innerHTML + footer;
    
    const source = 'data:application/vnd.ms-word;charset=utf-8,' + encodeURIComponent(sourceHTML);
    const fileDownload = document.createElement("a");
    document.body.appendChild(fileDownload);
    fileDownload.href = source;
    fileDownload.download = `${data.courseName}_Summary.doc`;
    fileDownload.click();
    document.body.removeChild(fileDownload);
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-white overflow-hidden">
      <div className="border-b border-slate-100 px-8 py-5 flex justify-between items-center bg-white/80 backdrop-blur-md sticky top-0 z-10">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight">{data.courseName}</h2>
          <div className="flex items-center space-x-3 mt-1.5">
            <span className={`px-2 py-0.5 ${data.isMaster ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'} text-[10px] font-black rounded-md uppercase tracking-wider`}>
              {data.isMaster ? 'Master Overview' : 'Lecture Summary'}
            </span>
            <span className="text-[10px] text-slate-400 font-bold tracking-widest">• {data.pages.length} Slides</span>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={exportToWord}
            className="inline-flex items-center px-6 py-3 bg-slate-900 hover:bg-black text-white text-xs font-black rounded-2xl transition-all shadow-lg active:scale-95 group"
          >
            <svg className="w-4 h-4 mr-2 group-hover:translate-y-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Download Word Doc
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-10 lg:p-20 scroll-smooth bg-white">
        <div className="max-w-4xl mx-auto">
           <div ref={containerRef} className="markdown-content prose prose-slate lg:prose-xl prose-headings:text-slate-900">
              {/* Dynamically Rendered Content */}
           </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Basic Markdown to HTML converter with LaTeX support.
 */
function convertMarkdownToHtml(md: string): string {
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

  let html = protectedMd
    .replace(/^# (.*$)/gim, '<h1>$1</h1>')
    .replace(/^## (.*$)/gim, '<h2>$1</h2>')
    .replace(/^### (.*$)/gim, '<h3>$1</h3>')
    .replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/gim, '<em>$1</em>')
    .replace(/\n\n/gim, '</p><p>')
    .replace(/^\* (.*$)/gim, '<li>$1</li>');

  html = html.replace(/(<li>.*<\/li>)/gs, '<ul>$1</ul>');

  Object.keys(mathMap).forEach(id => {
    const { formula, isDisplay } = mathMap[id];
    const escapedFormula = formula.replace(/"/g, '&quot;');
    const replacement = isDisplay 
      ? `<div class="math-tex math-display" data-formula="${escapedFormula}"></div>`
      : `<span class="math-tex math-inline" data-formula="${escapedFormula}"></span>`;
    html = html.replace(id, replacement);
  });

  return `<div>${html}</div>`;
}

export default SummaryView;