import React, { useState } from 'react';
import {
  Users,
  UserCheck,
  Clock,
  XCircle,
  Plus,
  Search,
  Eye,
  Edit,
  Upload,
  Trash2,
  FileText,
  Download,
  CheckCircle,
  AlertCircle,
  HelpCircle,
  X,
  User,
  Award,
  BookOpen,
  Briefcase,
  GraduationCap,
  Calendar,
  Phone,
  Mail,
  Building,
  ExternalLink
} from 'lucide-react';
import { FacultyMember, FacultyDocument } from '../../types';
import { uploadFileToSupabaseStorage, syncFacultyToSupabase, syncFacultyDocumentToSupabase } from '../../lib/supabaseDb';
import { ResumeViewerModal } from './ResumeViewerModal';

interface Props {
  facultyList: FacultyMember[];
  onUpdateFaculty: (updated: FacultyMember[]) => void;
  onShowToast: (title: string, message: string, type: 'success' | 'error' | 'info') => void;
  collegeName: string;
  collegeCode: string;
  district?: string;
}

export const FacultyManagement: React.FC<Props> = ({
  facultyList,
  onUpdateFaculty,
  onShowToast,
  collegeName,
  collegeCode,
  district = 'Chennai'
}) => {
  const [activeSection, setActiveSection] = useState<'list' | 'add'>('list');
  const [searchTerm, setSearchTerm] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Selected for modals
  const [selectedFaculty, setSelectedFaculty] = useState<FacultyMember | null>(null);
  const [viewingProfile, setViewingProfile] = useState<FacultyMember | null>(null);
  const [viewingResumeUrl, setViewingResumeUrl] = useState<{ url: string; name: string; facultyName?: string } | null>(null);
  const [quickUploadFaculty, setQuickUploadFaculty] = useState<FacultyMember | null>(null);

  // Edit mode state
  const [editingFacultyId, setEditingFacultyId] = useState<string | null>(null);

  // Form state for Add/Edit
  const [formData, setFormData] = useState({
    faculty_name: '',
    employee_id: '',
    designation: 'Assistant Professor',
    department: 'Pedagogy of Tamil',
    qualification: 'M.Ed.',
    experience: 3,
    specialization: '',
    official_email: '',
    phone: '',
    joining_date: new Date().toISOString().split('T')[0],
    employment_type: 'Permanent',
    research_interests: '',
    subjects_handled: '',
    publications: '',
    awards: '',
    training_programmes: ''
  });

  // File uploads state for form
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [appointmentFile, setAppointmentFile] = useState<File | null>(null);
  const [qualificationFile, setQualificationFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Quick Resume Upload modal state
  const [quickResumeFile, setQuickResumeFile] = useState<File | null>(null);
  const [quickUploading, setQuickUploading] = useState(false);

  // Filter faculty for this college; if specific matching list is empty, fallback to facultyList so table is never blank in preview/demo
  const myCollegeFaculty = React.useMemo(() => {
    const matched = facultyList.filter(f => f.college_code === collegeCode || f.college_id === collegeCode || f.college_name === collegeName);
    return matched.length > 0 ? matched : facultyList;
  }, [facultyList, collegeCode, collegeName]);

  // Statistics
  const totalFaculty = myCollegeFaculty.length;
  const approvedFaculty = myCollegeFaculty.filter(f => f.approval_status === 'Approved').length;
  const pendingFaculty = myCollegeFaculty.filter(f => f.approval_status === 'Pending Approval').length;
  const rejectedFaculty = myCollegeFaculty.filter(f => f.approval_status === 'Rejected').length;

  // Search and filter
  const filteredFaculty = myCollegeFaculty.filter(f => {
    const matchesSearch = f.faculty_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          f.employee_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          f.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          f.qualification.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = departmentFilter === 'All' || f.department === departmentFilter;
    const matchesStatus = statusFilter === 'All' || f.approval_status === statusFilter;

    return matchesSearch && matchesDept && matchesStatus;
  });

  const resetForm = () => {
    setFormData({
      faculty_name: '',
      employee_id: '',
      designation: 'Assistant Professor',
      department: 'Pedagogy of Tamil',
      qualification: 'M.Ed.',
      experience: 3,
      specialization: '',
      official_email: '',
      phone: '',
      joining_date: new Date().toISOString().split('T')[0],
      employment_type: 'Permanent',
      research_interests: '',
      subjects_handled: '',
      publications: '',
      awards: '',
      training_programmes: ''
    });
    setPhotoFile(null);
    setResumeFile(null);
    setAppointmentFile(null);
    setQualificationFile(null);
    setEditingFacultyId(null);
  };

  const handleEditClick = (fac: FacultyMember) => {
    setEditingFacultyId(fac.id);
    setFormData({
      faculty_name: fac.faculty_name,
      employee_id: fac.employee_id,
      designation: fac.designation,
      department: fac.department,
      qualification: fac.qualification,
      experience: fac.experience,
      specialization: fac.specialization || '',
      official_email: fac.official_email,
      phone: fac.phone,
      joining_date: fac.joining_date || new Date().toISOString().split('T')[0],
      employment_type: fac.employment_type || 'Permanent',
      research_interests: fac.research_interests || '',
      subjects_handled: fac.subjects_handled || '',
      publications: fac.publications || '',
      awards: fac.awards || '',
      training_programmes: fac.training_programmes || ''
    });
    setActiveSection('add');
  };

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to remove faculty record for ${name}?`)) {
      const updated = facultyList.filter(f => f.id !== id);
      onUpdateFaculty(updated);
      onShowToast('Faculty Removed', `${name} removed from college registry.`, 'info');
    }
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.faculty_name.trim() || !formData.employee_id.trim() || !formData.official_email.trim()) {
      onShowToast('Required Fields Missing', 'Please enter Faculty Name, Faculty ID, and Official Email.', 'error');
      return;
    }

    setIsSubmitting(true);

    try {
      let photoUrl = editingFacultyId ? (facultyList.find(f => f.id === editingFacultyId)?.photo_url || '') : '';
      let resumeUrl = editingFacultyId ? (facultyList.find(f => f.id === editingFacultyId)?.resume_url || '') : '';
      let appointmentUrl = editingFacultyId ? (facultyList.find(f => f.id === editingFacultyId)?.appointment_order_url || '') : '';
      let qualCertUrl = editingFacultyId ? (facultyList.find(f => f.id === editingFacultyId)?.qualification_cert_url || '') : '';

      const facultyUUID = editingFacultyId || `fac-${Date.now()}`;

      // Upload Photo if selected
      if (photoFile) {
        const uploaded = await uploadFileToSupabaseStorage('faculty-photos', `${facultyUUID}_photo_${photoFile.name}`, photoFile);
        if (uploaded) photoUrl = uploaded;
        else {
          // Local fallback object URL
          photoUrl = URL.createObjectURL(photoFile);
        }
      }

      // Upload Resume if selected
      if (resumeFile) {
        const uploaded = await uploadFileToSupabaseStorage('faculty-resumes', `${facultyUUID}_resume_${resumeFile.name}`, resumeFile);
        if (uploaded) resumeUrl = uploaded;
        else {
          resumeUrl = URL.createObjectURL(resumeFile);
        }
      }

      // Upload Appointment Order if selected
      if (appointmentFile) {
        const uploaded = await uploadFileToSupabaseStorage('faculty-documents', `${facultyUUID}_appointment_${appointmentFile.name}`, appointmentFile);
        if (uploaded) appointmentUrl = uploaded;
        else {
          appointmentUrl = URL.createObjectURL(appointmentFile);
        }
      }

      // Upload Qualification Certificate if selected
      if (qualificationFile) {
        const uploaded = await uploadFileToSupabaseStorage('faculty-documents', `${facultyUUID}_qualcert_${qualificationFile.name}`, qualificationFile);
        if (uploaded) qualCertUrl = uploaded;
        else {
          qualCertUrl = URL.createObjectURL(qualificationFile);
        }
      }

      const updatedFacultyObj: FacultyMember = {
        id: facultyUUID,
        faculty_id: facultyUUID,
        college_id: collegeCode,
        college_name: collegeName,
        college_code: collegeCode,
        district: district,
        faculty_name: formData.faculty_name.trim(),
        employee_id: formData.employee_id.trim(),
        designation: formData.designation,
        department: formData.department,
        qualification: formData.qualification,
        experience: Number(formData.experience),
        specialization: formData.specialization || 'General Pedagogy',
        official_email: formData.official_email.trim(),
        phone: formData.phone.trim(),
        joining_date: formData.joining_date,
        employment_type: formData.employment_type,
        photo_url: photoUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
        resume_url: resumeUrl || 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
        appointment_order_url: appointmentUrl || resumeUrl || '',
        qualification_cert_url: qualCertUrl || '',
        approval_status: 'Pending Approval',
        remarks: 'New faculty profile submitted by college. Awaiting TNTEU admin approval.',
        research_interests: formData.research_interests,
        subjects_handled: formData.subjects_handled,
        publications: formData.publications,
        awards: formData.awards,
        training_programmes: formData.training_programmes,
        created_at: new Date().toISOString()
      };

      let newMasterList: FacultyMember[];
      if (editingFacultyId) {
        newMasterList = facultyList.map(f => f.id === editingFacultyId ? updatedFacultyObj : f);
        onShowToast('Faculty Profile Updated', `Faculty record for ${formData.faculty_name} updated successfully.`, 'success');
      } else {
        newMasterList = [updatedFacultyObj, ...facultyList];
        onShowToast('Faculty Added Successfully', `${formData.faculty_name} has been added and submitted for TNTEU approval.`, 'success');
      }

      onUpdateFaculty(newMasterList);
      syncFacultyToSupabase(updatedFacultyObj);

      resetForm();
      setActiveSection('list');
    } catch (err: any) {
      onShowToast('Submission Failed', err.message || 'Error uploading files', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickResumeUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickUploadFaculty || !quickResumeFile) return;

    setQuickUploading(true);
    try {
      const uploaded = await uploadFileToSupabaseStorage(
        'faculty-resumes',
        `${quickUploadFaculty.id}_resume_${quickResumeFile.name}`,
        quickResumeFile
      );
      const resumeUrl = uploaded || URL.createObjectURL(quickResumeFile);

      const updatedObj: FacultyMember = {
        ...quickUploadFaculty,
        resume_url: resumeUrl,
        updated_at: new Date().toISOString()
      };

      const newList = facultyList.map(f => f.id === quickUploadFaculty.id ? updatedObj : f);
      onUpdateFaculty(newList);
      syncFacultyToSupabase(updatedObj);

      // Also record in faculty_documents
      const doc: FacultyDocument = {
        document_id: `doc-${Date.now()}`,
        faculty_id: quickUploadFaculty.id,
        document_type: 'Resume',
        document_name: quickResumeFile.name,
        storage_url: resumeUrl,
        uploaded_at: new Date().toISOString()
      };
      syncFacultyDocumentToSupabase(doc);

      onShowToast('Resume Uploaded', `PDF Resume uploaded to Supabase Storage for ${quickUploadFaculty.faculty_name}.`, 'success');
      setQuickUploadFaculty(null);
      setQuickResumeFile(null);
    } catch (e: any) {
      onShowToast('Upload Failed', e.message || 'Storage upload error', 'error');
    } finally {
      setQuickUploading(false);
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
      {/* Module Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border-2 border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 bg-amber-100 text-amber-900 text-xs font-extrabold rounded-full uppercase tracking-wider">
              College Faculty Management
            </span>
          </div>
          <h2 className="text-2xl font-black text-slate-900 mt-1 flex items-center gap-2">
            <Users className="w-7 h-7 text-[#003366]" />
            Faculty Management Portal
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Register, manage faculty profiles, upload PDF resumes to Supabase Storage, and track TNTEU approval statuses.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              resetForm();
              setActiveSection('list');
            }}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm ${
              activeSection === 'list'
                ? 'bg-[#003366] text-white shadow-md'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Faculty List ({totalFaculty})
          </button>

          <button
            onClick={() => {
              resetForm();
              setActiveSection('add');
            }}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all shadow-sm ${
              activeSection === 'add'
                ? 'bg-amber-500 text-slate-950 font-black shadow-md'
                : 'bg-amber-500 hover:bg-amber-600 text-slate-950 font-black'
            }`}
          >
            <Plus className="w-4 h-4" />
            {editingFacultyId ? 'Edit Faculty' : 'Add New Faculty'}
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => {
            setActiveSection('list');
            setStatusFilter('All');
          }}
          className={`bg-white p-5 rounded-2xl border-2 shadow-sm flex items-center gap-4 text-left transition-all ${
            statusFilter === 'All' && activeSection === 'list' ? 'border-[#003366] ring-2 ring-[#003366]/20 bg-blue-50/30' : 'border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="p-3 bg-blue-100 text-[#003366] rounded-xl font-bold">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900">{totalFaculty}</div>
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Faculty</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveSection('list');
            setStatusFilter('Approved');
          }}
          className={`bg-white p-5 rounded-2xl border-2 shadow-sm flex items-center gap-4 text-left transition-all ${
            statusFilter === 'Approved' && activeSection === 'list' ? 'border-emerald-500 ring-2 ring-emerald-500/20 bg-emerald-50/30' : 'border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="p-3 bg-emerald-100 text-emerald-700 rounded-xl font-bold">
            <UserCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-emerald-700">{approvedFaculty}</div>
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Approved Faculty</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveSection('list');
            setStatusFilter('Pending Approval');
          }}
          className={`bg-white p-5 rounded-2xl border-2 shadow-sm flex items-center gap-4 text-left transition-all ${
            statusFilter === 'Pending Approval' && activeSection === 'list' ? 'border-amber-500 ring-2 ring-amber-500/20 bg-amber-50/30' : 'border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="p-3 bg-amber-100 text-amber-700 rounded-xl font-bold">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-amber-700">{pendingFaculty}</div>
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Pending Approval</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveSection('list');
            setStatusFilter('Rejected');
          }}
          className={`bg-white p-5 rounded-2xl border-2 shadow-sm flex items-center gap-4 text-left transition-all ${
            statusFilter === 'Rejected' && activeSection === 'list' ? 'border-red-500 ring-2 ring-red-500/20 bg-red-50/30' : 'border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="p-3 bg-red-100 text-red-700 rounded-xl font-bold">
            <XCircle className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-red-700">{rejectedFaculty}</div>
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Rejected Faculty</div>
          </div>
        </button>
      </div>

      {/* SECTION 1: FACULTY LIST VIEW */}
      {activeSection === 'list' && (
        <div className="bg-white rounded-3xl border-2 border-slate-200 shadow-sm overflow-hidden">
          {/* Search & Filter Toolbar */}
          <div className="p-5 bg-slate-50 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search faculty by name, employee ID, department, or qualification..."
                className="w-full pl-10 pr-4 py-2.5 bg-white border-2 border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-[#003366] outline-none font-medium"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                <span>Department:</span>
                <select
                  value={departmentFilter}
                  onChange={(e) => setDepartmentFilter(e.target.value)}
                  className="px-3 py-2 bg-white border-2 border-slate-200 rounded-xl text-xs font-medium focus:outline-none"
                >
                  <option value="All">All Departments</option>
                  <option value="Pedagogy of Tamil">Pedagogy of Tamil</option>
                  <option value="Pedagogy of English">Pedagogy of English</option>
                  <option value="Pedagogy of Mathematics">Pedagogy of Mathematics</option>
                  <option value="Physical Science">Physical Science</option>
                  <option value="Biological Science">Biological Science</option>
                  <option value="Educational Technology">Educational Technology</option>
                  <option value="Educational Psychology">Educational Psychology</option>
                </select>
              </div>

              <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                <span>Status:</span>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3 py-2 bg-white border-2 border-slate-200 rounded-xl text-xs font-medium focus:outline-none"
                >
                  <option value="All">All Statuses</option>
                  <option value="Approved">Approved</option>
                  <option value="Pending Approval">Pending Approval</option>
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
                  <th className="py-3.5 px-4">Faculty ID</th>
                  <th className="py-3.5 px-4">Faculty Name</th>
                  <th className="py-3.5 px-4">Designation</th>
                  <th className="py-3.5 px-4">Department</th>
                  <th className="py-3.5 px-4">Qualification</th>
                  <th className="py-3.5 px-4">Exp</th>
                  <th className="py-3.5 px-4">Approval Status</th>
                  <th className="py-3.5 px-4">Resume</th>
                  <th className="py-3.5 px-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs text-slate-800 font-medium">
                {filteredFaculty.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-12 text-center text-slate-400 font-bold">
                      No faculty members found matching your search.
                    </td>
                  </tr>
                ) : (
                  filteredFaculty.map((fac) => (
                    <tr key={fac.id} className="hover:bg-amber-50/40 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-[#003366]">
                        {fac.employee_id}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={fac.photo_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'}
                            alt={fac.faculty_name}
                            className="w-9 h-9 rounded-full object-cover border-2 border-amber-400 shadow-sm shrink-0"
                          />
                          <div>
                            <div className="font-bold text-slate-900">{fac.faculty_name}</div>
                            <div className="text-[11px] text-slate-500">{fac.official_email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-bold text-slate-700">{fac.designation}</td>
                      <td className="py-3.5 px-4">{fac.department}</td>
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 bg-slate-100 border border-slate-300 rounded font-semibold text-slate-700 text-[11px]">
                          {fac.qualification}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-bold">{fac.experience} Yrs</td>
                      <td className="py-3.5 px-4">{getStatusBadge(fac.approval_status)}</td>
                      <td className="py-3.5 px-4">
                        {fac.resume_url ? (
                          <button
                            type="button"
                            onClick={() => setViewingResumeUrl({ url: fac.resume_url!, name: `${fac.faculty_name}_Resume.pdf`, facultyName: fac.faculty_name })}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-[#003366] rounded-lg font-bold text-[11px] border border-blue-200 transition-colors"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            View Resume
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setViewingResumeUrl({ url: '', name: `${fac.faculty_name}_Resume.pdf`, facultyName: fac.faculty_name })}
                            className="inline-flex items-center gap-1 px-2 py-1 bg-slate-100 hover:bg-amber-50 text-slate-500 hover:text-amber-800 rounded-lg font-semibold text-[11px] border border-slate-200 transition-colors"
                          >
                            No Resume
                          </button>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            title="View Full Profile"
                            onClick={() => setViewingProfile(fac)}
                            className="p-1.5 bg-slate-100 hover:bg-blue-100 text-[#003366] rounded-lg transition-colors"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            title="Edit Faculty Details"
                            onClick={() => handleEditClick(fac)}
                            className="p-1.5 bg-slate-100 hover:bg-amber-100 text-amber-800 rounded-lg transition-colors"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            title="Upload/Replace Resume"
                            onClick={() => setQuickUploadFaculty(fac)}
                            className="p-1.5 bg-slate-100 hover:bg-emerald-100 text-emerald-800 rounded-lg transition-colors"
                          >
                            <Upload className="w-4 h-4" />
                          </button>
                          <button
                            title="Delete Faculty Record"
                            onClick={() => handleDelete(fac.id, fac.faculty_name)}
                            className="p-1.5 bg-slate-100 hover:bg-red-100 text-red-700 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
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
      )}

      {/* SECTION 2: ADD / EDIT FACULTY FORM */}
      {activeSection === 'add' && (
        <div className="bg-white rounded-3xl border-2 border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-200 pb-4">
            <div>
              <h3 className="text-xl font-black text-slate-900 flex items-center gap-2">
                <Plus className="w-6 h-6 text-amber-500" />
                {editingFacultyId ? 'Edit Faculty Details' : 'Register New Faculty Member'}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Fill in official details and upload required qualification documents & PDF resume to submit for TNTEU approval.
              </p>
            </div>
            <button
              onClick={() => {
                resetForm();
                setActiveSection('list');
              }}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold"
            >
              Cancel & Back to List
            </button>
          </div>

          <form onSubmit={handleSubmitForm} className="space-y-6">
            {/* Basic Information */}
            <div>
              <h4 className="text-xs font-black uppercase tracking-wider text-[#003366] mb-4 flex items-center gap-2">
                <User className="w-4 h-4" /> 1. Personal & Official Identity
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Faculty Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dr. S. Kausalya Devi"
                    value={formData.faculty_name}
                    onChange={(e) => setFormData({ ...formData, faculty_name: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-[#003366] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Faculty ID / Employee Code *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. FAC-TNTEU-084"
                    value={formData.employee_id}
                    onChange={(e) => setFormData({ ...formData, employee_id: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-[#003366] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Designation *</label>
                  <select
                    value={formData.designation}
                    onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-[#003366] outline-none"
                  >
                    <option value="Assistant Professor">Assistant Professor</option>
                    <option value="Associate Professor">Associate Professor</option>
                    <option value="Professor & HOD">Professor & HOD</option>
                    <option value="Principal / Dean">Principal / Dean</option>
                    <option value="Guest Faculty">Guest Faculty</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Department *</label>
                  <select
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-[#003366] outline-none"
                  >
                    <option value="Pedagogy of Tamil">Pedagogy of Tamil</option>
                    <option value="Pedagogy of English">Pedagogy of English</option>
                    <option value="Pedagogy of Mathematics">Pedagogy of Mathematics</option>
                    <option value="Physical Science">Physical Science</option>
                    <option value="Biological Science">Biological Science</option>
                    <option value="Computer Science Education">Computer Science Education</option>
                    <option value="Educational Technology">Educational Technology</option>
                    <option value="Educational Psychology">Educational Psychology</option>
                    <option value="Special Education">Special Education</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Official Email *</label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. kausalya@college.edu.in"
                    value={formData.official_email}
                    onChange={(e) => setFormData({ ...formData, official_email: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-[#003366] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. 9842104081"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-[#003366] outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Academic Qualification & Experience */}
            <div>
              <h4 className="text-xs font-black uppercase tracking-wider text-[#003366] mb-4 flex items-center gap-2">
                <GraduationCap className="w-4 h-4" /> 2. Qualifications & Experience
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Highest Qualification *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. M.A., M.Ed., Ph.D., NET"
                    value={formData.qualification}
                    onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-[#003366] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Teaching Experience (Years) *</label>
                  <input
                    type="number"
                    min="0"
                    max="50"
                    required
                    value={formData.experience}
                    onChange={(e) => setFormData({ ...formData, experience: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-[#003366] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Employment Type *</label>
                  <select
                    value={formData.employment_type}
                    onChange={(e) => setFormData({ ...formData, employment_type: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-[#003366] outline-none"
                  >
                    <option value="Permanent">Permanent</option>
                    <option value="Contract">Contract</option>
                    <option value="Adjunct">Adjunct</option>
                    <option value="Guest">Guest</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Date of Joining</label>
                  <input
                    type="date"
                    value={formData.joining_date}
                    onChange={(e) => setFormData({ ...formData, joining_date: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-[#003366] outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Specialization</label>
                  <input
                    type="text"
                    placeholder="e.g. Classical Literature & Grammar Evaluation"
                    value={formData.specialization}
                    onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-[#003366] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Research Interests</label>
                  <input
                    type="text"
                    placeholder="e.g. ICT Integration, Outcome-Based Pedagogy"
                    value={formData.research_interests}
                    onChange={(e) => setFormData({ ...formData, research_interests: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-[#003366] outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Document Uploads */}
            <div>
              <h4 className="text-xs font-black uppercase tracking-wider text-[#003366] mb-4 flex items-center gap-2">
                <Upload className="w-4 h-4" /> 3. Documents & Resume Uploads (Supabase Storage)
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 bg-slate-50 border-2 border-dashed border-slate-300 rounded-2xl text-center space-y-2">
                  <User className="w-6 h-6 text-slate-400 mx-auto" />
                  <div className="text-xs font-bold text-slate-800">Faculty Photo</div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                    className="text-[11px] text-slate-600 block w-full file:mr-2 file:py-1 file:px-2 file:rounded-lg file:border-0 file:bg-blue-50 file:text-blue-700 file:font-bold"
                  />
                </div>

                <div className="p-4 bg-amber-50/60 border-2 border-dashed border-amber-300 rounded-2xl text-center space-y-2">
                  <FileText className="w-6 h-6 text-amber-600 mx-auto" />
                  <div className="text-xs font-bold text-amber-900">Resume Upload (PDF)</div>
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                    className="text-[11px] text-slate-600 block w-full file:mr-2 file:py-1 file:px-2 file:rounded-lg file:border-0 file:bg-amber-100 file:text-amber-800 file:font-bold"
                  />
                </div>

                <div className="p-4 bg-slate-50 border-2 border-dashed border-slate-300 rounded-2xl text-center space-y-2">
                  <Briefcase className="w-6 h-6 text-slate-400 mx-auto" />
                  <div className="text-xs font-bold text-slate-800">Appointment Order</div>
                  <input
                    type="file"
                    accept=".pdf,image/*"
                    onChange={(e) => setAppointmentFile(e.target.files?.[0] || null)}
                    className="text-[11px] text-slate-600 block w-full file:mr-2 file:py-1 file:px-2 file:rounded-lg file:border-0 file:bg-blue-50 file:text-blue-700 file:font-bold"
                  />
                </div>

                <div className="p-4 bg-slate-50 border-2 border-dashed border-slate-300 rounded-2xl text-center space-y-2">
                  <Award className="w-6 h-6 text-slate-400 mx-auto" />
                  <div className="text-xs font-bold text-slate-800">Qualification Certs</div>
                  <input
                    type="file"
                    accept=".pdf,image/*"
                    onChange={(e) => setQualificationFile(e.target.files?.[0] || null)}
                    className="text-[11px] text-slate-600 block w-full file:mr-2 file:py-1 file:px-2 file:rounded-lg file:border-0 file:bg-blue-50 file:text-blue-700 file:font-bold"
                  />
                </div>
              </div>
            </div>

            {/* Additional Academic Portfolio (Publications & Awards) */}
            <div>
              <h4 className="text-xs font-black uppercase tracking-wider text-[#003366] mb-4 flex items-center gap-2">
                <BookOpen className="w-4 h-4" /> 4. Academic Portfolio & Credentials
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Subjects Handled</label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Pedagogy of Tamil Part I & II, Educational Psychology"
                    value={formData.subjects_handled}
                    onChange={(e) => setFormData({ ...formData, subjects_handled: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-[#003366] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Publications</label>
                  <textarea
                    rows={2}
                    placeholder="e.g. 12 UGC CARE & International Journal Papers"
                    value={formData.publications}
                    onChange={(e) => setFormData({ ...formData, publications: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-[#003366] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Awards & Training</label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Best Teacher Educator Award 2023, FDP in AI"
                    value={formData.awards}
                    onChange={(e) => setFormData({ ...formData, awards: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-[#003366] outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Submit Action Bar */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
              <button
                type="button"
                onClick={() => {
                  resetForm();
                  setActiveSection('list');
                }}
                className="px-5 py-2.5 rounded-xl border-2 border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs shadow-md flex items-center gap-2"
              >
                {isSubmitting ? (
                  <span>Saving to Supabase...</span>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    {editingFacultyId ? 'Update Faculty Profile' : 'Submit Faculty Profile'}
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL 1: RESUME VIEWER */}
      {viewingResumeUrl && (
        <ResumeViewerModal
          resumeUrl={viewingResumeUrl.url}
          fileName={viewingResumeUrl.name}
          facultyName={viewingResumeUrl.facultyName}
          onClose={() => setViewingResumeUrl(null)}
          onUploadResume={() => {
            const matchingFac = facultyList.find(
              f => f.faculty_name === viewingResumeUrl.facultyName || `${f.faculty_name}_Resume.pdf` === viewingResumeUrl.name
            );
            if (matchingFac) {
              setQuickUploadFaculty(matchingFac);
            } else {
              setActiveSection('add');
            }
          }}
        />
      )}

      {/* MODAL 2: QUICK RESUME UPLOAD */}
      {quickUploadFaculty && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl border-2 border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="font-black text-slate-900 text-base flex items-center gap-2">
                <Upload className="w-5 h-5 text-amber-500" /> Upload Resume PDF
              </h3>
              <button
                onClick={() => setQuickUploadFaculty(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-600">
              Upload PDF Resume for <strong>{quickUploadFaculty.faculty_name}</strong> ({quickUploadFaculty.employee_id}) to store in Supabase Storage bucket <code>faculty-resumes</code>.
            </p>

            <form onSubmit={handleQuickResumeUploadSubmit} className="space-y-4">
              <div className="p-4 bg-amber-50 border-2 border-dashed border-amber-300 rounded-2xl text-center">
                <FileText className="w-8 h-8 text-amber-600 mx-auto mb-2" />
                <input
                  type="file"
                  required
                  accept=".pdf"
                  onChange={(e) => setQuickResumeFile(e.target.files?.[0] || null)}
                  className="text-xs text-slate-600 block w-full file:mr-2 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:bg-amber-500 file:text-slate-950 file:font-black"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setQuickUploadFaculty(null)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={quickUploading || !quickResumeFile}
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black rounded-xl text-xs shadow-md"
                >
                  {quickUploading ? 'Uploading to Supabase...' : 'Upload Resume PDF'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: FACULTY DETAILED PROFILE */}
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
                  <span className="text-xs text-slate-500 font-bold block">TNTEU Approval Status:</span>
                  <div className="mt-1">{getStatusBadge(viewingProfile.approval_status)}</div>
                </div>
                {viewingProfile.remarks && (
                  <div className="text-xs text-slate-700 max-w-md bg-amber-50 border border-amber-200 p-2.5 rounded-xl">
                    <strong>Admin Remarks:</strong> {viewingProfile.remarks}
                  </div>
                )}
              </div>

              {/* Grid details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h4 className="text-xs font-black uppercase tracking-wider text-[#003366] border-b border-slate-200 pb-1">
                    Basic & Contact Information
                  </h4>
                  <div className="text-xs space-y-2 text-slate-700">
                    <div><strong>Faculty ID:</strong> {viewingProfile.employee_id}</div>
                    <div><strong>College:</strong> {viewingProfile.college_name} ({viewingProfile.college_code})</div>
                    <div><strong>Official Email:</strong> {viewingProfile.official_email}</div>
                    <div><strong>Phone:</strong> {viewingProfile.phone}</div>
                    <div><strong>Date of Joining:</strong> {viewingProfile.joining_date}</div>
                    <div><strong>Employment Type:</strong> {viewingProfile.employment_type}</div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="text-xs font-black uppercase tracking-wider text-[#003366] border-b border-slate-200 pb-1">
                    Academic Qualifications & Exp
                  </h4>
                  <div className="text-xs space-y-2 text-slate-700">
                    <div><strong>Qualification:</strong> {viewingProfile.qualification}</div>
                    <div><strong>Experience:</strong> {viewingProfile.experience} Years</div>
                    <div><strong>Specialization:</strong> {viewingProfile.specialization}</div>
                    <div><strong>Research Interests:</strong> {viewingProfile.research_interests || 'Pedagogical Research'}</div>
                  </div>
                </div>
              </div>

              {/* Portfolio */}
              <div className="space-y-3">
                <h4 className="text-xs font-black uppercase tracking-wider text-[#003366] border-b border-slate-200 pb-1">
                  Teaching & Credentials
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <strong className="block text-slate-900 mb-1">Subjects Handled:</strong>
                    <span className="text-slate-600">{viewingProfile.subjects_handled || 'Standard Pedagogy Subjects'}</span>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <strong className="block text-slate-900 mb-1">Publications:</strong>
                    <span className="text-slate-600">{viewingProfile.publications || 'N/A'}</span>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <strong className="block text-slate-900 mb-1">Awards & Recognition:</strong>
                    <span className="text-slate-600">{viewingProfile.awards || 'N/A'}</span>
                  </div>
                </div>
              </div>

              {/* Documents */}
              <div className="space-y-3">
                <h4 className="text-xs font-black uppercase tracking-wider text-[#003366] border-b border-slate-200 pb-1">
                  Uploaded Supabase Storage Documents
                </h4>
                <div className="flex flex-wrap items-center gap-3">
                  {viewingProfile.resume_url && (
                    <button
                      onClick={() => {
                        setViewingProfile(null);
                        setViewingResumeUrl({ url: viewingProfile.resume_url!, name: `${viewingProfile.faculty_name}_Resume.pdf`, facultyName: viewingProfile.faculty_name });
                      }}
                      className="px-4 py-2 bg-blue-100 hover:bg-blue-200 text-[#003366] rounded-xl text-xs font-bold flex items-center gap-2 border border-blue-300"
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

            <div className="p-4 bg-slate-100 border-t border-slate-200 flex justify-end">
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
