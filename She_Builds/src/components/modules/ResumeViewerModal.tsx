import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  FileText,
  Download,
  ExternalLink,
  X,
  Loader2,
  FileX,
  Upload,
  RefreshCw
} from 'lucide-react';

interface ResumeViewerModalProps {
  resumeUrl: string | null | undefined;
  fileName: string;
  facultyName?: string;
  onClose: () => void;
  onUploadResume?: () => void;
}

export const ResumeViewerModal: React.FC<ResumeViewerModalProps> = ({
  resumeUrl,
  fileName,
  facultyName,
  onClose,
  onUploadResume
}) => {
  const isValidUrl = Boolean(
    resumeUrl &&
    typeof resumeUrl === 'string' &&
    resumeUrl.trim().length > 0 &&
    resumeUrl !== 'null' &&
    resumeUrl !== 'undefined'
  );

  const [isLoading, setIsLoading] = useState<boolean>(isValidUrl);
  const [hasError, setHasError] = useState<boolean>(!isValidUrl);
  const [retryKey, setRetryKey] = useState<number>(0);

  const displayUrl = React.useMemo(() => {
    if (!isValidUrl || !resumeUrl) return '';
    if (resumeUrl.startsWith('data:') || resumeUrl.includes('supabase.co') || resumeUrl.startsWith('blob:')) {
      return resumeUrl;
    }
    return `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(resumeUrl)}`;
  }, [resumeUrl, isValidUrl]);

  // Handle browser back button (popstate)
  useEffect(() => {
    // Push history state so browser back button closes viewer instead of navigating away
    const stateId = `resume_modal_${Date.now()}`;
    window.history.pushState({ resumeModal: stateId }, '');

    const handlePopState = () => {
      onClose();
    };

    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('popstate', handlePopState);
      // Clean up history entry if modal unmounts via button click
      if (window.history.state && window.history.state.resumeModal === stateId) {
        try {
          window.history.back();
        } catch {
          // ignore
        }
      }
    };
  }, [onClose]);

  const handleClose = () => {
    // Call onClose directly to guarantee closing the modal without being stuck
    onClose();
  };

  const handleRetry = () => {
    if (!isValidUrl) return;
    setHasError(false);
    setIsLoading(true);
    setRetryKey(prev => prev + 1);
  };

  // Safe timer fallback if iframe loading stalls
  useEffect(() => {
    if (isLoading && isValidUrl) {
      const timer = setTimeout(() => {
        // If iframe hasn't loaded in 8 seconds, transition out of full spinner
        // so user isn't stuck waiting forever, but iframe may still load
        setIsLoading(false);
      }, 8000);
      return () => clearTimeout(timer);
    }
  }, [isLoading, isValidUrl, retryKey]);

  return (
    <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-5">
      <div className="bg-white rounded-3xl max-w-5xl w-full h-[90vh] flex flex-col overflow-hidden shadow-2xl border-2 border-slate-200 animate-in fade-in zoom-in-95 duration-200">
        
        {/* TOP NAVIGATION BAR */}
        <div className="p-3.5 sm:p-4 bg-[#003366] text-white flex flex-wrap items-center justify-between border-b-4 border-amber-500 gap-3">
          
          {/* Left: Back & Title */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={handleClose}
              className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors border border-white/10 shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>

            <div className="flex items-center gap-2 truncate">
              <FileText className="w-5 h-5 text-amber-400 shrink-0" />
              <div className="truncate">
                <h3 className="font-black text-xs sm:text-sm text-white truncate">
                  Resume Preview
                </h3>
                {facultyName && (
                  <p className="text-[11px] text-amber-300 font-medium truncate">
                    {facultyName} • {fileName}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Right: Actions (Download, Open in New Tab, Close X) */}
          <div className="flex items-center gap-2 shrink-0">
            {isValidUrl && !hasError && (
              <>
                <a
                  href={resumeUrl!}
                  download={fileName}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl text-xs font-black flex items-center gap-1.5 shadow-sm transition-all"
                  title="Download PDF Resume"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Download</span>
                </a>

                <a
                  href={resumeUrl!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors border border-white/10"
                  title="Open PDF in New Browser Tab"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-amber-300" />
                  <span className="hidden sm:inline">Open in New Tab</span>
                </a>
              </>
            )}

            <button
              type="button"
              onClick={handleClose}
              className="p-1.5 text-slate-300 hover:text-white hover:bg-white/10 rounded-xl transition-colors ml-1"
              title="Close Resume Viewer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* CONTENT DISPLAY / VIEWER BODY */}
        <div className="flex-1 bg-slate-100 p-3 sm:p-4 overflow-hidden relative flex flex-col items-center justify-center">
          
          {/* STATE 1: ERROR / NOT AVAILABLE STATE */}
          {hasError || !isValidUrl ? (
            <div className="max-w-md w-full bg-white p-8 rounded-3xl border-2 border-slate-200 shadow-xl text-center space-y-4 my-auto">
              <div className="w-16 h-16 bg-red-100 text-red-600 rounded-3xl flex items-center justify-center mx-auto border-2 border-red-200 shadow-sm">
                <FileX className="w-8 h-8" />
              </div>

              <div>
                <h4 className="text-xl font-black text-slate-900 flex items-center justify-center gap-2">
                  📄 Resume Not Available
                </h4>
                <p className="text-xs text-slate-600 mt-2 font-medium leading-relaxed">
                  This faculty member has not uploaded a resume yet or the file could not be loaded.
                </p>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={handleClose}
                  className="w-full sm:w-auto px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors border border-slate-300"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back
                </button>

                {onUploadResume && (
                  <button
                    type="button"
                    onClick={() => {
                      handleClose();
                      onUploadResume();
                    }}
                    className="w-full sm:w-auto px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl text-xs font-black flex items-center justify-center gap-2 shadow-md transition-all"
                  >
                    <Upload className="w-4 h-4" />
                    Upload Resume
                  </button>
                )}

                {isValidUrl && (
                  <button
                    type="button"
                    onClick={handleRetry}
                    className="w-full sm:w-auto px-5 py-2.5 bg-[#003366] hover:bg-[#002244] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Retry
                  </button>
                )}
              </div>
            </div>
          ) : (
            /* STATE 2: VALID PDF DISPLAY WITH LOADING OVERLAY */
            <div className="w-full h-full relative flex flex-col">
              
              {/* LOADING SPINNER OVERLAY */}
              {isLoading && (
                <div className="absolute inset-0 bg-white/90 backdrop-blur-xs z-10 flex flex-col items-center justify-center gap-3 rounded-2xl">
                  <Loader2 className="w-10 h-10 text-[#003366] animate-spin" />
                  <div className="text-center">
                    <p className="text-sm font-black text-slate-900">Loading Resume...</p>
                    <p className="text-xs text-slate-500 font-medium mt-0.5">Fetching PDF document from Supabase Storage</p>
                  </div>
                </div>
              )}

              {/* IFRAME FOR PDF DISPLAY */}
              <iframe
                key={retryKey}
                src={displayUrl}
                title={`Faculty Resume - ${fileName}`}
                onLoad={() => setIsLoading(false)}
                onError={() => {
                  setIsLoading(false);
                  setHasError(true);
                }}
                className="w-full h-full rounded-2xl border-2 border-slate-300 bg-white shadow-inner"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
