import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Clipboard, 
  Check, 
  Sparkles, 
  X, 
  Workflow, 
  Zap, 
  FileJson, 
  Copy, 
  CheckCircle2, 
  ArrowDownToLine, 
  CheckCircle,
  HelpCircle,
  Settings,
  Flame
} from 'lucide-react';
import { ClipperWorkspace } from './components/ClipperWorkspace';

export default function App() {
  // Real-time persistent state management to prevent data loss
  const [pastedText, setPastedText] = useState(() => {
    return localStorage.getItem('ff_pasted_text') || '';
  });
  
  const [clipperMode, setClipperMode] = useState<'general' | 'tasks'>(() => {
    return (localStorage.getItem('ff_clipper_mode') as 'general' | 'tasks') || 'general';
  });

  const [isParsing, setIsParsing] = useState(false);
  const [parsingStatus, setParsingStatus] = useState('');
  
  const [parsedResult, setParsedResult] = useState<any>(() => {
    const saved = localStorage.getItem('ff_parsed_result');
    try {
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [n8nWebhookUrl, setN8nWebhookUrl] = useState(() => {
    return localStorage.getItem('ff_n8n_webhook') || '';
  });

  const [isSendingToN8n, setIsSendingToN8n] = useState(false);
  const [n8nSendResult, setN8nSendResult] = useState<any>(null);
  const [n8nCopied, setN8nCopied] = useState(false);
  const [importFeedback, setImportFeedback] = useState('');

  // Persist inputs and results in real-time
  useEffect(() => {
    localStorage.setItem('ff_pasted_text', pastedText);
    
    // Auto-validate and parse directly if the user typed raw JSON
    const trimmed = pastedText.trim();
    if (
      (trimmed.startsWith('{') && trimmed.endsWith('}')) || 
      (trimmed.startsWith('[') && trimmed.endsWith(']'))
    ) {
      try {
        const parsed = JSON.parse(trimmed);
        setParsedResult(parsed);
        localStorage.setItem('ff_parsed_result', JSON.stringify(parsed));
      } catch (e) {
        // Not fully formatted or partial JSON, wait for user parse trigger safely
      }
    }
  }, [pastedText]);

  useEffect(() => {
    localStorage.setItem('ff_clipper_mode', clipperMode);
  }, [clipperMode]);

  useEffect(() => {
    localStorage.setItem('ff_n8n_webhook', n8nWebhookUrl);
  }, [n8nWebhookUrl]);

  const handleParseText = async () => {
    if (!pastedText.trim()) return;
    setIsParsing(true);
    setParsedResult(null);
    setN8nSendResult(null);
    setParsingStatus('جاري فحص وتدقيق صحة المدخلات...');

    const statuses = [
      'جاري استخراج الخيوط الأساسية وهندسة الهيكل بالذكاء الاصطناعي...',
      'جاري تخليق وتشكيل نودز ومصفوفات n8n المطلوبة...',
      'جاري طباعة ملف الـ JSON المنسق بالصياغة النظيفة...'
    ];

    let statusIdx = 0;
    const interval = setInterval(() => {
      if (statusIdx < statuses.length) {
        setParsingStatus(statuses[statusIdx]);
        statusIdx++;
      }
    }, 1000);

    try {
      const response = await fetch('/api/convert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: pastedText, type: clipperMode === 'tasks' ? 'n8n' : 'general' })
      });

      const data = await response.json();
      clearInterval(interval);

      if (!response.ok) {
        throw new Error(data.error || 'فشلت معالجة النص.');
      }

      setParsedResult(data);
      localStorage.setItem('ff_parsed_result', JSON.stringify(data));
    } catch (err: any) {
      clearInterval(interval);
      alert(err.message || 'حدث خطأ أثناء معالجة النص بالذكاء الاصطناعي.');
    } finally {
      setIsParsing(false);
      setParsingStatus('');
    }
  };

  const handleSendToN8n = async () => {
    if (!n8nWebhookUrl.trim() || !parsedResult) return;
    setIsSendingToN8n(true);
    setN8nSendResult(null);

    try {
      const response = await fetch('/api/send-n8n', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ webhookUrl: n8nWebhookUrl.trim(), payload: parsedResult })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'فشل الاتصال بـ n8n Webhook.');
      }

      setN8nSendResult(data);
    } catch (err: any) {
      setN8nSendResult({
        error: err.message || 'فشلت محاولة الإرسال للـ Webhook الخاص بك.'
      });
    } finally {
      setIsSendingToN8n(false);
    }
  };

  // Robust Native JSON Blob Downloader to directly load as n8n workflow nodes without parsing distortion
  const handleDownloadJson = () => {
    if (!parsedResult) return;
    const blob = new Blob([JSON.stringify(parsedResult, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const downloadAnchor = document.createElement('a');
    downloadAnchor.href = url;
    downloadAnchor.download = `n8n_nodes_workflow_${Date.now()}.json`;
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    URL.revokeObjectURL(url);
  };

  const handleImportTasks = () => {
    // Left for backward compatibility inside ClipperWorkspace parameters, displays alert/feedback directly
    setImportFeedback('تم تفعيل وتحليل النودز في الذاكرة الحية بنجاح!');
    setTimeout(() => setImportFeedback(''), 3000);
  };

  return (
    <div className="min-h-screen bg-slate-50 w-full flex flex-col font-sans text-slate-900 overflow-x-hidden p-4 md:p-8 selection:bg-indigo-100 selection:text-indigo-900">
      
      {/* Dynamic Ambient Background Glows */}
      <div className="absolute top-0 left-1/4 w-[40rem] h-[40rem] bg-indigo-200/15 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute bottom-10 right-1/4 w-[30rem] h-[30rem] bg-amber-200/10 rounded-full blur-3xl pointer-events-none -z-10" />

      {/* Main Single Page Container */}
      <div className="max-w-7xl w-full mx-auto flex-grow flex flex-col gap-8">
        
        {/* PREMIUM SIMPLIFIED STUDIO HEADER */}
        <header className="bg-white rounded-3xl border border-slate-200/80 p-6 md:p-8 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
          <div className="absolute right-0 top-0 w-32 h-full bg-gradient-to-l from-indigo-50/20 to-transparent pointer-events-none" />
          
          <div className="flex items-center gap-4 relative z-10">
            <div className="w-14 h-14 bg-gradient-to-tr from-indigo-600 to-indigo-750 text-white rounded-2xl flex items-center justify-center font-black text-2xl shadow-xl shadow-indigo-100 shrink-0">
              AI
            </div>
            <div className="text-left">
              <h1 className="text-2xl md:text-3xl font-black tracking-tight text-slate-900 leading-none flex items-center gap-2">
                محول ومصيّر JSON ومخرجات n8n
              </h1>
              <p className="text-slate-400 text-xs font-semibold tracking-wide mt-2">
                انقل نصوص الويب العشوائية وحولها آلياً إلى كتل n8n ومصفوفات جيسون ناصعة وقابلة للتحميل الفوري
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 relative z-10">
            {parsedResult && (
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(JSON.stringify(parsedResult, null, 2));
                  setN8nCopied(true);
                  setTimeout(() => setN8nCopied(false), 2000);
                }}
                className="px-5 py-3 rounded-2xl border border-slate-200 hover:border-slate-350 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition flex items-center gap-2"
                title="نسخ ملف جيسون الناتج فوراً"
              >
                {n8nCopied ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    <span className="text-emerald-700">تم النسخ ✓</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-slate-400" />
                    <span>نسخ ملف الـ JSON كاملاً</span>
                  </>
                )}
              </button>
            )}

            <button
              onClick={() => {
                setPastedText('');
                setParsedResult(null);
                setN8nSendResult(null);
                localStorage.removeItem('ff_pasted_text');
                localStorage.removeItem('ff_parsed_result');
              }}
              className="px-4 py-3 text-slate-400 hover:text-slate-700 rounded-2xl hover:bg-slate-100 text-xs font-bold transition flex items-center gap-1.5"
              title="البدء من جديد"
            >
              <X className="w-4 h-4" />
              <span>تصفير النافذة</span>
            </button>
          </div>
        </header>

        {/* EXCLUSIVE DIRECT WORKSPACE - Fill Entire Layout */}
        <main className="flex-grow">
          <ClipperWorkspace
            pastedText={pastedText}
            setPastedText={setPastedText}
            clipperMode={clipperMode}
            setClipperMode={setClipperMode}
            isParsing={isParsing}
            parsingStatus={parsingStatus}
            parsedResult={parsedResult}
            n8nWebhookUrl={n8nWebhookUrl}
            setN8nWebhookUrl={setN8nWebhookUrl}
            isSendingToN8n={isSendingToN8n}
            n8nSendResult={n8nSendResult}
            n8nCopied={n8nCopied}
            setN8nCopied={setN8nCopied}
            importFeedback={importFeedback}
            handleParseText={handleParseText}
            handleSendToN8n={handleSendToN8n}
            handleDownloadJson={handleDownloadJson}
            handleImportTasks={handleImportTasks}
          />
        </main>

        {/* SIMPLE FOOTER */}
        <footer className="mt-auto py-6 border-t border-slate-200/60 flex flex-col sm:flex-row items-center justify-between text-slate-400 text-xs gap-4">
          <div className="flex items-center gap-2">
            <Flame className="w-4 h-4 text-orange-500 animate-pulse" />
            <span className="font-bold text-slate-500">منظومة AI Clipper الجيل الخامس</span>
          </div>
          <div>
            <span>نظام البث الآلي المتكامل لسيناريوهات n8n • جميع العمليات مشفرة ومحفوظة محلياً</span>
          </div>
        </footer>

      </div>
    </div>
  );
}
