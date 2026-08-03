import React, { useState } from 'react';
import { 
  Send, 
  FileCheck, 
  Upload, 
  CheckCircle2, 
  AlertCircle, 
  XCircle, 
  Clock, 
  FileText, 
  Plus, 
  Search,
  Building
} from 'lucide-react';
import { CollegeSubmission, SubmissionCategory } from '../../types';

interface Props {
  submissions: CollegeSubmission[];
  onSubmitNew: (submission: CollegeSubmission) => void;
  onShowToast: (title: string, message: string, type: 'success' | 'error' | 'info') => void;
  collegeName?: string;
  collegeCode?: string;
}

export const CollegeSubmissionPortal: React.FC<Props> = ({ 
  submissions, 
  onSubmitNew, 
  onShowToast,
  collegeName = 'Government College of Education, Orathanadu',
  collegeCode = 'TNTEU10402'
}) => {
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');

  const [form, setForm] = useState({
    category: 'Attendance' as SubmissionCategory,
    title: '',
    description: '',
    file_count: 1
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.description) {
      return onShowToast('Missing Details', 'Please provide a title and brief description for the submission.', 'error');
    }

    const newSub: CollegeSubmission = {
      id: `sub-${Date.now()}`,
      college_name: collegeName,
      college_code: collegeCode,
      category: form.category,
      title: form.title,
      description: form.description,
      file_count: Number(form.file_count),
      submitted_date: new Date().toISOString().split('T')[0],
      status: 'Pending'
    };

    onSubmitNew(newSub);
    onShowToast('Submission Transmitted', `${form.category} submission uploaded successfully to TNTEU Admin.`, 'success');
    setShowSubmitModal(false);
    setForm({
      category: 'Attendance',
      title: '',
      description: '',
      file_count: 1
    });
  };

  const filteredSubmissions = submissions.filter(s => {
    const matchesSearch = s.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          s.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'All' || s.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-white border-2 border-slate-200 rounded-3xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-blue-50 border-2 border-blue-100 text-[#003366] rounded-2xl">
            <Send className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-black text-[#003366] uppercase tracking-tight">
              College Electronic Submission Portal
            </h3>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              Single-Window Digital Clearance for Attendance, Internal Marks, Internship Logs & Certificates
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowSubmitModal(true)}
          className="px-5 py-2.5 bg-[#003366] hover:bg-blue-900 text-white font-black rounded-xl text-xs uppercase tracking-wide transition-all shadow-md flex items-center space-x-2"
        >
          <Plus className="w-4 h-4 text-amber-400" />
          <span>New Document Submission</span>
        </button>
      </div>

      {/* Categories Summary Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          'Attendance',
          'Internal Marks',
          'Teaching Practice Documents',
          'Certificate Requests',
          'Curriculum & Infrastructure Feedback'
        ].map(cat => {
          const count = submissions.filter(s => s.category === cat).length;
          return (
            <div 
              key={cat}
              onClick={() => setCategoryFilter(categoryFilter === cat ? 'All' : cat)}
              className={`p-3.5 rounded-2xl border-2 transition-all cursor-pointer ${
                categoryFilter === cat 
                  ? 'bg-[#003366] text-white border-[#003366] shadow-sm' 
                  : 'bg-white text-slate-800 border-slate-200 hover:border-blue-300'
              }`}
            >
              <p className="text-[10px] font-bold uppercase opacity-80 truncate">{cat}</p>
              <p className="text-xl font-black mt-1">{count} <span className="text-xs font-normal opacity-70">Logs</span></p>
            </div>
          );
        })}
      </div>

      {/* Submissions List & Filter */}
      <div className="bg-white border-2 border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Search submission title or content..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border-2 border-slate-200 rounded-2xl text-xs text-slate-800 font-medium focus:outline-none focus:border-[#003366]"
            />
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-xs font-bold text-slate-500 uppercase">Category:</span>
            <select
              value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value)}
              className="px-3 py-2 bg-slate-50 border-2 border-slate-200 rounded-2xl text-xs font-bold text-slate-800 focus:outline-none focus:border-[#003366]"
            >
              <option value="All">All Categories</option>
              <option value="Attendance">Attendance</option>
              <option value="Internal Marks">Internal Marks</option>
              <option value="Teaching Practice Documents">Teaching Practice Documents</option>
              <option value="Certificate Requests">Certificate Requests</option>
              <option value="Curriculum & Infrastructure Feedback">Curriculum & Infrastructure Feedback</option>
            </select>
          </div>
        </div>

        {/* Submissions Cards */}
        <div className="space-y-3">
          {filteredSubmissions.map(s => (
            <div key={s.id} className="p-5 bg-slate-50 border-2 border-slate-200 rounded-2xl space-y-3 hover:border-blue-300 transition-all">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
                <div className="flex items-center space-x-2">
                  <span className="px-2.5 py-1 bg-blue-100 text-[#003366] font-black rounded-lg text-[10px] uppercase">
                    {s.category}
                  </span>
                  <h4 className="text-sm font-black text-slate-900">{s.title}</h4>
                </div>

                <div className="flex items-center space-x-2">
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase border ${
                    s.status === 'Approved' ? 'bg-emerald-100 text-emerald-800 border-emerald-300' :
                    s.status === 'Rejected' ? 'bg-red-100 text-red-800 border-red-300' :
                    s.status === 'Needs Correction' ? 'bg-blue-100 text-blue-800 border-blue-300' :
                    'bg-amber-100 text-amber-900 border-amber-300'
                  }`}>
                    {s.status}
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-700 font-medium">{s.description}</p>

              <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 font-mono">
                <span>Submitted: {s.submitted_date} • {s.file_count} File Attachment(s)</span>
                {s.admin_remarks && (
                  <span className="text-amber-800 font-sans font-bold bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                    TNTEU Note: {s.admin_remarks}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* New Submission Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
          <div className="bg-white border-2 border-slate-200 text-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <h4 className="text-base font-black text-[#003366] uppercase">New Institutional Submission</h4>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Submission Category</label>
                <select
                  value={form.category}
                  onChange={e => setForm({ ...form, category: e.target.value as SubmissionCategory })}
                  className="w-full px-3.5 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-[#003366]"
                >
                  <option value="Attendance">Attendance</option>
                  <option value="Internal Marks">Internal Marks</option>
                  <option value="Teaching Practice Documents">Teaching Practice Documents</option>
                  <option value="Certificate Requests">Certificate Requests</option>
                  <option value="Curriculum & Infrastructure Feedback">Curriculum & Infrastructure Feedback</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Submission Title</label>
                <input
                  type="text"
                  placeholder="e.g. B.Ed Semester II CIA Internal Mark sheet"
                  value={form.title}
                  onChange={e => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-[#003366]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Description / Cover Note</label>
                <textarea
                  rows={3}
                  placeholder="Details regarding candidate counts, principal sign-off, or attached reports..."
                  value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                  className="w-full p-3 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-[#003366]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Attachment Upload (Simulated PDF/Zip)</label>
                <div className="p-4 border-2 border-dashed border-slate-300 rounded-xl text-center bg-slate-50 space-y-1">
                  <Upload className="w-5 h-5 mx-auto text-blue-600" />
                  <p className="text-xs font-bold text-slate-700">Click or drag official PDF/ZIP scan copies</p>
                  <p className="text-[10px] text-slate-400">Digitally signed seal from Principal mandatory</p>
                </div>
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSubmitModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 text-xs font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#003366] text-white text-xs font-black rounded-xl uppercase tracking-wide"
                >
                  Transmit to University
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
