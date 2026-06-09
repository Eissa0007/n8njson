import React from 'react';
import { motion } from 'motion/react';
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
  CheckCircle 
} from 'lucide-react';

interface ClipperWorkspaceProps {
  pastedText: string;
  setPastedText: (text: string) => void;
  clipperMode: 'general' | 'tasks';
  setClipperMode: (mode: 'general' | 'tasks') => void;
  isParsing: boolean;
  parsingStatus: string;
  parsedResult: any;
  n8nWebhookUrl: string;
  setN8nWebhookUrl: (url: string) => void;
  isSendingToN8n: boolean;
  n8nSendResult: any;
  n8nCopied: boolean;
  setN8nCopied: (copied: boolean) => void;
  importFeedback: string;
  handleParseText: () => void;
  handleSendToN8n: () => void;
  handleDownloadJson: () => void;
  handleImportTasks: () => void;
}

export const ClipperWorkspace: React.FC<ClipperWorkspaceProps> = ({
  pastedText,
  setPastedText,
  clipperMode,
  setClipperMode,
  isParsing,
  parsingStatus,
  parsedResult,
  n8nWebhookUrl,
  setN8nWebhookUrl,
  isSendingToN8n,
  n8nSendResult,
  n8nCopied,
  setN8nCopied,
  importFeedback,
  handleParseText,
  handleSendToN8n,
  handleDownloadJson,
  handleImportTasks
}) => {

  // Auto detect if the current pasted text is actually a pure JSON string
  const isDirectJson = React.useMemo(() => {
    const trimmed = pastedText.trim();
    return (trimmed.startsWith('{') && trimmed.endsWith('}')) || (trimmed.startsWith('[') && trimmed.endsWith(']'));
  }, [pastedText]);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
      
      {/* INPUT COLUMN (Left Column) */}
      <div className="xl:col-span-6 space-y-6">
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 md:p-8 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-650 shrink-0">
              <Clipboard className="w-5 h-5 text-indigo-600" />
            </div>
            <div className="text-left">
              <h3 className="font-black text-lg text-slate-900 leading-tight">حقل إدخال ومُعالجة النصوص والبيانات</h3>
              <p className="text-[11px] text-slate-400 font-bold mt-0.5">الصق أي محتوى عشوائي، أو كود JSON الخاص بالـ Nodes مباشرة</p>
            </div>
          </div>

          <textarea
            id="clipper-textarea"
            rows={10}
            value={pastedText}
            onChange={(e) => setPastedText(e.target.value)}
            placeholder="مثال: الصق هنا نصوص المواعيد، سجلات تذاكر الـ APIs، أو مباشرة كود الـ JSON التابع لخادم n8n..."
            className="w-full p-4 rounded-2xl border border-slate-200 focus:outline-none focus:ring-4 focus:ring-indigo-100 transition-all font-sans text-sm resize-none bg-slate-50/50 min-h-[220px]"
          />

          {isDirectJson && (
            <div className="mt-3 bg-emerald-50 text-emerald-800 text-[11px] font-bold py-2.5 px-4 rounded-xl border border-emerald-100 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>تم التعرف التلقائي على كود الـ JSON! سيتم عرضه وحفظه وتمريره إلى n8n فوراً دون استهلاك الذكاء الاصطناعي.</span>
            </div>
          )}

          {/* Settings Section */}
          <div className="mt-6 text-left">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-3">نمط الصياغة المطلوب بالذكاء الاصطناعي</label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setClipperMode('general')}
                className={`p-4 rounded-2xl border text-left cursor-pointer transition flex flex-col justify-between h-36 ${
                  clipperMode === 'general'
                    ? 'border-indigo-600 bg-indigo-50/20 ring-2 ring-indigo-500/10'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-xl">📋</span>
                  {clipperMode === 'general' && <Check className="w-4 h-4 text-indigo-600" />}
                </div>
                <div>
                  <h4 className="font-black text-sm text-slate-900">بيانات كشفية كاملة</h4>
                  <p className="text-[9px] text-slate-400 mt-1 leading-snug">تحويل المحتوى لملخص منظم وروابط مع تصنيف المفاتيح والقيم</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setClipperMode('tasks')}
                className={`p-4 rounded-2xl border text-left cursor-pointer transition flex flex-col justify-between h-36 relative ${
                  clipperMode === 'tasks'
                    ? 'border-indigo-600 bg-indigo-50/20 ring-2 ring-indigo-500/10'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-xl">⚡</span>
                  {clipperMode === 'tasks' && <Check className="w-4 h-4 text-indigo-600" />}
                </div>
                <div>
                  <h4 className="font-black text-sm text-slate-900">مخطط نودز n8n متكامل</h4>
                  <p className="text-[9px] text-slate-400 mt-1 leading-snug">صياغة وتوليد عقد (Nodes) وهياكل جاهزة للاستدعاء الفوري</p>
                </div>
              </button>
            </div>
          </div>

          {/* Action buttons */}
          <div className="mt-8 flex gap-4">
            <button
              id="btn-clipper-parse"
              onClick={handleParseText}
              disabled={isParsing || !pastedText.trim()}
              className={`flex-1 py-4 px-6 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition cursor-pointer ${
                isParsing || !pastedText.trim()
                  ? 'bg-slate-100 text-slate-400 border border-slate-250 cursor-not-allowed'
                  : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-xl shadow-indigo-100'
              }`}
            >
              {isParsing ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>جاري التحليل والتنسيق...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-300 fill-amber-300" />
                  <span>{isDirectJson ? 'تأكيد وتنقية الـ JSON مباشرة' : 'تحويل بواسطة الذكاء الاصطناعي'}</span>
                </>
              )}
            </button>

            {pastedText && (
              <button
                type="button"
                onClick={() => setPastedText('')}
                className="p-4 border border-slate-200 hover:bg-slate-100 rounded-2xl text-slate-400 hover:text-slate-600 transition cursor-pointer"
                title="تفريغ النص"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {isParsing && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100/40 text-center"
            >
              <p className="text-xs font-bold text-indigo-600 animate-pulse">{parsingStatus || 'جاري المعالجة الحية...'}</p>
            </motion.div>
          )}
        </div>

        {/* N8N LINK AND SEND ROUTING */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 md:p-8 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-2xl bg-orange-50 flex items-center justify-center text-orange-600 shrink-0">
              <Workflow className="w-5 h-5 animate-pulse" />
            </div>
            <div className="text-left">
              <h3 className="font-black text-lg text-slate-900 leading-tight">بث فوري لسيناريوهات n8n</h3>
              <p className="text-[11px] text-slate-400 font-bold mt-0.5">أرسل ملف الجيسون الناتج مباشرة إلى عنوان الـ Webhook الخاص بك</p>
            </div>
          </div>

          <div className="space-y-4 text-left">
            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">عنوان بوابة n8n (Webhook URL)</label>
              <input
                id="n8n-webhook-url"
                type="url"
                placeholder="https://primary-production.yourdomain.com/webhook/..."
                value={n8nWebhookUrl}
                onChange={(e) => setN8nWebhookUrl(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-4 focus:ring-indigo-100 font-mono text-xs transition bg-white"
              />
            </div>

            <button
              id="btn-send-to-n8n"
              onClick={handleSendToN8n}
              disabled={isSendingToN8n || !parsedResult || !n8nWebhookUrl.trim()}
              className={`w-full py-3.5 px-6 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition cursor-pointer ${
                isSendingToN8n || !parsedResult || !n8nWebhookUrl.trim()
                  ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                  : 'bg-orange-500 hover:bg-orange-600 text-white shadow-xl shadow-orange-100'
              }`}
            >
              {isSendingToN8n ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>جاري الإرسال للبوابة...</span>
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4 text-orange-100" />
                  <span>إرسال البيانات إلى n8n الآن 🚀</span>
                </>
              )}
            </button>
          </div>

          {n8nSendResult && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`mt-4 p-4 rounded-2xl border text-left font-mono text-xs overflow-x-auto max-h-48 ${
                n8nSendResult.error 
                  ? 'bg-rose-50 border-rose-200 text-rose-700' 
                  : 'bg-emerald-50 border-emerald-250 text-slate-700'
              }`}
            >
              {n8nSendResult.error ? (
                <div>
                  <p className="font-bold text-rose-800 mb-1">❌ عطل فني في الإرسال:</p>
                  <p className="text-[10px]">{n8nSendResult.error}</p>
                </div>
              ) : (
                <div>
                  <p className="font-bold text-emerald-800 mb-1.5 text-left">🚀 تم البث وتأكيد التوصيل (Success):</p>
                  <div className="grid grid-cols-2 gap-2 text-[10px] border-b border-emerald-100/60 pb-1.5 mb-1.5 font-bold text-emerald-950 text-left">
                    <div>الدالة: {n8nSendResult.status} {n8nSendResult.statusText}</div>
                    <div>زمن الاستجابة: {n8nSendResult.durationMs}ms</div>
                  </div>
                  <div className="text-left">
                    <p className="font-bold underline text-[10px] text-emerald-990">إستجابة خادم n8n المستلمة:</p>
                    <pre className="text-[10px] mt-1 bg-white/65 p-2 rounded border border-emerald-200/40 whitespace-normal text-slate-850">{n8nSendResult.responseBody}</pre>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </div>
      </div>

      {/* OUTPUT COLUMN (Right Column) */}
      <div className="xl:col-span-6 space-y-6">
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 md:p-8 shadow-sm flex flex-col min-h-[550px]">
          <div className="flex items-center justify-between mb-6 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-teal-50 flex items-center justify-center text-teal-650 shrink-0">
                <FileJson className="w-5 h-5 text-teal-600 animate-pulse" />
              </div>
              <div className="text-right">
                <h3 className="font-black text-lg text-slate-900 leading-none">مخرجات ملف الـ JSON المنسق</h3>
                <p className="text-[10px] text-slate-400 font-bold mt-1.5">معاينة وتنزيل ملف جيسون الناتج فوراً بصيغة العقد (Nodes) الصافية</p>
              </div>
            </div>

            {parsedResult && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(JSON.stringify(parsedResult, null, 2));
                    setN8nCopied(true);
                    setTimeout(() => setN8nCopied(false), 2000);
                  }}
                  className="p-2.5 border border-slate-200 hover:bg-slate-50 rounded-xl text-slate-500 hover:text-slate-850 transition cursor-pointer"
                  title="نسخ ملف جيسون"
                >
                  {n8nCopied ? <CheckCircle2 className="w-4.5 h-4.5 text-emerald-500" /> : <Copy className="w-4.5 h-4.5" />}
                </button>

                <button
                  type="button"
                  onClick={handleDownloadJson}
                  className="p-2.5 bg-indigo-50 border border-indigo-100 text-indigo-600 hover:bg-indigo-100 hover:text-indigo-800 rounded-xl transition cursor-pointer flex items-center gap-1 text-[11px] font-black"
                  title="تحميل ملف جيسون كامل"
                >
                  <ArrowDownToLine className="w-4 h-4" />
                  <span>تنزيل الملف</span>
                </button>
              </div>
            )}
          </div>

          {parsedResult ? (
            <div className="flex-grow flex flex-col justify-between">
              <div className="bg-slate-900 p-6 rounded-2xl font-mono text-[11px] text-emerald-400 overflow-x-auto max-h-[500px] shadow-inner select-all leading-relaxed text-left border border-slate-950">
                <pre>{JSON.stringify(parsedResult, null, 2)}</pre>
              </div>

              <div className="mt-6 border-t border-slate-100 pt-6 flex flex-col gap-3">
                <button
                  onClick={handleDownloadJson}
                  className="w-full py-4 bg-emerald-500 hover:bg-emerald-600 text-white font-black text-xs uppercase tracking-widest rounded-2xl shadow-xl shadow-emerald-100 cursor-pointer flex items-center justify-center gap-2 transition"
                >
                  <ArrowDownToLine className="w-5 h-5 text-emerald-100" />
                  <span>تحميل كملف جيسون حُر لاستيراده في n8n (.json)</span>
                </button>

                {importFeedback && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 bg-emerald-50 border border-emerald-105 text-emerald-800 text-xs font-bold rounded-xl text-center"
                  >
                    {importFeedback}
                  </motion.div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex-grow flex flex-col items-center justify-center text-center p-12 my-auto">
              <div className="w-16 h-16 bg-slate-50 border border-slate-200/50 rounded-2xl flex items-center justify-center mb-4 text-slate-400 animate-pulse">
                <FileJson className="w-8 h-8 text-indigo-400" />
              </div>
              <h4 className="font-black text-slate-500 text-base">الملف فارغ حالياً</h4>
              <p className="text-xs text-slate-400 max-w-sm mt-3 leading-relaxed">
                اكتب أو الصق نصاً في المربع المقابل، ثم اضغط على زر التحويل بالأعلى، أو قم بوضع كود JSON للمصادقة وتفعيل الملف مباشرة.
              </p>
            </div>
          )}
        </div>
      </div>

    </div>
  );
};
