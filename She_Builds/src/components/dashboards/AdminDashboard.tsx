import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  School, 
  FileText, 
  CheckCircle2, 
  XCircle, 
  Plus, 
  Search, 
  UserCheck, 
  MapPin, 
  Send, 
  FileCheck,
  QrCode,
  Award,
  BrainCircuit,
  ShieldAlert,
  Users
} from 'lucide-react';
import { useAuth } from '../../lib/authContext';
import { getSupabaseCredentials } from '../../lib/supabase';
import { 
  fetchCertificatesFromSupabase, 
  fetchAnswerScriptsFromSupabase, 
  fetchAttendanceRecordsFromSupabase, 
  fetchGrievanceTicketsFromSupabase, 
  fetchAIFeedbackFromSupabase,
  fetchFacultyFromSupabase,
  syncCertificateToSupabase,
  syncAnswerScriptToSupabase,
  syncAttendanceToSupabase,
  syncGrievanceToSupabase,
  syncAIFeedbackToSupabase,
  syncFacultyToSupabase
} from '../../lib/supabaseDb';
import { TN_DISTRICTS, CircularNotice, FacultyMember } from '../../types';
import { AnswerScriptManagement } from '../modules/AnswerScriptManagement';
import { AttendanceComplianceEngine } from '../modules/AttendanceComplianceEngine';
import { CertificateManagement } from '../modules/CertificateManagement';
import { AIFeedbackAnalytics } from '../modules/AIFeedbackAnalytics';
import { GrievanceManagement } from '../modules/GrievanceManagement';
import { FacultyApproval } from '../modules/FacultyApproval';
import { 
  initialAnswerScripts, 
  initialAttendanceRecords, 
  initialCertificates, 
  initialAIFeedback, 
  initialGrievanceTickets,
  initialFacultyMembers
} from '../../data/mockModuleData';

interface Props {
  onShowToast: (title: string, message: string, type: 'success' | 'error' | 'info') => void;
}

export const AdminDashboard: React.FC<Props> = ({ onShowToast }) => {
  const { 
    adminProfile, 
    colleges, 
    circulars, 
    studentReturns, 
    approveCollege, 
    rejectCollege, 
    addCircular 
  } = useAuth();

  const [activeTab, setActiveTab] = useState<
    'colleges' | 'circulars' | 'returns' | 'answer_scripts' | 'attendance' | 'certificates' | 'feedback' | 'grievances' | 'faculty_approval' | 'profile'
  >('colleges');
  const [searchTerm, setSearchTerm] = useState('');
  const [districtFilter, setDistrictFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Module state
  const [answerScripts, setAnswerScriptsState] = useState(initialAnswerScripts);
  const [attendanceRecords, setAttendanceRecordsState] = useState(initialAttendanceRecords);
  const [certificates, setCertificatesState] = useState(initialCertificates);
  const [feedbackList, setFeedbackListState] = useState(initialAIFeedback);
  const [grievanceTickets, setGrievanceTicketsState] = useState(initialGrievanceTickets);
  const [facultyMembers, setFacultyMembersState] = useState<FacultyMember[]>(initialFacultyMembers);

  useEffect(() => {
    const loadFromSupabase = async () => {
      const { isConfigured } = getSupabaseCredentials();
      if (!isConfigured) return;

      try {
        const [certs, scripts, atts, grievs, fbs, facs] = await Promise.all([
          fetchCertificatesFromSupabase(),
          fetchAnswerScriptsFromSupabase(),
          fetchAttendanceRecordsFromSupabase(),
          fetchGrievanceTicketsFromSupabase(),
          fetchAIFeedbackFromSupabase(),
          fetchFacultyFromSupabase()
        ]);

        if (certs && certs.length > 0) setCertificatesState(certs);
        if (scripts && scripts.length > 0) setAnswerScriptsState(scripts);
        if (atts && atts.length > 0) setAttendanceRecordsState(atts);
        if (grievs && grievs.length > 0) setGrievanceTicketsState(grievs);
        if (fbs && fbs.length > 0) setFeedbackListState(fbs);
        if (facs && facs.length > 0) setFacultyMembersState(facs);
      } catch (e) {
        console.warn('Supabase module load note:', e);
      }
    };

    loadFromSupabase();
  }, []);

  const handleUpdateScripts = (updated: typeof answerScripts) => {
    setAnswerScriptsState(updated);
    for (const item of updated) {
      syncAnswerScriptToSupabase(item);
    }
  };

  const handleUpdateAttendance = (updated: typeof attendanceRecords) => {
    setAttendanceRecordsState(updated);
    for (const item of updated) {
      syncAttendanceToSupabase(item);
    }
  };

  const handleUpdateCertificates = (updated: typeof certificates) => {
    setCertificatesState(updated);
    for (const item of updated) {
      syncCertificateToSupabase(item);
    }
  };

  const handleUpdateGrievances = (updated: typeof grievanceTickets) => {
    setGrievanceTicketsState(updated);
    for (const item of updated) {
      syncGrievanceToSupabase(item);
    }
  };

  const handleUpdateFaculty = (updated: FacultyMember[]) => {
    setFacultyMembersState(updated);
    for (const item of updated) {
      syncFacultyToSupabase(item);
    }
  };

  // New Circular Form State

  const [newCirc, setNewCirc] = useState({
    title: '',
    ref_number: '',
    category: 'Academic' as CircularNotice['category'],
    content: '',
    issued_by: adminProfile?.designation ? `${adminProfile.designation}, TNTEU` : 'Registrar i/c, TNTEU',
    target_district: 'All'
  });
  const [publishing, setPublishing] = useState(false);

  // Filter Colleges
  const filteredColleges = colleges.filter(c => {
    const matchesSearch = c.college_name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          c.college_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          c.principal_name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDistrict = districtFilter === 'All' || c.district === districtFilter;
    const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
    return matchesSearch && matchesDistrict && matchesStatus;
  });

  const pendingCollegesCount = colleges.filter(c => c.status === 'pending').length;

  const handleApprove = async (id: string, name: string) => {
    await approveCollege(id);
    onShowToast('College Approved', `${name} has been granted university affiliation approval.`, 'success');
  };

  const handleReject = async (id: string, name: string) => {
    await rejectCollege(id);
    onShowToast('Affiliation Rejected', `${name} affiliation request has been updated.`, 'warning');
  };

  const handleCreateCircular = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCirc.title || !newCirc.ref_number || !newCirc.content) {
      return onShowToast('Missing Fields', 'Please fill in all circular details.', 'error');
    }

    setPublishing(true);
    await addCircular(newCirc);
    onShowToast('Circular Published', `Order ${newCirc.ref_number} published across university portal.`, 'success');
    setNewCirc({
      title: '',
      ref_number: '',
      category: 'Academic',
      content: '',
      issued_by: adminProfile?.designation ? `${adminProfile.designation}, TNTEU` : 'Registrar i/c, TNTEU',
      target_district: 'All'
    });
    setPublishing(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-4 sm:p-6 md:p-8 font-sans relative">
      <div className="absolute inset-0 bg-geometric-dots opacity-30 pointer-events-none" />

      <div className="max-w-7xl mx-auto space-y-8 relative z-10">
        
        {/* Admin Header Banner (Geometric Balance style) */}
        <div className="bg-[#003366] text-white border-b-4 border-amber-500 rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center space-x-4">
            <div className="p-4 bg-white/10 border-2 border-amber-500/50 text-amber-400 rounded-2xl shadow-md shrink-0">
              <Building2 className="w-10 h-10" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="px-3 py-0.5 rounded-full bg-amber-500 text-slate-950 text-[10px] font-black uppercase tracking-widest">
                  TNTEU Control Center
                </span>
                <span className="text-xs text-blue-100 font-medium">• Dept: {adminProfile?.department || 'Administration'}</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-white mt-1 uppercase tracking-tight">
                {adminProfile?.name || 'TNTEU Administrator'}
              </h2>
              <p className="text-xs text-blue-100 mt-1 font-medium">
                Emp ID: <strong className="text-amber-300">{adminProfile?.employee_id || 'TNTEU-REG-2026'}</strong> | Email: {adminProfile?.email}
              </p>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 border-t md:border-t-0 md:border-l border-blue-900/50 pt-4 md:pt-0 md:pl-6">
            <div className="text-center p-3 rounded-2xl bg-white/10 border border-white/10">
              <span className="text-2xl font-black text-amber-400">{colleges.length}</span>
              <p className="text-[10px] text-blue-100 font-bold uppercase tracking-wider">Total Colleges</p>
            </div>
            <div className="text-center p-3 rounded-2xl bg-amber-500 text-slate-950 font-black border border-amber-400">
              <span className="text-2xl font-black text-slate-950">{pendingCollegesCount}</span>
              <p className="text-[10px] text-slate-950 font-black uppercase tracking-wider">Pending Approvals</p>
            </div>
            <div className="text-center p-3 rounded-2xl bg-white/10 border border-white/10 col-span-2 sm:col-span-1">
              <span className="text-2xl font-black text-white">{circulars.length}</span>
              <p className="text-[10px] text-blue-100 font-bold uppercase tracking-wider">Orders</p>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center space-x-2 border-b-2 border-slate-200 pb-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab('colleges')}
            className={`px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold flex items-center space-x-2 transition-all whitespace-nowrap uppercase tracking-wide ${
              activeTab === 'colleges'
                ? 'bg-[#003366] text-white shadow-md'
                : 'bg-white text-slate-600 hover:text-[#003366] border-2 border-slate-200'
            }`}
          >
            <School className="w-4 h-4" />
            <span>Affiliated Colleges ({colleges.length})</span>
            {pendingCollegesCount > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 text-[10px] font-black">
                {pendingCollegesCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('circulars')}
            className={`px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold flex items-center space-x-2 transition-all whitespace-nowrap uppercase tracking-wide ${
              activeTab === 'circulars'
                ? 'bg-[#003366] text-white shadow-md'
                : 'bg-white text-slate-600 hover:text-[#003366] border-2 border-slate-200'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Publish Circulars & Orders</span>
          </button>

          <button
            onClick={() => setActiveTab('returns')}
            className={`px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold flex items-center space-x-2 transition-all whitespace-nowrap uppercase tracking-wide ${
              activeTab === 'returns'
                ? 'bg-[#003366] text-white shadow-md'
                : 'bg-white text-slate-600 hover:text-[#003366] border-2 border-slate-200'
            }`}
          >
            <FileCheck className="w-4 h-4" />
            <span>Student Returns Verification</span>
          </button>

          <button
            onClick={() => setActiveTab('faculty_approval')}
            className={`px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold flex items-center space-x-2 transition-all whitespace-nowrap uppercase tracking-wide ${
              activeTab === 'faculty_approval'
                ? 'bg-[#003366] text-white shadow-md'
                : 'bg-white text-slate-600 hover:text-[#003366] border-2 border-slate-200'
            }`}
          >
            <Users className="w-4 h-4 text-emerald-400" />
            <span>Faculty Approval</span>
            {facultyMembers.filter(f => f.approval_status === 'Pending Approval').length > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 text-[10px] font-black">
                {facultyMembers.filter(f => f.approval_status === 'Pending Approval').length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('answer_scripts')}
            className={`px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold flex items-center space-x-2 transition-all whitespace-nowrap uppercase tracking-wide ${
              activeTab === 'answer_scripts'
                ? 'bg-[#003366] text-white shadow-md'
                : 'bg-white text-slate-600 hover:text-[#003366] border-2 border-slate-200'
            }`}
          >
            <QrCode className="w-4 h-4 text-amber-400" />
            <span>Answer Script Management</span>
          </button>

          <button
            onClick={() => setActiveTab('attendance')}
            className={`px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold flex items-center space-x-2 transition-all whitespace-nowrap uppercase tracking-wide ${
              activeTab === 'attendance'
                ? 'bg-[#003366] text-white shadow-md'
                : 'bg-white text-slate-600 hover:text-[#003366] border-2 border-slate-200'
            }`}
          >
            <UserCheck className="w-4 h-4 text-blue-400" />
            <span>Attendance Compliance</span>
          </button>

          <button
            onClick={() => setActiveTab('certificates')}
            className={`px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold flex items-center space-x-2 transition-all whitespace-nowrap uppercase tracking-wide ${
              activeTab === 'certificates'
                ? 'bg-[#003366] text-white shadow-md'
                : 'bg-white text-slate-600 hover:text-[#003366] border-2 border-slate-200'
            }`}
          >
            <Award className="w-4 h-4 text-amber-400" />
            <span>Certificate Management</span>
          </button>

          <button
            onClick={() => setActiveTab('feedback')}
            className={`px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold flex items-center space-x-2 transition-all whitespace-nowrap uppercase tracking-wide ${
              activeTab === 'feedback'
                ? 'bg-[#003366] text-white shadow-md'
                : 'bg-white text-slate-600 hover:text-[#003366] border-2 border-slate-200'
            }`}
          >
            <BrainCircuit className="w-4 h-4 text-amber-400" />
            <span>AI Feedback Analytics</span>
          </button>

          <button
            onClick={() => setActiveTab('grievances')}
            className={`px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold flex items-center space-x-2 transition-all whitespace-nowrap uppercase tracking-wide ${
              activeTab === 'grievances'
                ? 'bg-[#003366] text-white shadow-md'
                : 'bg-white text-slate-600 hover:text-[#003366] border-2 border-slate-200'
            }`}
          >
            <ShieldAlert className="w-4 h-4 text-red-400" />
            <span>Grievance Cell</span>
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            className={`px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold flex items-center space-x-2 transition-all whitespace-nowrap uppercase tracking-wide ${
              activeTab === 'profile'
                ? 'bg-[#003366] text-white shadow-md'
                : 'bg-white text-slate-600 hover:text-[#003366] border-2 border-slate-200'
            }`}
          >
            <UserCheck className="w-4 h-4" />
            <span>Admin Staff Profile</span>
          </button>
        </div>

        {/* TAB 1: COLLEGES MANAGEMENT & APPROVALS */}
        {activeTab === 'colleges' && (
          <div className="space-y-6">
            {/* Search and Filters */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl border-2 border-slate-200 shadow-sm">
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search college name, code, principal..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-3 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs text-slate-800 font-medium focus:outline-none focus:border-[#003366]"
                />
              </div>

              <div className="flex items-center space-x-3 w-full sm:w-auto">
                <select
                  value={districtFilter}
                  onChange={e => setDistrictFilter(e.target.value)}
                  className="px-3 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none"
                >
                  <option value="All">All Districts</option>
                  {TN_DISTRICTS.map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>

                <select
                  value={statusFilter}
                  onChange={e => setStatusFilter(e.target.value)}
                  className="px-3 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none"
                >
                  <option value="All">All Statuses</option>
                  <option value="pending">Pending Approval</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
            </div>

            {/* Colleges Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredColleges.map((col) => (
                <div
                  key={col.id}
                  className={`p-6 rounded-3xl border-2 bg-white transition-all space-y-4 ${
                    col.status === 'pending'
                      ? 'border-amber-500 shadow-lg'
                      : col.status === 'approved'
                      ? 'border-slate-200'
                      : 'border-red-300 opacity-75'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-extrabold text-base text-slate-800">{col.college_name}</h4>
                      <div className="flex items-center space-x-3 text-xs text-slate-500 mt-1 font-medium">
                        <span className="flex items-center space-x-1">
                          <MapPin className="w-3.5 h-3.5 text-[#003366]" />
                          <span>{col.district}</span>
                        </span>
                        <span>•</span>
                        <span>Code: <strong className="text-[#003366]">{col.college_code}</strong></span>
                      </div>
                    </div>

                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      col.status === 'approved'
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        : col.status === 'pending'
                        ? 'bg-amber-500 text-white font-black animate-pulse shadow'
                        : 'bg-red-100 text-red-800 border border-red-300'
                    }`}>
                      {col.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs text-slate-700 bg-slate-50 p-3 rounded-2xl border-2 border-slate-100 font-medium">
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">Affiliation No:</p>
                      <p className="font-bold text-slate-800">{col.affiliation_number}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">Principal:</p>
                      <p className="font-bold text-slate-800">{col.principal_name}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">Official Email:</p>
                      <p className="font-bold text-slate-800 truncate">{col.email}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">Mobile:</p>
                      <p className="font-bold text-slate-800">{col.mobile}</p>
                    </div>
                  </div>

                  {/* Approve / Reject Action Buttons */}
                  {col.status === 'pending' ? (
                    <div className="pt-2 flex items-center space-x-2">
                      <button
                        onClick={() => handleApprove(col.id, col.college_name)}
                        className="flex-1 py-2.5 bg-[#003366] hover:bg-blue-900 text-white font-bold rounded-xl text-xs flex items-center justify-center space-x-1.5 transition-colors shadow-md"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Approve Affiliation</span>
                      </button>

                      <button
                        onClick={() => handleReject(col.id, col.college_name)}
                        className="py-2.5 px-4 bg-red-50 hover:bg-red-100 border-2 border-red-200 text-red-700 font-bold rounded-xl text-xs flex items-center justify-center space-x-1.5 transition-colors"
                      >
                        <XCircle className="w-4 h-4" />
                        <span>Reject</span>
                      </button>
                    </div>
                  ) : (
                    <div className="text-right">
                      <button
                        onClick={() => handleApprove(col.id, col.college_name)}
                        className="text-xs text-[#003366] hover:underline font-bold"
                      >
                        Re-verify Status
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: PUBLISH CIRCULARS */}
        {activeTab === 'circulars' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Create Circular Form */}
            <div className="lg:col-span-1 bg-white border-2 border-slate-200 p-6 rounded-3xl space-y-4 shadow-md">
              <h3 className="text-lg font-bold text-[#003366] flex items-center space-x-2">
                <Plus className="w-5 h-5 text-amber-500" />
                <span>Issue University Order</span>
              </h3>

              <form onSubmit={handleCreateCircular} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Circular Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Schedule for B.Ed Special Practical Exams"
                    value={newCirc.title}
                    onChange={e => setNewCirc({ ...newCirc, title: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs text-slate-800 font-medium focus:outline-none focus:border-[#003366]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Reference Number</label>
                  <input
                    type="text"
                    required
                    placeholder="TNTEU/COE/2026/118"
                    value={newCirc.ref_number}
                    onChange={e => setNewCirc({ ...newCirc, ref_number: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs text-slate-800 font-medium focus:outline-none focus:border-[#003366]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Category</label>
                    <select
                      value={newCirc.category}
                      onChange={e => setNewCirc({ ...newCirc, category: e.target.value as any })}
                      className="w-full px-3 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none"
                    >
                      <option value="Academic">Academic</option>
                      <option value="Examination">Examination</option>
                      <option value="Affiliation">Affiliation</option>
                      <option value="General">General</option>
                      <option value="Urgent">Urgent</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Target District</label>
                    <select
                      value={newCirc.target_district}
                      onChange={e => setNewCirc({ ...newCirc, target_district: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none"
                    >
                      <option value="All">All Tamil Nadu</option>
                      {TN_DISTRICTS.map(d => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Circular Content</label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Full notice text and instructions for affiliated college principals..."
                    value={newCirc.content}
                    onChange={e => setNewCirc({ ...newCirc, content: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs text-slate-800 font-medium focus:outline-none focus:border-[#003366]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={publishing}
                  className="w-full py-3 bg-[#003366] hover:bg-blue-900 text-white font-extrabold rounded-xl text-xs shadow-lg flex items-center justify-center space-x-2 transition-all disabled:opacity-50"
                >
                  {publishing ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Publish Official Circular</span>
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Published Circulars Feed */}
            <div className="lg:col-span-2 space-y-4">
              <h3 className="text-lg font-bold text-[#003366]">Active University Orders ({circulars.length})</h3>

              <div className="space-y-3">
                {circulars.map((circ) => (
                  <div key={circ.id} className="p-5 bg-white border-2 border-slate-200 rounded-3xl space-y-2 shadow-sm">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-[#003366] border border-blue-200 text-[10px] font-extrabold uppercase">
                          {circ.category}
                        </span>
                        <h4 className="font-bold text-sm text-slate-800 mt-1.5">{circ.title}</h4>
                      </div>
                      <span className="text-xs text-slate-500 shrink-0 font-mono font-medium">{circ.published_date}</span>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-2xl border-2 border-slate-100 font-medium">
                      {circ.content}
                    </p>

                    <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 font-medium">
                      <span>Ref: <strong className="text-[#003366]">{circ.ref_number}</strong></span>
                      <span>Issued by: {circ.issued_by}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: STUDENT RETURNS VERIFICATION */}
        {activeTab === 'returns' && (
          <div className="space-y-4 bg-white border-2 border-slate-200 rounded-3xl p-6 shadow-md">
            <h3 className="text-lg font-bold text-[#003366]">Submitted Student Eligibility Returns</h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700">
                <thead className="bg-slate-100 text-slate-600 uppercase font-bold border-b-2 border-slate-200">
                  <tr>
                    <th className="p-3">College Name</th>
                    <th className="p-3">Course</th>
                    <th className="p-3">Academic Year</th>
                    <th className="p-3">Students</th>
                    <th className="p-3">Date</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 font-medium">
                  {studentReturns.map((sr) => (
                    <tr key={sr.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-3 font-bold text-slate-800">{sr.college_name} ({sr.college_code})</td>
                      <td className="p-3 font-bold text-[#003366]">{sr.course}</td>
                      <td className="p-3">{sr.academic_year}</td>
                      <td className="p-3 font-black text-amber-600">{sr.total_students}</td>
                      <td className="p-3">{sr.submitted_date}</td>
                      <td className="p-3">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                          sr.status === 'Verified' 
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' 
                            : 'bg-amber-100 text-amber-800 border border-amber-300'
                        }`}>
                          {sr.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* MODULE 7: FACULTY APPROVAL DESK */}
        {activeTab === 'faculty_approval' && (
          <FacultyApproval
            facultyList={facultyMembers}
            onUpdateFaculty={handleUpdateFaculty}
            onShowToast={onShowToast}
          />
        )}

        {/* MODULE 1: QR BASED ANSWER SCRIPT MANAGEMENT */}
        {activeTab === 'answer_scripts' && (
          <AnswerScriptManagement
            scripts={answerScripts}
            onUpdateScripts={handleUpdateScripts}
            onShowToast={onShowToast}
          />
        )}

        {/* MODULE 2: ATTENDANCE COMPLIANCE ENGINE */}
        {activeTab === 'attendance' && (
          <AttendanceComplianceEngine
            records={attendanceRecords}
            onUpdateRecords={handleUpdateAttendance}
            onShowToast={onShowToast}
          />
        )}

        {/* MODULE 3: CERTIFICATE MANAGEMENT */}
        {activeTab === 'certificates' && (
          <CertificateManagement
            requests={certificates}
            onUpdateRequests={handleUpdateCertificates}
            onShowToast={onShowToast}
          />
        )}

        {/* MODULE 4: AI FEEDBACK ANALYTICS */}
        {activeTab === 'feedback' && (
          <AIFeedbackAnalytics
            feedbackList={feedbackList}
            onShowToast={onShowToast}
          />
        )}

        {/* MODULE 6: GRIEVANCE MANAGEMENT */}
        {activeTab === 'grievances' && (
          <GrievanceManagement
            tickets={grievanceTickets}
            onUpdateTickets={handleUpdateGrievances}
            onShowToast={onShowToast}
            isAdmin={true}
          />
        )}

        {/* TAB 4: PROFILE */}
        {activeTab === 'profile' && (
          <div className="max-w-2xl bg-white border-2 border-slate-200 rounded-3xl p-8 space-y-6 shadow-md">
            <h3 className="text-xl font-bold text-[#003366] flex items-center space-x-2">
              <UserCheck className="w-6 h-6 text-amber-500" />
              <span>TNTEU Admin Staff Profile</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 bg-slate-50 rounded-2xl border-2 border-slate-100">
                <span className="text-slate-400 font-bold uppercase">Full Name</span>
                <p className="text-sm font-bold text-slate-800 mt-1">{adminProfile?.name || 'TNTEU Staff'}</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border-2 border-slate-100">
                <span className="text-slate-400 font-bold uppercase">Employee ID</span>
                <p className="text-sm font-bold text-[#003366] mt-1">{adminProfile?.employee_id || 'TNTEU-EMP-2026'}</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border-2 border-slate-100">
                <span className="text-slate-400 font-bold uppercase">Department</span>
                <p className="text-sm font-bold text-slate-800 mt-1">{adminProfile?.department || 'Academic Affairs'}</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border-2 border-slate-100">
                <span className="text-slate-400 font-bold uppercase">Official Email</span>
                <p className="text-sm font-bold text-slate-800 mt-1">{adminProfile?.email}</p>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

