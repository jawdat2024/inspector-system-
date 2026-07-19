import React, { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useStore } from '../store';
import { getScoreRating } from '../utils';
import { Printer, Download, Share2, ArrowLeft, Loader2 } from 'lucide-react';
import domtoimage from 'dom-to-image-more';
import jsPDF from 'jspdf';

export default function ReportPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { inspections, isLoadingInspections } = useStore();
  const [isGenerating, setIsGenerating] = useState(false);
  const [cachedPdfBlob, setCachedPdfBlob] = useState<Blob | null>(null);
  const [cachedPdf, setCachedPdf] = useState<jsPDF | null>(null);
  const reportRef = useRef<HTMLDivElement>(null);

  const inspection = inspections.find(i => i.id === id);

  useEffect(() => {
    if (!inspection) return;
    
    let isMounted = true;
    const generateInBackground = async () => {
      try {
        await new Promise(resolve => setTimeout(resolve, 500)); // Wait for render
        if (!reportRef.current || !isMounted) return;
        
        const scale = 2;
        const node = reportRef.current;
        
        const imgData = await domtoimage.toPng(node, {
          bgcolor: '#ffffff',
          width: node.clientWidth * scale,
          height: node.clientHeight * scale,
          style: {
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
            width: `${node.clientWidth}px`,
            height: `${node.clientHeight}px`,
          }
        });
        
        const pdf = new jsPDF('p', 'mm', 'a4');
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (node.clientHeight * pdfWidth) / node.clientWidth;
        
        let heightLeft = pdfHeight;
        let position = 0;
        const pageHeight = 297;

        pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight);
        heightLeft -= pageHeight;

        while (heightLeft > 0) {
          position = heightLeft - pdfHeight;
          pdf.addPage();
          pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight);
          heightLeft -= pageHeight;
        }
        
        if (isMounted) {
          setCachedPdf(pdf);
          setCachedPdfBlob(pdf.output('blob'));
        }
      } catch (error) {
        console.error('Background PDF generation failed:', error);
      }
    };
    
    generateInBackground();
    
    return () => {
      isMounted = false;
    };
  }, [inspection]);

  if (isLoadingInspections) {
    return (
      <div className="flex flex-col gap-8 h-full max-w-7xl mx-auto w-full items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
        <div className="text-zinc-500 text-xs uppercase tracking-widest mt-4">Loading Report...</div>
      </div>
    );
  }

  if (!inspection) {
    return (
      <div className="text-center py-24">
        <h2 className="text-2xl font-light mb-4 tracking-tight">Inspection not found</h2>
        <Link to="/" className="text-zinc-500 hover:text-white transition-colors uppercase tracking-widest text-xs">Return to Dashboard</Link>
      </div>
    );
  }

  const rating = getScoreRating(inspection.overallScore || 0);

  const generatePDF = async () => {
    if (cachedPdf) return cachedPdf;
    if (!reportRef.current || !inspection) return null;
    
    try {
      setIsGenerating(true);
      await new Promise(resolve => setTimeout(resolve, 100));
      
      const scale = 2;
      const node = reportRef.current;
      
      const imgData = await domtoimage.toPng(node, {
        bgcolor: '#ffffff',
        width: node.clientWidth * scale,
        height: node.clientHeight * scale,
        style: {
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
          width: `${node.clientWidth}px`,
          height: `${node.clientHeight}px`,
        }
      });
      
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (node.clientHeight * pdfWidth) / node.clientWidth;
      
      let heightLeft = pdfHeight;
      let position = 0;
      const pageHeight = 297;

      pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight);
      heightLeft -= pageHeight;

      while (heightLeft > 0) {
        position = heightLeft - pdfHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight);
        heightLeft -= pageHeight;
      }
      
      setCachedPdf(pdf);
      setCachedPdfBlob(pdf.output('blob'));
      return pdf;
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Unable to generate the report. Please try again.');
      return null;
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = async () => {
    if (isGenerating) return;
    const pdf = await generatePDF();
    if (pdf && inspection) {
      const filename = `Inspection_${inspection.branchName.replace(/\s+/g, '_')}_${inspection.date}.pdf`;
      pdf.save(filename);
      alert('Inspection PDF downloaded successfully.');
    }
  };

  const handleShare = async () => {
    if (isGenerating) return;
    
    const filename = `Inspection_${inspection.branchName.replace(/\s+/g, '_')}_${inspection.date}.pdf`;
    const shareTitle = `Cartel Inspection Report — ${inspection.branchName} — ${inspection.date}`;
    const shareText = `Branch: ${inspection.branchName}\nInspector: ${inspection.inspectorName}\nScore: ${inspection.overallScore}%\n\nView Report: ${window.location.href}`;
    
    let fileToShare: File | null = null;
    if (cachedPdfBlob) {
      fileToShare = new File([cachedPdfBlob], filename, { type: 'application/pdf' });
    }

    const canShareFiles = fileToShare && navigator.canShare && navigator.canShare({ files: [fileToShare] });

    if (canShareFiles && fileToShare) {
      try {
        await navigator.share({
          files: [fileToShare],
          title: shareTitle,
          text: shareText,
        });
        return; // Success sharing file
      } catch (error: any) {
        if (error.name === 'AbortError') return; // User cancelled
        console.error('Error sharing file:', error);
        // Fallthrough to link share if file share fails
      }
    }
    
    // Fallback 1: Share Link via Web Share API
    if (navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareText,
        });
        return; // Success sharing link
      } catch (error: any) {
        if (error.name === 'AbortError') return; // User cancelled
        console.error('Error sharing link:', error);
        // Fallthrough to clipboard copy
      }
    }

    // Fallback 2: Copy to Clipboard
    try {
      await navigator.clipboard.writeText(window.location.href);
      alert('Report link copied to clipboard!');
    } catch (error) {
      console.error('Error copying to clipboard:', error);
      alert('Unable to copy link to clipboard.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-24 font-sans">
      <div className="flex items-center justify-between mb-8 print:hidden">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-zinc-500 hover:text-white transition-colors text-xs uppercase tracking-widest"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
        <div className="flex gap-4">
          <button 
            onClick={handleShare}
            disabled={isGenerating}
            className="p-4 bg-[#111111] border border-white/5 text-zinc-400 hover:text-white rounded-[20px] transition-colors disabled:opacity-50" 
            title="Share"
          >
            {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Share2 className="w-4 h-4" />}
          </button>
          <button 
            onClick={() => window.print()} 
            disabled={isGenerating}
            className="p-4 bg-[#111111] border border-white/5 text-zinc-400 hover:text-white rounded-[20px] transition-colors disabled:opacity-50" 
            title="Print"
          >
            <Printer className="w-4 h-4" />
          </button>
          <button 
            onClick={handleDownload} 
            disabled={isGenerating}
            className="flex items-center gap-2 px-6 py-4 bg-white text-black text-xs uppercase tracking-[0.2em] font-bold rounded-[20px] hover:bg-zinc-200 transition-colors disabled:opacity-80"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Generating PDF...
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                Download PDF
              </>
            )}
          </button>
        </div>
      </div>

      <div ref={reportRef} className="bg-white text-black p-16 print:p-0">
        {/* Report Header */}
        <div className="flex justify-between items-start border-b border-black/10 pb-12 mb-12">
          <div>
            <div className="flex items-center gap-2 mb-6">
              <img src="https://iili.io/BkJL0du.png" alt="Cartel Coffee Roasters" className="h-10 object-contain invert" />
            </div>
            <h2 className="text-sm uppercase tracking-widest text-zinc-500">Official Inspection Report</h2>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2">Score</p>
            <p className="text-6xl font-light tracking-tighter">{inspection.overallScore}%</p>
            <p className="text-xs uppercase tracking-widest mt-2">{rating.text}</p>
          </div>
        </div>

        {/* Info Grid - Inspection Information */}
        <div className="mb-16">
          <h3 className="text-sm uppercase tracking-widest text-zinc-500 mb-6 border-b border-black/10 pb-2">Inspection Information</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div>
              <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2">Branch</p>
              <p className="font-medium text-sm">{inspection.branchName}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2">Date & Time</p>
              <p className="font-medium text-sm">{inspection.date} {inspection.time}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2">Inspector</p>
              <p className="font-medium text-sm">{inspection.inspectorName}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2">Supervisor</p>
              <p className="font-medium text-sm">{inspection.supervisorName}</p>
            </div>
          </div>
        </div>

        {/* Sections */}
        <div className="space-y-16">
          {inspection.sections.map(section => (
            <div key={section.id} className="break-inside-avoid">
              <h3 className="text-lg font-light tracking-tight border-b border-black/10 pb-4 mb-6">{section.title}</h3>
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="text-zinc-500 border-b border-black/5 text-[10px] uppercase tracking-widest">
                    <th className="py-4 w-1/3 font-normal">Item</th>
                    <th className="py-4 w-16 text-center font-normal">Rating</th>
                    <th className="py-4 font-normal">Comments & Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {section.items.map(item => (
                    <tr key={item.id} className="border-b border-black/5 last:border-0">
                      <td className="py-4 font-medium">{item.name}</td>
                      <td className="py-4 text-center font-mono">
                        {item.rating ? (
                          <span className={item.rating < 3 ? 'text-red-600' : 'text-black'}>{item.rating}/5</span>
                        ) : '-'}
                      </td>
                      <td className="py-4 text-zinc-600 italic text-xs">
                        {item.comment || <span className="text-zinc-300">No comments</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {section.imageUrl && (
                <div className="mt-6 border border-black/10 rounded-xl overflow-hidden max-w-sm">
                  <img src={section.imageUrl} alt={`${section.title} uploaded photo`} className="w-full h-auto object-cover" />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="mt-24 pt-8 border-t border-black/10 flex justify-between items-end text-xs">
          <div>
            <p className="text-zinc-400 uppercase tracking-widest text-[10px] mb-4">Inspector Signature</p>
            <div className="w-48 h-12 border-b border-black/20"></div>
            <p className="mt-4 font-medium">{inspection.inspectorName}</p>
          </div>
          <div className="text-right text-zinc-400 uppercase tracking-widest text-[10px]">
            Generated by CARTEL Inspection System
            <br />
            ID: {inspection.id}
          </div>
        </div>
      </div>
    </div>
  );
}
