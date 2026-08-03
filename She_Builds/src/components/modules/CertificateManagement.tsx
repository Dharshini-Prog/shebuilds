import React, { useState, useEffect } from 'react';
import { 
  Award, 
  Search, 
  CheckCircle2, 
  XCircle, 
  FileText, 
  QrCode, 
  ShieldCheck, 
  Send, 
  Eye, 
  Printer, 
  Download,
  Building2,
  Lock,
  ArrowLeft,
  X
} from 'lucide-react';
import { CertificateRequest, CertificateType } from '../../types';

interface Props {
  requests: CertificateRequest[];
  onUpdateRequests: (requests: CertificateRequest[]) => void;
  onShowToast: (title: string, message: string, type: 'success' | 'error' | 'info') => void;
}

export const CertificateManagement: React.FC<Props> = ({ requests, onUpdateRequests, onShowToast }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [previewCert, setPreviewCert] = useState<CertificateRequest | null>(null);
  const [scrollPosition, setScrollPosition] = useState<number>(0);

  const handleOpenPreview = (cert: CertificateRequest) => {
    setScrollPosition(window.scrollY);
    setPreviewCert(cert);
    try {
      window.history.pushState({ modal: 'certificate_preview', certId: cert.id }, '');
    } catch {
      // Fallback if browser history pushState is restricted
    }
  };

  const handleClosePreview = () => {
    if (previewCert) {
      setPreviewCert(null);
      if (window.history.state && window.history.state.modal === 'certificate_preview') {
        window.history.back();
      }
      setTimeout(() => {
        window.scrollTo({ top: scrollPosition, behavior: 'instant' });
      }, 50);
    }
  };

  const handleDownloadPDF = (cert: CertificateRequest) => {
    onShowToast('Preparing PDF Download', `Generating official document copy for ${cert.student_name}...`, 'info');
    setTimeout(() => {
      window.print();
    }, 350);
  };

  useEffect(() => {
    const handlePopState = () => {
      if (previewCert) {
        setPreviewCert(null);
        setTimeout(() => {
          window.scrollTo({ top: scrollPosition, behavior: 'instant' });
        }, 50);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && previewCert) {
        handleClosePreview();
      }
    };

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [previewCert, scrollPosition]);

  const handleApprove = (id: string) => {
    const updated = requests.map(r => r.id === id ? { ...r, status: 'Approved' as const } : r);
    onUpdateRequests(updated);
    onShowToast('Request Approved', 'Certificate request validated by TNTEU Academic Cell.', 'success');
  };

  const handleReject = (id: string) => {
    const updated = requests.map(r => r.id === id ? { ...r, status: 'Rejected' as const } : r);
    onUpdateRequests(updated);
    onShowToast('Request Rejected', 'Certificate request returned with remarks.', 'warning');
  };

  const handleDigitallySign = (id: string) => {
    const updated = requests.map(r => {
      if (r.id === id) {
        return {
          ...r,
          status: 'Digitally Signed' as const,
          issue_date: new Date().toISOString().split('T')[0],
          digital_signature: `SHA256:${Math.random().toString(36).substring(2, 15)}...TNTEU-REGISTRAR-SEAL`,
          qr_verification_url: `https://tnteu.ac.in/verify/${r.certificate_id}`
        };
      }
      return r;
    });

    onUpdateRequests(updated);
    onShowToast('Digitally Signed', 'Cryptographic signature and university QR seal attached.', 'success');
  };

  const handleDispatch = (id: string) => {
    const updated = requests.map(r => r.id === id ? { ...r, status: 'Dispatched' as const } : r);
    onUpdateRequests(updated);
    onShowToast('Certificate Dispatched', 'Physical and electronic copy dispatched to college principal.', 'success');
  };

  const filteredRequests = requests.filter(r => {
    const matchesSearch = r.student_name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          r.register_number.includes(searchTerm) ||
                          r.certificate_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          r.college_name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === 'All' || r.certificate_type === typeFilter;
    const matchesStatus = statusFilter === 'All' || r.status === statusFilter;
    return matchesSearch && matchesType && matchesStatus;
  });

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-white border-2 border-slate-200 rounded-3xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-blue-50 border-2 border-blue-100 text-[#003366] rounded-2xl">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-black text-[#003366] uppercase tracking-tight">
              University Certificate Management
            </h3>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              TNTEU Academic Cell • Degree, Provisional, Migration, Transcripts & Digital Verifications
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-xs font-extrabold px-3 py-1 bg-amber-500 text-slate-950 rounded-full uppercase">
            {requests.filter(r => r.status === 'Pending Review').length} Pending Requests
          </span>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="bg-white border-2 border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Search reg no, student, cert ID..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border-2 border-slate-200 rounded-2xl text-xs text-slate-800 font-medium focus:outline-none focus:border-[#003366]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={typeFilter}
              onChange={e => setTypeFilter(e.target.value)}
              className="px-3 py-2 bg-slate-50 border-2 border-slate-200 rounded-2xl text-xs font-bold text-slate-800 focus:outline-none focus:border-[#003366]"
            >
              <option value="All">All Certificate Types</option>
              <option value="Degree">Degree Certificate</option>
              <option value="Provisional">Provisional Certificate</option>
              <option value="Migration">Migration Certificate</option>
              <option value="Transcript">Official Transcript</option>
              <option value="Duplicate">Duplicate Marksheet</option>
              <option value="Rank">Rank Certificate</option>
              <option value="Certificate Correction">Certificate Correction</option>
              <option value="Genuineness">Genuineness Verification</option>
            </select>

            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="px-3 py-2 bg-slate-50 border-2 border-slate-200 rounded-2xl text-xs font-bold text-slate-800 focus:outline-none focus:border-[#003366]"
            >
              <option value="All">All Statuses</option>
              <option value="Pending Review">Pending Review</option>
              <option value="Approved">Approved</option>
              <option value="Digitally Signed">Digitally Signed</option>
              <option value="Dispatched">Dispatched</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
        </div>

        {/* Requests Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b-2 border-slate-200 bg-slate-50 text-slate-700 uppercase font-black">
                <th className="p-3">Certificate ID & Type</th>
                <th className="p-3">Student Name & Reg No</th>
                <th className="p-3">College & Programme</th>
                <th className="p-3">Requested Date</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredRequests.map(r => (
                <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-3">
                    <p className="font-mono font-bold text-[#003366]">{r.certificate_id}</p>
                    <span className="inline-block mt-0.5 px-2 py-0.5 bg-blue-50 text-[#003366] border border-blue-200 rounded-md text-[10px] font-black uppercase">
                      {r.certificate_type}
                    </span>
                  </td>
                  <td className="p-3">
                    <p className="font-bold text-slate-900">{r.student_name}</p>
                    <p className="text-[10px] font-mono text-slate-500">{r.register_number}</p>
                  </td>
                  <td className="p-3">
                    <p className="font-semibold text-slate-800">{r.college_name}</p>
                    <p className="text-[10px] text-slate-500">{r.programme} ({r.passing_year})</p>
                  </td>
                  <td className="p-3 text-slate-600 font-mono text-[11px]">{r.requested_date}</td>
                  <td className="p-3">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase border ${
                      r.status === 'Dispatched' ? 'bg-emerald-100 text-emerald-800 border-emerald-300' :
                      r.status === 'Digitally Signed' ? 'bg-blue-100 text-blue-800 border-blue-300' :
                      r.status === 'Approved' ? 'bg-amber-100 text-amber-900 border-amber-300' :
                      r.status === 'Rejected' ? 'bg-red-100 text-red-800 border-red-300' :
                      'bg-slate-100 text-slate-800 border-slate-300'
                    }`}>
                      {r.status}
                    </span>
                  </td>
                  <td className="p-3 text-right">
                    <div className="flex items-center justify-end space-x-1.5">
                      <button
                        onClick={() => handleOpenPreview(r)}
                        className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg transition-colors cursor-pointer"
                        title="Preview & Generate PDF"
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      {r.status === 'Pending Review' && (
                        <>
                          <button
                            onClick={() => handleApprove(r.id)}
                            className="p-1.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
                            title="Approve"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleReject(r.id)}
                            className="p-1.5 bg-red-600 text-white rounded-lg hover:bg-red-700"
                            title="Reject"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        </>
                      )}

                      {r.status === 'Approved' && (
                        <button
                          onClick={() => handleDigitallySign(r.id)}
                          className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-black rounded-lg uppercase tracking-wide flex items-center space-x-1"
                        >
                          <Lock className="w-3 h-3" />
                          <span>Digitally Sign</span>
                        </button>
                      )}

                      {r.status === 'Digitally Signed' && (
                        <button
                          onClick={() => handleDispatch(r.id)}
                          className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-black rounded-lg uppercase tracking-wide flex items-center space-x-1"
                        >
                          <Send className="w-3 h-3" />
                          <span>Dispatch</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* OFFICIAL CERTIFICATE PREVIEW MODAL */}
      {previewCert && (
        <div 
          className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/80 backdrop-blur-md overflow-y-auto p-2 sm:p-6 print:p-0 print:bg-white print:static"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              handleClosePreview();
            }
          }}
        >
          <div className="bg-white text-slate-900 border-2 border-slate-300 rounded-2xl md:rounded-3xl max-w-3xl w-full shadow-2xl relative my-4 sm:my-8 overflow-hidden font-sans print:border-0 print:shadow-none print:my-0">
            
            {/* STICKY TOP TOOLBAR */}
            <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b-2 border-slate-200 px-4 sm:px-6 py-3 flex items-center justify-between gap-2 sm:gap-4 shadow-sm print:hidden">
              {/* Top-Left: Back Button */}
              <button
                onClick={handleClosePreview}
                className="flex items-center space-x-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-[#003366] font-extrabold text-xs sm:text-sm rounded-xl transition-all border border-slate-300 shrink-0 shadow-xs active:scale-95 cursor-pointer"
                title="Return to Certificate Management List"
              >
                <ArrowLeft className="w-4 h-4 text-[#003366]" />
                <span>Back</span>
              </button>

              {/* Center: Certificate Title */}
              <div className="flex-1 text-center min-w-0 px-1">
                <h4 className="font-black text-xs sm:text-sm text-[#003366] truncate uppercase tracking-tight">
                  {previewCert.certificate_type} Certificate — {previewCert.student_name}
                </h4>
                <p className="text-[10px] text-slate-500 font-mono hidden sm:block truncate">
                  ID: {previewCert.certificate_id} • Reg: {previewCert.register_number}
                </p>
              </div>

              {/* Top-Right: Download PDF, Print, Close (X) */}
              <div className="flex items-center space-x-1.5 sm:space-x-2 shrink-0">
                <button
                  onClick={() => handleDownloadPDF(previewCert)}
                  className="px-2.5 sm:px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-xs font-bold rounded-xl flex items-center space-x-1.5 transition-all shadow-sm cursor-pointer"
                  title="Download Certificate as PDF"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">Download PDF</span>
                </button>

                <button
                  onClick={() => window.print()}
                  className="px-2.5 sm:px-3.5 py-2 bg-[#003366] hover:bg-blue-900 active:scale-95 text-white text-xs font-bold rounded-xl flex items-center space-x-1.5 transition-all shadow-sm cursor-pointer"
                  title="Print Official Certificate"
                >
                  <Printer className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden md:inline">Print</span>
                </button>

                <button
                  onClick={handleClosePreview}
                  className="p-2 bg-slate-100 hover:bg-red-100 hover:text-red-700 text-slate-700 rounded-xl transition-all border border-slate-300 shrink-0 cursor-pointer active:scale-95"
                  title="Close Preview (X)"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* CERTIFICATE BODY (Exact Design Preserved) */}
            <div className="p-4 sm:p-8 font-serif">
              <div className="border-4 border-double border-amber-600 p-6 sm:p-8 rounded-2xl bg-amber-50/20 text-center space-y-6 relative overflow-hidden">
                <div className="absolute inset-0 bg-geometric-dots opacity-10 pointer-events-none" />

                {/* University Emblem Header */}
                <div className="space-y-1">
                  <div className="w-16 h-16 mx-auto bg-[#003366] text-amber-400 rounded-full flex items-center justify-center shadow-md border-2 border-amber-500">
                    <Building2 className="w-10 h-10" />
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-[#003366] uppercase tracking-wider mt-2">
                    Tamil Nadu Teachers Education University
                  </h2>
                  <p className="text-[10px] sm:text-xs font-sans text-slate-600 uppercase font-extrabold tracking-widest">
                    (Established under Tamil Nadu Act 33 of 2008) • Chennai - 600097
                  </p>
                </div>

                <div className="my-4">
                  <span className="inline-block px-6 py-1.5 bg-amber-500 text-slate-950 text-xs sm:text-sm font-sans font-black uppercase tracking-widest rounded-full shadow-sm">
                    {previewCert.certificate_type} Certificate
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-slate-700 italic">This is to certify that</p>

                <div className="space-y-1">
                  <h3 className="text-xl sm:text-2xl font-black text-[#003366] underline decoration-amber-500 underline-offset-4">
                    {previewCert.student_name}
                  </h3>
                  <p className="text-xs text-slate-600 font-sans font-bold mt-1">
                    Register No: <strong className="font-mono text-slate-900">{previewCert.register_number}</strong>
                  </p>
                </div>

                <p className="text-xs sm:text-sm text-slate-700 max-w-md mx-auto leading-relaxed">
                  having undergone the prescribed course of study at{' '}
                  <strong className="text-slate-900">{previewCert.college_name}</strong> and passed the examination held in{' '}
                  <strong className="text-slate-900">{previewCert.passing_year}</strong> for the degree of{' '}
                  <strong className="text-slate-900">{previewCert.programme}</strong>.
                </p>

                {/* Footer Stamp, QR, & Digital Signatures */}
                <div className="pt-6 border-t-2 border-slate-200 grid grid-cols-3 gap-2 sm:gap-4 text-left font-sans text-[10px]">
                  <div>
                    <p className="text-slate-500 font-bold uppercase">Issue Date</p>
                    <p className="font-bold text-slate-900 font-mono mt-0.5">{previewCert.issue_date || '2026-08-01'}</p>
                    <p className="text-slate-500 font-bold uppercase mt-3">Certificate ID</p>
                    <p className="font-bold font-mono text-[#003366] mt-0.5">{previewCert.certificate_id}</p>
                  </div>

                  <div className="text-center space-y-1">
                    <div className="w-14 h-14 sm:w-16 sm:h-16 mx-auto bg-white border-2 border-slate-300 p-1 rounded-xl shadow-sm flex items-center justify-center">
                      <QrCode className="w-10 h-10 sm:w-12 sm:h-12 text-[#003366]" />
                    </div>
                    <p className="text-[8px] sm:text-[9px] text-slate-500 font-bold uppercase">Scan to Verify Authenticity</p>
                  </div>

                  <div className="text-right space-y-1">
                    <div className="inline-block border-b-2 border-slate-900 pb-1 font-bold text-slate-900 text-[10px] sm:text-xs">
                      Dr. M. Soundararajan
                    </div>
                    <p className="font-bold text-[#003366] uppercase text-[9px] sm:text-[10px]">Registrar i/c</p>
                    {previewCert.digital_signature ? (
                      <span className="inline-flex items-center space-x-1 px-1.5 sm:px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded font-mono text-[8px] font-bold">
                        <ShieldCheck className="w-3 h-3 text-emerald-600" />
                        <span>Digitally Signed</span>
                      </span>
                    ) : (
                      <span className="text-slate-400 font-bold text-[9px]">Pending Seal</span>
                    )}
                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
