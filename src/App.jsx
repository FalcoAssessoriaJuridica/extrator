import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Download, 
  Table as TableIcon, 
  Copy, 
  Trash2, 
  ChevronRight,
  ShieldCheck,
  Zap,
  Layers
} from 'lucide-react';
import { saveAs } from 'file-saver';
import * as XLSX from 'xlsx';
import Papa from 'papaparse';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import logo from './assets/logo.png';

const ExtractorApp = () => {
  const [rawText, setRawText] = useState('');
  const [data, setData] = useState([]);
  const [headers, setHeaders] = useState([]);
  const [isParsing, setIsParsing] = useState(false);

  // Smart Parsing Logic
  useEffect(() => {
    if (!rawText.trim()) {
      setData([]);
      setHeaders([]);
      return;
    }

    setIsParsing(true);
    const timer = setTimeout(() => {
      const lines = rawText.trim().split(/\r?\n/);
      if (lines.length === 0) return;

      // Try delimiters: Tab, Semicolon, Comma
      const delimiters = ['\t', ';', ','];
      let bestDelimiter = '\t';
      let maxCols = 0;

      delimiters.forEach(d => {
        const cols = lines[0].split(d).length;
        if (cols > maxCols) {
          maxCols = cols;
          bestDelimiter = d;
        }
      });

      const parsed = lines.map(line => line.split(bestDelimiter).map(cell => cell.trim()));
      
      // Assume first line is header if it has letters and no numbers (simple heuristic)
      // or just assume first line is header for now.
      setHeaders(parsed[0]);
      setData(parsed.slice(1));
      setIsParsing(false);
    }, 300);

    return () => clearTimeout(timer);
  }, [rawText]);

  const handleExportCSV = () => {
    const csv = Papa.unparse([headers, ...data]);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    saveAs(blob, 'relatorio_extraido.csv');
  };

  const handleExportExcel = () => {
    const ws = XLSX.utils.aoa_to_sheet([headers, ...data]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Extração");
    XLSX.writeFile(wb, "relatorio_extraido.xlsx");
  };

  const handleExportPDF = async () => {
    const element = document.getElementById('preview-table');
    const canvas = await html2canvas(element, {
      backgroundColor: '#09090b',
      scale: 2
    });
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
    
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save("relatorio_extraido.pdf");
  };

  const clearData = () => {
    setRawText('');
  };

  return (
    <div className="min-h-screen bg-app-bg text-main font-sans selection:bg-accent/30 selection:text-white">
      {/* Background Decor */}
      <div className="fixed top-0 right-0 w-1/2 h-1/2 bg-accent/5 blur-[120px] pointer-events-none rounded-full" />
      <div className="fixed bottom-0 left-0 w-1/3 h-1/3 bg-accent/5 blur-[100px] pointer-events-none rounded-full" />

      {/* Header */}
      <header className="sticky top-0 z-50 bg-app-bg/70 backdrop-blur-xl border-b border-panel-border px-8 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <img src={logo} alt="Falco Logo" className="h-10 transition-transform hover:scale-105" />
            <div className="h-8 w-px bg-panel-border" />
            <h1 className="text-xl font-black text-accent tracking-tighter uppercase italic">
              Extrator Pro
            </h1>
          </div>
          <div className="hidden md:flex items-center gap-6 text-[10px] uppercase tracking-[0.2em] font-bold text-muted-text">
            <span className="flex items-center gap-2"><ShieldCheck size={14} className="text-accent" /> Seguro</span>
            <span className="flex items-center gap-2"><Zap size={14} className="text-accent" /> Rápido</span>
            <span className="flex items-center gap-2"><Layers size={14} className="text-accent" /> Preciso</span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-8 py-12 space-y-12">
        {/* Hero Section */}
        <section className="text-center space-y-4 animate-fade-in">
          <h2 className="text-5xl md:text-7xl font-black tracking-tight leading-none">
            Transforme <span className="text-gold-gradient italic">Dados Brutos</span> em<br />
            Relatórios <span className="underline decoration-accent/30 decoration-8 underline-offset-8">Profissionais</span>.
          </h2>
          <p className="text-muted-text max-w-2xl mx-auto text-lg">
            A ferramenta definitiva para consultores e advogados que precisam extrair informações de bancos de dados legados ou tabelas sem suporte a exportação.
          </p>
        </section>

        {/* Action Area */}
        <div className="grid md:grid-cols-2 gap-8 items-start">
          {/* Input Panel */}
          <div className="glass-panel p-6 rounded-3xl space-y-4 animate-fade-in delay-100">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold uppercase tracking-widest text-accent flex items-center gap-2">
                <Copy size={16} /> Área de Entrada
              </h3>
              <button 
                onClick={clearData}
                className="p-2 text-muted-text hover:text-red-400 transition-colors"
                title="Limpar tudo"
              >
                <Trash2 size={18} />
              </button>
            </div>
            <textarea
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="Cole aqui os dados copiados (Tabelas do Excel, SQL, PDF...)"
              className="w-full h-96 bg-input-bg border border-input-border rounded-2xl p-6 text-sm focus:outline-none focus:border-accent/50 transition-all font-mono leading-relaxed"
            />
            <div className="flex items-center gap-2 text-[10px] text-muted-text uppercase font-bold tracking-widest px-2">
              <ChevronRight size={12} className="text-accent" /> 
              Detectando padrões automaticamente...
            </div>
          </div>

          {/* Controls & Features */}
          <div className="space-y-6 animate-fade-in delay-200">
            <div className="glass-panel p-8 rounded-3xl space-y-6">
              <h3 className="text-xl font-bold italic">Ações de Exportação</h3>
              <div className="grid grid-cols-1 gap-4">
                <button 
                  onClick={handleExportPDF}
                  disabled={data.length === 0}
                  className="flex items-center justify-between group p-4 bg-accent/10 border border-accent/20 rounded-2xl hover:bg-accent/20 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-accent text-zinc-950 rounded-xl group-hover:scale-110 transition-transform">
                      <FileText size={20} />
                    </div>
                    <div className="text-left">
                      <div className="font-bold text-accent">Exportar em PDF</div>
                      <div className="text-[10px] text-muted-text uppercase tracking-widest">Relatório Visual Premium</div>
                    </div>
                  </div>
                  <Download size={20} className="text-accent" />
                </button>

                <button 
                  onClick={handleExportExcel}
                  disabled={data.length === 0}
                  className="flex items-center justify-between group p-4 bg-green-500/5 border border-green-500/10 rounded-2xl hover:bg-green-500/10 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-green-500 text-zinc-950 rounded-xl group-hover:scale-110 transition-transform">
                      <TableIcon size={20} />
                    </div>
                    <div className="text-left">
                      <div className="font-bold text-green-500">Exportar Excel</div>
                      <div className="text-[10px] text-muted-text uppercase tracking-widest">Planilha XLSX nativa</div>
                    </div>
                  </div>
                  <Download size={20} className="text-green-500" />
                </button>

                <button 
                  onClick={handleExportCSV}
                  disabled={data.length === 0}
                  className="flex items-center justify-between group p-4 bg-zinc-100/5 border border-zinc-100/10 rounded-2xl hover:bg-zinc-100/10 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-zinc-100 text-zinc-950 rounded-xl group-hover:scale-110 transition-transform">
                      <FileText size={20} />
                    </div>
                    <div className="text-left">
                      <div className="font-bold text-zinc-100">Exportar CSV</div>
                      <div className="text-[10px] text-muted-text uppercase tracking-widest">Universal Data Format</div>
                    </div>
                  </div>
                  <Download size={20} className="text-zinc-100" />
                </button>
              </div>
            </div>

            <div className="p-8 border border-panel-border rounded-3xl bg-zinc-900/40 space-y-4">
              <h4 className="text-xs font-black uppercase tracking-widest text-accent/50">Como funciona</h4>
              <ul className="space-y-3 text-sm text-muted-text">
                <li className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-accent/20 flex items-center justify-center text-[10px] text-accent font-bold mt-0.5">1</div>
                  <span>Copie os dados de qualquer fonte (PJe, ESAJ, Excel, PDF).</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-accent/20 flex items-center justify-center text-[10px] text-accent font-bold mt-0.5">2</div>
                  <span>Cole na área de entrada ao lado. O sistema detecta colunas automaticamente.</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-accent/20 flex items-center justify-center text-[10px] text-accent font-bold mt-0.5">3</div>
                  <span>Revise os dados na prévia abaixo e escolha o formato desejado.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Preview Area */}
        {data.length > 0 && (
          <section className="space-y-6 animate-fade-in delay-300">
            <div className="flex items-center justify-between px-2">
              <h3 className="text-2xl font-black tracking-tighter uppercase italic">
                Prévia dos Dados <span className="text-accent ml-2 text-sm not-italic font-bold">({data.length} linhas detectadas)</span>
              </h3>
            </div>
            
            <div id="preview-table" className="glass-panel overflow-hidden rounded-3xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-accent/10 border-b border-panel-border">
                      {headers.map((h, i) => (
                        <th key={i} className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-accent">
                          {h || `Coluna ${i + 1}`}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {data.map((row, i) => (
                      <tr key={i} className="border-b border-panel-border/30 hover:bg-white/5 transition-colors">
                        {row.map((cell, j) => (
                          <td key={j} className="px-6 py-4 text-xs font-medium text-main">
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="px-8 py-12 bg-zinc-950 flex flex-col items-center justify-center space-y-4 border-t border-panel-border">
                <img src={logo} alt="Falco logo" className="h-8 opacity-30 grayscale" />
                <p className="text-[10px] uppercase tracking-[0.3em] font-bold text-muted-text/30 italic">
                  Relatório gerado via Falco CRM © 2026
                </p>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="py-12 border-t border-panel-border relative z-10 text-center space-y-4">
        <p className="text-xs text-muted-text font-bold uppercase tracking-widest">
          Desenvolvido com excelência por Falco Assessoria Jurídica
        </p>
        <div className="flex items-center justify-center gap-4 text-accent/30">
          <ChevronRight size={14} />
          <span className="text-[10px] font-black uppercase tracking-tighter italic">Privacidade Garantida • Processamento Local</span>
          <ChevronRight size={14} className="rotate-180" />
        </div>
      </footer>
    </div>
  );
};

export default ExtractorApp;
