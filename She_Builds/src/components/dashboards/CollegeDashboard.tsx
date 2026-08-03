import React, { useState, useEffect } from 'react';
import { 
  GraduationCap, 
  FileText, 
  Send, 
  Award, 
  UserCheck, 
  AlertTriangle, 
  Search, 
  Plus, 
  FileCheck,
  UploadCloud,
  ShieldAlert,
  Users,
  Clock,
  XCircle,
  CheckCircle
} from 'lucide-react';
import { useAuth } from '../../lib/authContext';
import { getSupabaseCredentials } from '../../lib/supabase';
import { 
  fetchCollegeSubmissionsFromSupabase, 
  fetchAttendanceRecordsFromSupabase, 
  fetchGrievanceTicketsFromSupabase,
  fetchFacultyFromSupabase,
  syncSubmissionToSupabase,
  syncAttendanceToSupabase,
  syncGrievanceToSupabase,
  syncFacultyToSupabase
} from '../../lib/supabaseDb';
import { StudentReturn, FacultyMember } from '../../types';
import { CollegeSubmissionPortal } from '../modules/CollegeSubmissionPortal';
import { AttendanceComplianceEngine } from '../modules/AttendanceComplianceEngine';
import { GrievanceManagement } from '../modules/GrievanceManagement';
import { FacultyManagement } from '../modules/FacultyManagement';
import { 
  initialCollegeSubmissions, 
  initialAttendanceRecords, 
  initialGrievanceTickets,
  initialFacultyMembers
} from '../../data/mockModuleData';

interface Props {
  onShowToast: (title: string, message: string, type: 'success' | 'error' | 'info') => void;
}

export const CollegeDashboard: React.FC<Props> = ({ onShowToast }) => {
  const { collegeProfile, circulars, studentReturns, submitStudentReturn, user } = useAuth();

  const [activeTab, setActiveTab] = useState<
    'circulars' | 'returns' | 'submissions' | 'attendance' | 'grievances' | 'faculty' | 'affiliation' | 'profile'
  >('circulars');
  const [searchTerm, setSearchTerm] = useState('');

  // Module state
  const [submissions, setSubmissionsState] = useState(initialCollegeSubmissions);
  const [attendanceRecords, setAttendanceRecordsState] = useState(initialAttendanceRecords);
  const [grievanceTickets, setGrievanceTicketsState] = useState(initialGrievanceTickets);
  const [facultyMembers, setFacultyMembersState] = useState<FacultyMember[]>(initialFacultyMembers);

  useEffect(() => {
    const loadFromSupabase = async () => {
      const { isConfigured } = getSupabaseCredentials();
      if (!isConfigured) return;

      try {
        const [subs, atts, grievs, facs] = await Promise.all([
          fetchCollegeSubmissionsFromSupabase(),
          fetchAttendanceRecordsFromSupabase(),
          fetchGrievanceTicketsFromSupabase(),
          fetchFacultyFromSupabase()
        ]);

        if (subs && subs.length > 0) setSubmissionsState(subs);
        if (atts && atts.length > 0) setAttendanceRecordsState(atts);
        if (grievs && grievs.length > 0) setGrievanceTicketsState(grievs);
        if (facs && facs.length > 0) setFacultyMembersState(facs);
      } catch (e) {
        console.warn('Supabase college load note:', e);
      }
    };

    loadFromSupabase();
  }, []);

  const handleUpdateSubmissions = (updated: typeof submissions) => {
    setSubmissionsState(updated);
    for (const item of updated) {
      syncSubmissionToSupabase(item);
    }
  };

  const handleUpdateAttendance = (updated: typeof attendanceRecords) => {
    setAttendanceRecordsState(updated);
    for (const item of updated) {
      syncAttendanceToSupabase(item);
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

  // Form state for student returns
  const [returnForm, setReturnForm] = useState({
    academic_year: '2026-2027',
    course: 'B.Ed' as StudentReturn['course'],
    total_students: 100,
    remarks: ''
  });
  const [submitting, setSubmitting] = useState(false);

  // Filter circulars
  const filteredCirculars = circulars.filter(c => {
    return c.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
           c.ref_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
           c.category.toLowerCase().includes(searchTerm.toLowerCase());
  });

  // Filter returns submitted by this college
  const myReturns = studentReturns.filter(s => s.college_code === collegeProfile?.college_code || s.college_id === collegeProfile?.id);

  const handleSubmitReturn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!collegeProfile) return;

    setSubmitting(true);
    await submitStudentReturn({
      college_id: collegeProfile.id,
      college_name: collegeProfile.college_name,
      college_code: collegeProfile.college_code,
      academic_year: returnForm.academic_year,
      course: returnForm.course,
      total_students: Number(returnForm.total_students),
      remarks: returnForm.remarks
    });

    onShowToast('Return Submitted', `Student return for ${returnForm.course} (${returnForm.academic_year}) transmitted to TNTEU.`, 'success');
    setReturnForm({
      academic_year: '2026-2027',
      course: 'B.Ed',
      total_students: 100,
      remarks: ''
    });
    setSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-4 sm:p-6 md:p-8 font-sans relative">
      <div className="absolute inset-0 bg-geometric-dots opacity-30 pointer-events-none" />

      <div className="max-w-7xl mx-auto space-y-8 relative z-10">

        {/* College Header Banner (Geometric Balance style) */}
        <div className="bg-[#003366] text-white border-b-4 border-amber-500 rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start space-x-4">
            <div className="p-4 bg-white/10 border-2 border-amber-500/50 text-amber-400 rounded-2xl shadow-md shrink-0 mt-1">
              <GraduationCap className="w-10 h-10" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-0.5 rounded-full bg-amber-500 text-slate-950 text-[10px] font-black uppercase tracking-widest">
                  TNTEU Affiliated Institution
                </span>
                <span className="text-xs text-blue-100 font-medium">• District: <strong className="text-white">{collegeProfile?.district || 'Chennai'}</strong></span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-white mt-1 uppercase tracking-tight">
                {collegeProfile?.college_name || user?.name || 'Affiliated College'}
              </h2>
              <p className="text-xs text-blue-100 mt-1 flex flex-wrap items-center gap-3 font-medium">
                <span>College Code: <strong className="text-amber-300">{collegeProfile?.college_code || 'TNTEU10402'}</strong></span>
                <span>•</span>
                <span>Affiliation No: <strong>{collegeProfile?.affiliation_number || 'AFF/2026/0892'}</strong></span>
              </p>
            </div>
          </div>

          {/* Affiliation Status Badge */}
          <div className="flex items-center space-x-3 shrink-0 bg-white/10 p-3.5 rounded-2xl border border-white/10">
            <div>
              <p className="text-[10px] text-blue-100 font-bold uppercase tracking-wider">Affiliation Status</p>
              <div className="flex items-center space-x-1.5 mt-0.5">
                <span className={`w-2.5 h-2.5 rounded-full ${
                  collegeProfile?.status === 'approved' ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                }`} />
                <span className={`text-sm font-black uppercase ${
                  collegeProfile?.status === 'approved' ? 'text-emerald-300' : 'text-amber-300'
                }`}>
                  {collegeProfile?.status || 'approved'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Warning Banner if pending approval */}
        {collegeProfile?.status === 'pending' && (
          <div className="p-4 bg-amber-500/10 border-2 border-amber-500 rounded-2xl text-amber-900 text-xs flex items-center space-x-3 shadow-sm">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
            <div>
              <p className="font-extrabold text-amber-950 uppercase">College Affiliation Under University Review</p>
              <p className="mt-0.5 font-medium">
                Your college profile and affiliation credentials are currently being reviewed by the TNTEU CDC inspection committee.
              </p>
            </div>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex items-center space-x-2 border-b-2 border-slate-200 pb-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab('circulars')}
            className={`px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold flex items-center space-x-2 transition-all whitespace-nowrap uppercase tracking-wide ${
              activeTab === 'circulars'
                ? 'bg-[#003366] text-white shadow-md'
                : 'bg-white text-slate-600 hover:text-[#003366] border-2 border-slate-200'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>University Orders ({circulars.length})</span>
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
            <span>Submit Eligibility Returns</span>
          </button>

          <button
            onClick={() => setActiveTab('submissions')}
            className={`px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold flex items-center space-x-2 transition-all whitespace-nowrap uppercase tracking-wide ${
              activeTab === 'submissions'
                ? 'bg-[#003366] text-white shadow-md'
                : 'bg-white text-slate-600 hover:text-[#003366] border-2 border-slate-200'
            }`}
          >
            <UploadCloud className="w-4 h-4 text-amber-400" />
            <span>Document Submissions</span>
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
            <span>Attendance Status</span>
          </button>

          <button
            onClick={() => setActiveTab('faculty')}
            className={`px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold flex items-center space-x-2 transition-all whitespace-nowrap uppercase tracking-wide ${
              activeTab === 'faculty'
                ? 'bg-[#003366] text-white shadow-md'
                : 'bg-white text-slate-600 hover:text-[#003366] border-2 border-slate-200'
            }`}
          >
            <Users className="w-4 h-4 text-emerald-400" />
            <span>Faculty Management</span>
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
            <span>Grievance Desk</span>
          </button>

          <button
            onClick={() => setActiveTab('affiliation')}
            className={`px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold flex items-center space-x-2 transition-all whitespace-nowrap uppercase tracking-wide ${
              activeTab === 'affiliation'
                ? 'bg-[#003366] text-white shadow-md'
                : 'bg-white text-slate-600 hover:text-[#003366] border-2 border-slate-200'
            }`}
          >
            <Award className="w-4 h-4" />
            <span>Affiliation & Renewal</span>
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
            <span>College Profile</span>
          </button>
        </div>

        {/* TAB 1: CIRCULARS */}
        {activeTab === 'circulars' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between bg-white p-4 rounded-2xl border-2 border-slate-200 shadow-sm">
              <h3 className="text-base font-bold text-[#003366]">University Orders & Official Notifications</h3>
              <div className="relative w-64">
                <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search orders..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs text-slate-800 font-medium focus:outline-none focus:border-[#003366]"
                />
              </div>
            </div>

            <div className="space-y-3">
              {filteredCirculars.map((circ) => (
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
        )}

        {/* TAB 2: STUDENT RETURNS SUBMISSION */}
        {activeTab === 'returns' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Submit Form */}
            <div className="lg:col-span-1 bg-white border-2 border-slate-200 p-6 rounded-3xl space-y-4 shadow-md">
              <h3 className="text-lg font-bold text-[#003366] flex items-center space-x-2">
                <Plus className="w-5 h-5 text-amber-500" />
                <span>Submit Student Admission Return</span>
              </h3>

              <form onSubmit={handleSubmitReturn} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Academic Year</label>
                  <select
                    value={returnForm.academic_year}
                    onChange={e => setReturnForm({ ...returnForm, academic_year: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none"
                  >
                    <option value="2026-2027">2026-2027</option>
                    <option value="2025-2026">2025-2026</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Degree Course</label>
                  <select
                    value={returnForm.course}
                    onChange={e => setReturnForm({ ...returnForm, course: e.target.value as any })}
                    className="w-full px-3.5 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none"
                  >
                    <option value="B.Ed">B.Ed (Bachelor of Education)</option>
                    <option value="M.Ed">M.Ed (Master of Education)</option>
                    <option value="B.Sc.B.Ed">Integrated B.Sc.B.Ed</option>
                    <option value="B.A.B.Ed">Integrated B.A.B.Ed</option>
                    <option value="Ph.D">Ph.D Education</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Total Enrolled Candidates</label>
                  <input
                    type="number"
                    required
                    min={1}
                    max={200}
                    value={returnForm.total_students}
                    onChange={e => setReturnForm({ ...returnForm, total_students: Number(e.target.value) })}
                    className="w-full px-3.5 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs text-slate-800 font-medium focus:outline-none focus:border-[#003366]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Remarks / Certificate Link</label>
                  <textarea
                    rows={3}
                    placeholder="Provide details or cloud verification link..."
                    value={returnForm.remarks}
                    onChange={e => setReturnForm({ ...returnForm, remarks: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs text-slate-800 font-medium focus:outline-none focus:border-[#003366]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 bg-[#003366] hover:bg-blue-900 text-white font-extrabold rounded-xl text-xs shadow-lg flex items-center justify-center space-x-2 transition-all disabled:opacity-50"
                >
                  {submitting ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Transmit Return to TNTEU</span>
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Submitted Returns Table */}
            <div className="lg:col-span-2 bg-white border-2 border-slate-200 p-6 rounded-3xl space-y-4 shadow-md">
              <h3 className="text-lg font-bold text-[#003366]">Submitted Returns History</h3>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-700">
                  <thead className="bg-slate-100 text-slate-600 uppercase font-bold border-b-2 border-slate-200">
                    <tr>
                      <th className="p-3">Course</th>
                      <th className="p-3">Academic Year</th>
                      <th className="p-3">Enrolled</th>
                      <th className="p-3">Submitted</th>
                      <th className="p-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 font-medium">
                    {myReturns.map((r) => (
                      <tr key={r.id}>
                        <td className="p-3 font-bold text-[#003366]">{r.course}</td>
                        <td className="p-3">{r.academic_year}</td>
                        <td className="p-3 font-bold text-slate-800">{r.total_students}</td>
                        <td className="p-3">{r.submitted_date}</td>
                        <td className="p-3">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                            r.status === 'Verified' ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' : 'bg-amber-100 text-amber-800 border border-amber-300'
                          }`}>
                            {r.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* MODULE 5: COLLEGE SUBMISSION PORTAL */}
        {activeTab === 'submissions' && (
          <CollegeSubmissionPortal
            submissions={submissions}
            onSubmitNew={(newSub) => handleUpdateSubmissions([newSub, ...submissions])}
            onShowToast={onShowToast}
            collegeName={collegeProfile?.college_name || user?.name || 'Affiliated College'}
            collegeCode={collegeProfile?.college_code || 'TNTEU10402'}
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

        {/* MODULE 7: FACULTY MANAGEMENT */}
        {activeTab === 'faculty' && (
          <FacultyManagement
            facultyList={facultyMembers}
            onUpdateFaculty={handleUpdateFaculty}
            onShowToast={onShowToast}
            collegeName={collegeProfile?.college_name || user?.name || 'Affiliated College'}
            collegeCode={collegeProfile?.college_code || 'TNTEU10402'}
            district={collegeProfile?.district || 'Chennai'}
          />
        )}

        {/* MODULE 6: GRIEVANCE MANAGEMENT */}
        {activeTab === 'grievances' && (
          <GrievanceManagement
            tickets={grievanceTickets}
            onUpdateTickets={handleUpdateGrievances}
            onShowToast={onShowToast}
            isAdmin={false}
          />
        )}

        {/* TAB 3: AFFILIATION & RENEWAL */}
        {activeTab === 'affiliation' && (
          <div className="bg-white border-2 border-slate-200 p-8 rounded-3xl space-y-6 max-w-3xl shadow-md">
            <h3 className="text-xl font-bold text-[#003366] flex items-center space-x-2">
              <Award className="w-6 h-6 text-amber-500" />
              <span>University Affiliation Details & Renewal</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 bg-slate-50 rounded-2xl border-2 border-slate-100">
                <span className="text-slate-400 font-bold uppercase">Affiliation Number</span>
                <p className="text-sm font-bold text-slate-800 mt-1">{collegeProfile?.affiliation_number || 'TNTEU/AFF/2026/0892'}</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border-2 border-slate-100">
                <span className="text-slate-400 font-bold uppercase">College Code</span>
                <p className="text-sm font-bold text-[#003366] mt-1">{collegeProfile?.college_code || 'TNTEU10402'}</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border-2 border-slate-100">
                <span className="text-slate-400 font-bold uppercase">District CDC Zone</span>
                <p className="text-sm font-bold text-slate-800 mt-1">{collegeProfile?.district || 'Chennai'}</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border-2 border-slate-100">
                <span className="text-slate-400 font-bold uppercase">Principal Head</span>
                <p className="text-sm font-bold text-slate-800 mt-1">{collegeProfile?.principal_name || 'Dr. Principal'}</p>
              </div>
            </div>

            <div className="p-4 bg-blue-50 border-2 border-blue-200 rounded-2xl flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-[#003366]">Affiliation Continuation 2026-2027</p>
                <p className="text-xs text-slate-600 mt-0.5 font-medium">Submit annual inspection report and NCTE NOC to request renewal.</p>
              </div>
              <button
                onClick={() => onShowToast('Renewal Application Dispatched', 'Affiliation continuation request sent to University CDC.', 'success')}
                className="px-4 py-2 bg-[#003366] hover:bg-blue-900 text-white text-xs font-bold rounded-xl transition-colors shrink-0 shadow"
              >
                Apply for Renewal
              </button>
            </div>
          </div>
        )}

        {/* TAB 4: PROFILE */}
        {activeTab === 'profile' && (
          <div className="max-w-2xl bg-white border-2 border-slate-200 rounded-3xl p-8 space-y-6 shadow-md">
            <h3 className="text-xl font-bold text-[#003366] flex items-center space-x-2">
              <UserCheck className="w-6 h-6 text-amber-500" />
              <span>College Profile Credentials</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 bg-slate-50 rounded-2xl border-2 border-slate-100">
                <span className="text-slate-400 font-bold uppercase">College Name</span>
                <p className="text-sm font-bold text-slate-800 mt-1">{collegeProfile?.college_name || user?.name}</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border-2 border-slate-100">
                <span className="text-slate-400 font-bold uppercase">Principal Name</span>
                <p className="text-sm font-bold text-slate-800 mt-1">{collegeProfile?.principal_name}</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border-2 border-slate-100">
                <span className="text-slate-400 font-bold uppercase">Official College Email</span>
                <p className="text-sm font-bold text-slate-800 mt-1">{collegeProfile?.email || user?.email}</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border-2 border-slate-100">
                <span className="text-slate-400 font-bold uppercase">Contact Mobile</span>
                <p className="text-sm font-bold text-slate-800 mt-1">{collegeProfile?.mobile || '9842104521'}</p>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

