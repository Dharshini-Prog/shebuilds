import { supabase, getSupabaseCredentials } from './supabase';
import { 
  CollegeProfile, 
  CircularNotice, 
  StudentReturn, 
  AnswerScriptMap, 
  AttendanceRecord, 
  CertificateRequest, 
  AIFeedbackItem, 
  CollegeSubmission, 
  GrievanceTicket,
  FacultyMember,
  FacultyDocument
} from '../types';

export interface StudentRecord {
  student_id: string;
  register_number: string;
  student_name: string;
  college_id?: string;
  college_name?: string;
  college_code?: string;
  programme: string;
  semester: string;
  attendance_percentage: number;
  attendance_marks: number;
  exam_eligibility: string;
}

export interface InternalMarkRecord {
  id: string;
  student_id?: string;
  register_number: string;
  student_name: string;
  college_id?: string;
  assignments: number;
  seminars: number;
  observation: number;
  internal_tests: number;
  attendance_marks: number;
  final_internal_marks: number;
  updated_at?: string;
}

// -------------------------------------------------------------
// SUPABASE READ / FETCH OPERATORS
// -------------------------------------------------------------

export async function fetchCollegesFromSupabase(): Promise<CollegeProfile[] | null> {
  const { isConfigured } = getSupabaseCredentials();
  if (!isConfigured) return null;
  try {
    const { data, error } = await supabase.from('college_profiles').select('*').order('created_at', { ascending: false });
    if (error || !data || data.length === 0) return null;
    return data as CollegeProfile[];
  } catch {
    return null;
  }
}

export async function fetchCircularsFromSupabase(): Promise<CircularNotice[] | null> {
  const { isConfigured } = getSupabaseCredentials();
  if (!isConfigured) return null;
  try {
    const { data, error } = await supabase.from('circulars').select('*').order('created_at', { ascending: false });
    if (error || !data || data.length === 0) return null;
    return data as CircularNotice[];
  } catch {
    return null;
  }
}

export async function fetchStudentReturnsFromSupabase(): Promise<StudentReturn[] | null> {
  const { isConfigured } = getSupabaseCredentials();
  if (!isConfigured) return null;
  try {
    const { data, error } = await supabase.from('student_returns').select('*').order('created_at', { ascending: false });
    if (error || !data || data.length === 0) return null;
    return data as StudentReturn[];
  } catch {
    return null;
  }
}

export async function fetchCertificatesFromSupabase(): Promise<CertificateRequest[] | null> {
  const { isConfigured } = getSupabaseCredentials();
  if (!isConfigured) return null;
  try {
    const { data, error } = await supabase.from('certificates').select('*').order('created_at', { ascending: false });
    if (error || !data || data.length === 0) return null;
    return data as CertificateRequest[];
  } catch {
    return null;
  }
}

export async function fetchAnswerScriptsFromSupabase(): Promise<AnswerScriptMap[] | null> {
  const { isConfigured } = getSupabaseCredentials();
  if (!isConfigured) return null;
  try {
    const { data, error } = await supabase.from('answer_scripts').select('*').order('created_at', { ascending: false });
    if (error || !data || data.length === 0) return null;
    return data as AnswerScriptMap[];
  } catch {
    return null;
  }
}

export async function fetchAttendanceRecordsFromSupabase(): Promise<AttendanceRecord[] | null> {
  const { isConfigured } = getSupabaseCredentials();
  if (!isConfigured) return null;
  try {
    const { data, error } = await supabase.from('attendance').select('*').order('created_at', { ascending: false });
    if (error || !data || data.length === 0) return null;
    return data as AttendanceRecord[];
  } catch {
    return null;
  }
}

export async function fetchGrievanceTicketsFromSupabase(): Promise<GrievanceTicket[] | null> {
  const { isConfigured } = getSupabaseCredentials();
  if (!isConfigured) return null;
  try {
    const { data, error } = await supabase.from('grievances').select('*').order('created_at', { ascending: false });
    if (error || !data || data.length === 0) return null;
    return data as GrievanceTicket[];
  } catch {
    return null;
  }
}

export async function fetchAIFeedbackFromSupabase(): Promise<AIFeedbackItem[] | null> {
  const { isConfigured } = getSupabaseCredentials();
  if (!isConfigured) return null;
  try {
    const { data, error } = await supabase.from('feedback').select('*').order('created_at', { ascending: false });
    if (error || !data || data.length === 0) return null;
    return data as AIFeedbackItem[];
  } catch {
    return null;
  }
}

export async function fetchCollegeSubmissionsFromSupabase(): Promise<CollegeSubmission[] | null> {
  const { isConfigured } = getSupabaseCredentials();
  if (!isConfigured) return null;
  try {
    const { data, error } = await supabase.from('college_submissions').select('*').order('created_at', { ascending: false });
    if (error || !data || data.length === 0) return null;
    return data as CollegeSubmission[];
  } catch {
    return null;
  }
}

export async function fetchStudentsFromSupabase(): Promise<StudentRecord[] | null> {
  const { isConfigured } = getSupabaseCredentials();
  if (!isConfigured) return null;
  try {
    const { data, error } = await supabase.from('students').select('*').order('created_at', { ascending: false });
    if (error || !data || data.length === 0) return null;
    return data as StudentRecord[];
  } catch {
    return null;
  }
}

export async function fetchInternalMarksFromSupabase(): Promise<InternalMarkRecord[] | null> {
  const { isConfigured } = getSupabaseCredentials();
  if (!isConfigured) return null;
  try {
    const { data, error } = await supabase.from('internal_marks').select('*').order('updated_at', { ascending: false });
    if (error || !data || data.length === 0) return null;
    return data as InternalMarkRecord[];
  } catch {
    return null;
  }
}

// -------------------------------------------------------------
// SUPABASE WRITE / PERSISTENCE OPERATORS
// -------------------------------------------------------------

export async function syncCertificateToSupabase(cert: CertificateRequest) {
  const { isConfigured } = getSupabaseCredentials();
  if (!isConfigured) return;
  try {
    await supabase.from('certificates').upsert([
      {
        certificate_id: cert.certificate_id,
        id: cert.id,
        student_id: cert.register_number,
        student_name: cert.student_name,
        register_number: cert.register_number,
        certificate_type: cert.certificate_type,
        issue_date: cert.issue_date || cert.requested_date,
        qr_code: cert.qr_verification_url || `https://tnteu.ac.in/verify/${cert.certificate_id}`,
        qr_verification_url: cert.qr_verification_url || `https://tnteu.ac.in/verify/${cert.certificate_id}`,
        digital_signature: cert.digital_signature || 'Signed - Dr. M. Soundararajan, Registrar i/c',
        status: cert.status,
        college_name: cert.college_name,
        college_code: cert.college_code,
        programme: cert.programme,
        passing_year: cert.passing_year,
        requested_date: cert.requested_date,
        remarks: cert.remarks
      }
    ], { onConflict: 'certificate_id' });
  } catch (e) {
    console.warn('Error syncing certificate to Supabase:', e);
  }
}

export async function syncAnswerScriptToSupabase(script: AnswerScriptMap) {
  const { isConfigured } = getSupabaseCredentials();
  if (!isConfigured) return;
  try {
    await supabase.from('answer_scripts').upsert([
      {
        qr_id: script.qr_id,
        id: script.id,
        student_id: script.register_number,
        register_number: script.register_number,
        student_name: script.student_name,
        college_name: script.college_name,
        programme: script.programme,
        subject: script.subject_name,
        subject_code: script.subject_code,
        subject_name: script.subject_name,
        semester: script.semester,
        max_marks: script.max_marks,
        mapping_status: script.status,
        theory_marks: script.theory_marks,
        internal_marks: script.internal_marks,
        attendance_marks: script.attendance_marks,
        practical_marks: script.practical_marks,
        total_marks: script.total_marks,
        result: script.result,
        remarks: script.remarks,
        evaluation_status: script.status,
        status: script.status,
        mapped_at: script.mapped_at,
        evaluated_at: script.evaluated_at,
        verified_at: script.verified_at
      }
    ], { onConflict: 'qr_id' });
  } catch (e) {
    console.warn('Error syncing answer script to Supabase:', e);
  }
}

export async function syncAttendanceToSupabase(att: AttendanceRecord) {
  const { isConfigured } = getSupabaseCredentials();
  if (!isConfigured) return;
  try {
    await supabase.from('attendance').upsert([
      {
        attendance_id: att.id,
        student_id: att.register_number,
        register_number: att.register_number,
        student_name: att.student_name,
        college_id: att.college_code,
        college_code: att.college_code,
        college_name: att.college_name,
        programme: att.programme,
        semester: att.semester,
        date: att.updated_at,
        total_working_days: att.total_working_days,
        days_attended: att.days_attended,
        percentage: att.attendance_percentage,
        attendance_marks: att.attendance_marks,
        eligibility: att.eligibility,
        status: att.status,
        updated_at: att.updated_at
      }
    ], { onConflict: 'attendance_id' });

    // Synchronize to students table
    await supabase.from('students').upsert([
      {
        student_id: att.register_number,
        register_number: att.register_number,
        student_name: att.student_name,
        college_id: att.college_code,
        college_name: att.college_name,
        college_code: att.college_code,
        programme: att.programme,
        semester: att.semester,
        attendance_percentage: att.attendance_percentage,
        attendance_marks: att.attendance_marks,
        exam_eligibility: att.eligibility
      }
    ], { onConflict: 'student_id' });
  } catch (e) {
    console.warn('Error syncing attendance to Supabase:', e);
  }
}

export async function syncGrievanceToSupabase(ticket: GrievanceTicket) {
  const { isConfigured } = getSupabaseCredentials();
  if (!isConfigured) return;
  try {
    await supabase.from('grievances').upsert([
      {
        ticket_id: ticket.id,
        id: ticket.id,
        ticket_number: ticket.ticket_number,
        college_id: ticket.college_code,
        college_name: ticket.college_name,
        college_code: ticket.college_code,
        category: ticket.category,
        subject: ticket.subject,
        description: ticket.description,
        status: ticket.status,
        assigned_officer: ticket.assigned_officer,
        timeline: ticket.timeline
      }
    ], { onConflict: 'ticket_id' });
  } catch (e) {
    console.warn('Error syncing grievance to Supabase:', e);
  }
}

export async function syncAIFeedbackToSupabase(item: AIFeedbackItem) {
  const { isConfigured } = getSupabaseCredentials();
  if (!isConfigured) return;
  try {
    await supabase.from('feedback').upsert([
      {
        feedback_id: item.id,
        id: item.id,
        college_id: item.college_name,
        college_name: item.college_name,
        category: item.category,
        feedback_text: item.raw_feedback,
        raw_feedback: item.raw_feedback,
        ai_summary: item.ai_summary,
        sentiment: item.sentiment,
        approval_percentage: item.approval_pct,
        approval_pct: item.approval_pct,
        improvement_pct: item.improvement_pct,
        top_suggestions: item.top_suggestions,
        recommendation: item.recommendation,
        submitted_date: item.submitted_date
      }
    ], { onConflict: 'feedback_id' });
  } catch (e) {
    console.warn('Error syncing feedback to Supabase:', e);
  }
}

export async function syncSubmissionToSupabase(sub: CollegeSubmission) {
  const { isConfigured } = getSupabaseCredentials();
  if (!isConfigured) return;
  try {
    await supabase.from('college_submissions').upsert([
      {
        id: sub.id,
        college_id: sub.college_code,
        college_name: sub.college_name,
        college_code: sub.college_code,
        category: sub.category,
        doc_type: sub.category,
        title: sub.title,
        description: sub.description,
        file_count: sub.file_count,
        submitted_date: sub.submitted_date,
        status: sub.status,
        admin_remarks: sub.admin_remarks,
        verification_notes: sub.admin_remarks
      }
    ], { onConflict: 'id' });
  } catch (e) {
    console.warn('Error syncing submission to Supabase:', e);
  }
}

export async function syncInternalMarksToSupabase(marks: InternalMarkRecord) {
  const { isConfigured } = getSupabaseCredentials();
  if (!isConfigured) return;
  try {
    await supabase.from('internal_marks').upsert([
      {
        id: marks.id,
        student_id: marks.register_number,
        register_number: marks.register_number,
        student_name: marks.student_name,
        college_id: marks.college_id,
        assignments: marks.assignments,
        seminars: marks.seminars,
        observation: marks.observation,
        internal_tests: marks.internal_tests,
        attendance_marks: marks.attendance_marks,
        final_internal_marks: marks.final_internal_marks,
        updated_at: new Date().toISOString()
      }
    ], { onConflict: 'id' });
  } catch (e) {
    console.warn('Error syncing internal marks to Supabase:', e);
  }
}

export async function uploadFileToSupabaseStorage(
  bucket: 'certificates' | 'documents' | 'qr_codes' | 'reports' | 'faculty-resumes' | 'faculty-documents' | 'faculty-photos',
  fileName: string,
  file: File | Blob
): Promise<string | null> {
  const { isConfigured } = getSupabaseCredentials();
  if (!isConfigured) return null;
  try {
    const { data, error } = await supabase.storage.from(bucket).upload(fileName, file, {
      upsert: true
    });
    if (error || !data) return null;
    const { data: publicUrlData } = supabase.storage.from(bucket).getPublicUrl(data.path);
    return publicUrlData?.publicUrl || null;
  } catch (e) {
    console.warn('Supabase Storage upload error:', e);
    return null;
  }
}

// -------------------------------------------------------------
// FACULTY MANAGEMENT & APPROVAL SUPABASE DB OPERATORS
// -------------------------------------------------------------

export async function fetchFacultyFromSupabase(): Promise<FacultyMember[] | null> {
  const { isConfigured } = getSupabaseCredentials();
  if (!isConfigured) return null;
  try {
    const { data, error } = await supabase.from('faculty').select('*').order('created_at', { ascending: false });
    if (error || !data || data.length === 0) return null;
    return data.map((item: any) => ({
      ...item,
      id: item.faculty_id || item.id,
      faculty_id: item.faculty_id || item.id
    })) as FacultyMember[];
  } catch {
    return null;
  }
}

export async function syncFacultyToSupabase(faculty: FacultyMember) {
  const { isConfigured } = getSupabaseCredentials();
  if (!isConfigured) return;
  try {
    await supabase.from('faculty').upsert([
      {
        faculty_id: faculty.faculty_id || faculty.id,
        college_id: faculty.college_id || faculty.college_code,
        faculty_name: faculty.faculty_name,
        employee_id: faculty.employee_id,
        designation: faculty.designation,
        department: faculty.department,
        qualification: faculty.qualification,
        experience: faculty.experience,
        specialization: faculty.specialization,
        official_email: faculty.official_email,
        phone: faculty.phone,
        joining_date: faculty.joining_date,
        employment_type: faculty.employment_type,
        photo_url: faculty.photo_url,
        resume_url: faculty.resume_url,
        appointment_order_url: faculty.appointment_order_url,
        approval_status: faculty.approval_status,
        remarks: faculty.remarks,
        created_at: faculty.created_at || new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
    ], { onConflict: 'faculty_id' });
  } catch (e) {
    console.warn('Error syncing faculty to Supabase:', e);
  }
}

export async function deleteFacultyFromSupabase(facultyId: string) {
  const { isConfigured } = getSupabaseCredentials();
  if (!isConfigured) return;
  try {
    await supabase.from('faculty').delete().eq('faculty_id', facultyId);
  } catch (e) {
    console.warn('Error deleting faculty from Supabase:', e);
  }
}

export async function fetchFacultyDocumentsFromSupabase(facultyId: string): Promise<FacultyDocument[] | null> {
  const { isConfigured } = getSupabaseCredentials();
  if (!isConfigured) return null;
  try {
    const { data, error } = await supabase.from('faculty_documents').select('*').eq('faculty_id', facultyId);
    if (error || !data) return null;
    return data as FacultyDocument[];
  } catch {
    return null;
  }
}

export async function syncFacultyDocumentToSupabase(doc: FacultyDocument) {
  const { isConfigured } = getSupabaseCredentials();
  if (!isConfigured) return;
  try {
    await supabase.from('faculty_documents').upsert([
      {
        document_id: doc.document_id,
        faculty_id: doc.faculty_id,
        document_type: doc.document_type,
        document_name: doc.document_name,
        storage_url: doc.storage_url,
        uploaded_at: doc.uploaded_at || new Date().toISOString()
      }
    ], { onConflict: 'document_id' });
  } catch (e) {
    console.warn('Error syncing faculty document to Supabase:', e);
  }
}

