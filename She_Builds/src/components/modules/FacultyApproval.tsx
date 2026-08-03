import React, { useState } from 'react';
import {
  Users,
  CheckCircle,
  Clock,
  XCircle,
  HelpCircle,
  Search,
  Filter,
  Eye,
  FileText,
  Download,
  ExternalLink,
  MessageSquare,
  Building,
  GraduationCap,
  Award,
  X,
  Briefcase
} from 'lucide-react';
import { FacultyMember, TN_DISTRICTS } from '../../types';
import { syncFacultyToSupabase } from '../../lib/supabaseDb';
import { ResumeViewerModal } from './ResumeViewerModal';

interface Props {
  facultyList: FacultyMember[];
  onUpdateFaculty: (updated: FacultyMember[]) => void;
  onShowToast: (title: string, message: string, type: 'success' | 'error' | 'info') => void;
}

export const FacultyApproval: React.FC<Props> = ({
  facultyList,
  onUpdateFaculty,
  onShowToast
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [districtFilter, setDistrictFilter] = useState('All');
  const [collegeFilter, setCollegeFilter] = useState('All');
  const [qualificationFilter, setQualificationFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Viewing resume or profile
  const [viewingProfile, setViewingProfile] = useState<FacultyMember | null>(null);
  const [viewingResumeUrl, setViewingResumeUrl] = useState<{ url: string; name: string; facultyName?: string } | null>(null);

  // Action modal state (Approve / Reject / Clarification)
  const [actionModalFaculty, setActionModalFaculty] = useState<FacultyMember | null>(null);
  const [actionType, setActionType] = useState<'Approved' | 'Rejected' | 'Needs Clarification'>('Approved');
  const [adminRemarks, setAdminRemarks] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  // Statistics
  const totalFacultyAcrossColleges = facultyList.length;
  const pendingApprovals = facultyList.filter(f => f.approval_status === 'Pending Approval').length;
  const approvedCount = facultyList.filter(f => f.approval_status === 'Approved').length;
  const rejectedCount = facultyList.filter(f => f.approval_status === 'Rejected').length;

  // Extract unique colleges
  const uniqueColleges = Array.from(new Set(facultyList.map(f => f.college_name))).filter(Boolean);

  // Filter list
  const filteredFaculty = facultyList.filter(f => {
    const matchesSearch = f.faculty_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          f.college_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          f.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          f.employee_id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDistrict = districtFilter === 'All' || f.district === districtFilter;
    const matchesCollege = collegeFilter === 'All' || f.college_name === collegeFilter;
    const matchesQualification = qualificationFilter === 'All' || f.qualification.toLowerCase().includes(qualificationFilter.toLowerCase());
    const matchesStatus = statusFilter === 'All' || f.approval_status === statusFilter;

    return matchesSearch && matchesDistrict && matchesCollege && matchesQualification && matchesStatus;
  });

  const handleOpenActionModal = (fac: FacultyMember, status: 'Approved' | 'Rejected' | 'Needs Clarification') => {
    setActionModalFaculty(fac);
    setActionType(status);
    setAdminRemarks(fac.remarks || '');
  };

  const handleConfirmAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actionModalFaculty) return;

    if (actionType === 'Rejected' && !adminRemarks.trim()) {
      onShowToast('Remarks Required', 'Please provide reason/remarks when rejecting a faculty approval.', 'error');
      return;
    }

    setIsProcessing(true);
    try {
      const updatedObj: FacultyMember = {
        ...actionModalFaculty,
        approval_status: actionType,
        remarks: adminRemarks.trim() || `Status updated to ${actionType} by TNTEU Qualification Committee.`,
        updated_at: new Date().toISOString()
      };

      const newList = facultyList.map(f => f.id === actionModalFaculty.id ? updatedObj : f);
      onUpdateFaculty(newList);
      await syncFacultyToSupabase(updatedObj);

      onShowToast(
        `Faculty ${actionType}`,
        `${actionModalFaculty.faculty_name}'s qualification status updated to ${actionType}.`,
        actionType === 'Approved' ? 'success' : actionType === 'Rejected' ? 'error' : 'info'
      );

      setActionModalFaculty(null);
      setAdminRemarks('');
    } catch (e: any) {
      onShowToast('Action Failed', e.message || 'Error updating status', 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  const getStatusBadge = (status: FacultyMember['approval_status']) => {
    switch (status) {
      case 'Approved':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-300">
            <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
            Approved
          </span>
        );
      case 'Pending Approval':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold border border-amber-300">
            <Clock className="w-3.5 h-3.5 text-amber-600" />
            Pending Approval
          </span>
        );
      case 'Rejected':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-100 text-red-800 text-xs font-bold border border-red-300">
            <XCircle className="w-3.5 h-3.5 text-red-600" />
            Rejected
          </span>
        );
      case 'Needs Clarification':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-bold border border-blue-300">
            <HelpCircle className="w-3.5 h-3.5 text-blue-600" />
            Needs Clarification
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border-2 border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 bg-amber-500 text-slate-950 text-xs font-black rounded-full uppercase tracking-wider">
              TNTEU Admin Desk
            </span>
          </div>
          <h2 className="text-2xl font-black text-slate-900 mt-1 flex items-center gap-2">
            <Users className="w-7 h-7 text-[#003366]" />
            Faculty Qualification Approval
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Review faculty profiles, PDF resumes in Supabase Storage, appointment orders, and verify NCTE/TNTEU teacher qualification standards.
          </p>
        </div>
      </div>

      {/* Overview Statistics Banner */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => setStatusFilter('All')}
          className={`bg-white p-5 rounded-2xl border-2 shadow-sm flex items-center gap-4 text-left transition-all ${
            statusFilter === 'All' ? 'border-[#003366] ring-2 ring-[#003366]/20 bg-blue-50/30' : 'border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="p-3 bg-blue-100 text-[#003366] rounded-xl font-bold">
            <Building className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900">{totalFacultyAcrossColleges}</div>
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Faculty</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter('Pending Approval')}
          className={`bg-white p-5 rounded-2xl border-2 shadow-sm flex items-center gap-4 text-left transition-all ${
            statusFilter === 'Pending Approval' ? 'border-amber-500 ring-2 ring-amber-500/20 bg-amber-50/30' : 'border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="p-3 bg-amber-100 text-amber-700 rounded-xl font-bold">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-amber-700">{pendingApprovals}</div>
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Pending Approvals</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter('Approved')}
          className={`bg-white p-5 rounded-2xl border-2 shadow-sm flex items-center gap-4 text-left transition-all ${
            statusFilter === 'Approved' ? 'border-emerald-500 ring-2 ring-emerald-500/20 bg-emerald-50/30' : 'border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="p-3 bg-emerald-100 text-emerald-700 rounded-xl font-bold">
            <CheckCircle className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-emerald-700">{approvedCount}</div>
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Approved Faculty</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter('Rejected')}
          className={`bg-white p-5 rounded-2xl border-2 shadow-sm flex items-center gap-4 text-left transition-all ${
            statusFilter === 'Rejected' ? 'border-red-500 ring-2 ring-red-500/20 bg-red-50/30' : 'border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="p-3 bg-red-100 text-red-700 rounded-xl font-bold">
            <XCircle className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-red-700">{rejectedCount}</div>
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Rejected Profiles</div>
          </div>
        </button>
      </div>

      {/* Main Table Container */}
      <div className="bg-white rounded-3xl border-2 border-slate-200 shadow-sm overflow-hidden">
        {/* Filter Bar */}
        <div className="p-5 bg-slate-50 border-b border-slate-200 space-y-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by faculty name, college, department, or employee ID..."
                className="w-full pl-10 pr-4 py-2.5 bg-white border-2 border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-[#003366] outline-none font-medium"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">District:</label>
              <select
                value={districtFilter}
                onChange={(e) => setDistrictFilter(e.target.value)}
                className="w-full px-3 py-2 bg-white border-2 border-slate-200 rounded-xl text-xs font-medium focus:outline-none"
              >
                <option value="All">All Districts</option>
                {TN_DISTRICTS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">College:</label>
              <select
                value={collegeFilter}
                onChange={(e) => setCollegeFilter(e.target.value)}
                className="w-full px-3 py-2 bg-white border-2 border-slate-200 rounded-xl text-xs font-medium focus:outline-none"
              >
                <option value="All">All Colleges</option>
                {uniqueColleges.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Qualification:</label>
              <select
                value={qualificationFilter}
                onChange={(e) => setQualificationFilter(e.target.value)}
                className="w-full px-3 py-2 bg-white border-2 border-slate-200 rounded-xl text-xs font-medium focus:outline-none"
              >
                <option value="All">All Qualifications</option>
                <option value="Ph.D">Ph.D Holders</option>
                <option value="NET">NET / SET Qualified</option>
                <option value="M.Ed">M.Ed.</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Approval Status:</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-3 py-2 bg-white border-2 border-slate-200 rounded-xl text-xs font-medium focus:outline-none"
              >
                <option value="All">All Statuses</option>
                <option value="Pending Approval">Pending Approval</option>
                <option value="Approved">Approved</option>
                <option value="Needs Clarification">Needs Clarification</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-100 text-slate-700 text-[11px] font-black uppercase tracking-wider border-b border-slate-200">
                <th className="py-3.5 px-4">College Name</th>
                <th className="py-3.5 px-4">Faculty Name</th>
                <th className="py-3.5 px-4">Qualification</th>
                <th className="py-3.5 px-4">Exp</th>
                <th className="py-3.5 px-4">Resume</th>
                <th className="py-3.5 px-4">Documents</th>
                <th className="py-3.5 px-4">Approval Status</th>
                <th className="py-3.5 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs text-slate-800 font-medium">
              {filteredFaculty.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400 font-bold">
                    No faculty submissions match the selected filters.
                  </td>
                </tr>
              ) : (
                filteredFaculty.map((fac) => (
                  <tr key={fac.id} className="hover:bg-amber-50/40 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{fac.college_name}</div>
                      <div className="text-[11px] text-slate-500 font-mono">
                        {fac.college_code} • {fac.district || 'Tamil Nadu'}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={fac.photo_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'}
                          alt={fac.faculty_name}
                          className="w-8 h-8 rounded-full object-cover border border-amber-400 shrink-0"
                        />
                        <div>
                          <div className="font-bold text-slate-900">{fac.faculty_name}</div>
                          <div className="text-[11px] text-slate-500">{fac.designation} ({fac.department})</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 bg-blue-50 text-[#003366] border border-blue-200 rounded font-bold text-[11px]">
                        {fac.qualification}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-bold">{fac.experience} Yrs</td>
                    <td className="py-3.5 px-4">
                      {fac.resume_url ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setViewingResumeUrl({ url: fac.resume_url!, name: `${fac.faculty_name}_Resume.pdf`, facultyName: fac.faculty_name })}
                            className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-900 rounded-lg font-bold text-[11px] border border-amber-200 transition-colors"
                          >
                            View
                          </button>
                          <a
                            href={fac.resume_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1 text-slate-500 hover:text-slate-800"
                            title="Download PDF Resume"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setViewingResumeUrl({ url: '', name: `${fac.faculty_name}_Resume.pdf`, facultyName: fac.faculty_name })}
                          className="px-2 py-0.5 bg-slate-100 hover:bg-amber-50 text-slate-500 hover:text-amber-800 rounded-lg font-semibold text-[11px] border border-slate-200 transition-colors"
                        >
                          Pending PDF
                        </button>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1 text-[11px]">
                        {fac.appointment_order_url && (
                          <a
                            href={fac.appointment_order_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded font-semibold flex items-center gap-1"
                          >
                            <Briefcase className="w-3 h-3 text-amber-600" /> Appt Order
                          </a>
                        )}
                        {fac.qualification_cert_url && (
                          <a
                            href={fac.qualification_cert_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded font-semibold flex items-center gap-1"
                          >
                            <GraduationCap className="w-3 h-3 text-blue-600" /> Cert
                          </a>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">{getStatusBadge(fac.approval_status)}</td>
                    <td className="py-3.5 px-4 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          title="View Full Profile Details"
                          onClick={() => setViewingProfile(fac)}
                          className="p-1.5 bg-slate-100 hover:bg-blue-100 text-[#003366] rounded-lg transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        <button
                          title="Approve Faculty Qualification"
                          onClick={() => handleOpenActionModal(fac, 'Approved')}
                          className="p-1.5 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 rounded-lg transition-colors font-bold text-xs"
                        >
                          <CheckCircle className="w-4 h-4" />
                        </button>

                        <button
                          title="Reject Faculty"
                          onClick={() => handleOpenActionModal(fac, 'Rejected')}
                          className="p-1.5 bg-red-100 hover:bg-red-200 text-red-800 rounded-lg transition-colors font-bold text-xs"
                        >
                          <XCircle className="w-4 h-4" />
                        </button>

                        <button
                          title="Request Clarification"
                          onClick={() => handleOpenActionModal(fac, 'Needs Clarification')}
                          className="p-1.5 bg-blue-100 hover:bg-blue-200 text-blue-800 rounded-lg transition-colors font-bold text-xs"
                        >
                          <HelpCircle className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL 1: ACTION / APPROVAL DECISION DIALOG */}
      {actionModalFaculty && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl border-2 border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="font-black text-slate-900 text-base flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-amber-500" />
                Process Faculty Approval: {actionType}
              </h3>
              <button
                onClick={() => setActionModalFaculty(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-1 text-xs">
              <div><strong>Faculty Name:</strong> {actionModalFaculty.faculty_name}</div>
              <div><strong>College:</strong> {actionModalFaculty.college_name}</div>
              <div><strong>Designation & Dept:</strong> {actionModalFaculty.designation} ({actionModalFaculty.department})</div>
              <div><strong>Qualification:</strong> {actionModalFaculty.qualification}</div>
            </div>

            <form onSubmit={handleConfirmAction} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Target Approval Status *
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActionType('Approved')}
                    className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all border ${
                      actionType === 'Approved'
                        ? 'bg-emerald-600 text-white border-emerald-700 shadow-md'
                        : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    }`}
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => setActionType('Needs Clarification')}
                    className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all border ${
                      actionType === 'Needs Clarification'
                        ? 'bg-blue-600 text-white border-blue-700 shadow-md'
                        : 'bg-blue-50 text-blue-800 border-blue-200'
                    }`}
                  >
                    Request Clarification
                  </button>
                  <button
                    type="button"
                    onClick={() => setActionType('Rejected')}
                    className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all border ${
                      actionType === 'Rejected'
                        ? 'bg-red-600 text-white border-red-700 shadow-md'
                        : 'bg-red-50 text-red-800 border-red-200'
                    }`}
                  >
                    Reject
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  TNTEU Admin Remarks & Decision Notes {actionType === 'Rejected' && '*'}
                </label>
                <textarea
                  rows={3}
                  required={actionType === 'Rejected'}
                  placeholder="Add official remarks, approval order ref numbers, or qualification clarification guidelines..."
                  value={adminRemarks}
                  onChange={(e) => setAdminRemarks(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-[#003366] outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setActionModalFaculty(null)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isProcessing}
                  className={`px-5 py-2 text-white font-black rounded-xl text-xs shadow-md ${
                    actionType === 'Approved'
                      ? 'bg-emerald-600 hover:bg-emerald-700'
                      : actionType === 'Rejected'
                      ? 'bg-red-600 hover:bg-red-700'
                      : 'bg-blue-600 hover:bg-blue-700'
                  }`}
                >
                  {isProcessing ? 'Updating Supabase...' : `Confirm ${actionType}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: RESUME VIEWER */}
      {viewingResumeUrl && (
        <ResumeViewerModal
          resumeUrl={viewingResumeUrl.url}
          fileName={viewingResumeUrl.name}
          facultyName={viewingResumeUrl.facultyName}
          onClose={() => setViewingResumeUrl(null)}
        />
      )}

      {/* MODAL 3: FACULTY PROFILE VIEW */}
      {viewingProfile && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl border-2 border-slate-200">
            <div className="p-5 bg-[#003366] text-white flex items-center justify-between border-b-4 border-amber-500">
              <div className="flex items-center gap-3">
                <img
                  src={viewingProfile.photo_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'}
                  alt={viewingProfile.faculty_name}
                  className="w-12 h-12 rounded-full object-cover border-2 border-amber-400 shadow-md"
                />
                <div>
                  <h3 className="font-black text-lg text-white">{viewingProfile.faculty_name}</h3>
                  <div className="text-xs text-amber-300 font-medium">
                    {viewingProfile.designation} • {viewingProfile.department}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setViewingProfile(null)}
                className="p-1.5 text-slate-300 hover:text-white rounded-xl"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Approval status banner */}
              <div className="p-4 bg-slate-50 border-2 border-slate-200 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-500 font-bold block">Approval Status:</span>
                  <div className="mt-1">{getStatusBadge(viewingProfile.approval_status)}</div>
                </div>
                {viewingProfile.remarks && (
                  <div className="text-xs text-slate-700 max-w-md bg-amber-50 border border-amber-200 p-2.5 rounded-xl">
                    <strong>Remarks:</strong> {viewingProfile.remarks}
                  </div>
                )}
              </div>

              {/* Grid details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h4 className="text-xs font-black uppercase tracking-wider text-[#003366] border-b border-slate-200 pb-1">
                    College & Contact Details
                  </h4>
                  <div className="text-xs space-y-2 text-slate-700">
                    <div><strong>College Name:</strong> {viewingProfile.college_name}</div>
                    <div><strong>College Code:</strong> {viewingProfile.college_code} ({viewingProfile.district || 'Tamil Nadu'})</div>
                    <div><strong>Faculty ID:</strong> {viewingProfile.employee_id}</div>
                    <div><strong>Official Email:</strong> {viewingProfile.official_email}</div>
                    <div><strong>Phone:</strong> {viewingProfile.phone}</div>
                    <div><strong>Employment Type:</strong> {viewingProfile.employment_type}</div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="text-xs font-black uppercase tracking-wider text-[#003366] border-b border-slate-200 pb-1">
                    Qualifications & Teaching Exp
                  </h4>
                  <div className="text-xs space-y-2 text-slate-700">
                    <div><strong>Qualification:</strong> {viewingProfile.qualification}</div>
                    <div><strong>Experience:</strong> {viewingProfile.experience} Years</div>
                    <div><strong>Specialization:</strong> {viewingProfile.specialization}</div>
                    <div><strong>Date of Joining:</strong> {viewingProfile.joining_date}</div>
                  </div>
                </div>
              </div>

              {/* Research & Publications */}
              <div className="space-y-3">
                <h4 className="text-xs font-black uppercase tracking-wider text-[#003366] border-b border-slate-200 pb-1">
                  Research & Academic Credentials
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <strong className="block text-slate-900 mb-1">Subjects Handled:</strong>
                    <span className="text-slate-600">{viewingProfile.subjects_handled || 'Pedagogy Subjects'}</span>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <strong className="block text-slate-900 mb-1">Publications:</strong>
                    <span className="text-slate-600">{viewingProfile.publications || 'N/A'}</span>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <strong className="block text-slate-900 mb-1">Awards:</strong>
                    <span className="text-slate-600">{viewingProfile.awards || 'N/A'}</span>
                  </div>
                </div>
              </div>

              {/* Documents */}
              <div className="space-y-3">
                <h4 className="text-xs font-black uppercase tracking-wider text-[#003366] border-b border-slate-200 pb-1">
                  Submitted Supabase Documents
                </h4>
                <div className="flex flex-wrap items-center gap-3">
                  {viewingProfile.resume_url && (
                    <button
                      onClick={() => {
                        setViewingProfile(null);
                        setViewingResumeUrl({ url: viewingProfile.resume_url!, name: `${viewingProfile.faculty_name}_Resume.pdf`, facultyName: viewingProfile.faculty_name });
                      }}
                      className="px-4 py-2 bg-amber-100 hover:bg-amber-200 text-amber-950 rounded-xl text-xs font-bold flex items-center gap-2 border border-amber-300"
                    >
                      <FileText className="w-4 h-4" /> View PDF Resume
                    </button>
                  )}
                  {viewingProfile.appointment_order_url && (
                    <a
                      href={viewingProfile.appointment_order_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold flex items-center gap-2 border border-slate-300"
                    >
                      <Briefcase className="w-4 h-4" /> View Appointment Order
                    </a>
                  )}
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-100 border-t border-slate-200 flex justify-end gap-2">
              <button
                onClick={() => {
                  const fac = viewingProfile;
                  setViewingProfile(null);
                  handleOpenActionModal(fac, 'Approved');
                }}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold"
              >
                Approve Faculty
              </button>
              <button
                onClick={() => setViewingProfile(null)}
                className="px-5 py-2 bg-slate-800 text-white rounded-xl text-xs font-bold"
              >
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
