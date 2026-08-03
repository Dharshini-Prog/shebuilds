export type UserRole = 'admin' | 'college';

export interface UserProfile {
  id: string;
  role: UserRole;
  name: string;
  email: string;
  mobile: string;
  created_at: string;
  verified: boolean;
}

export interface CollegeProfile {
  id: string; // matches auth user id
  college_name: string;
  college_code: string;
  affiliation_number: string;
  district: string;
  principal_name: string;
  email: string;
  mobile: string;
  status: 'pending' | 'approved' | 'rejected' | 'suspended';
  created_at?: string;
}

export interface AdminProfile {
  id: string; // matches auth user id
  employee_id: string;
  department: string;
  designation: string;
  email: string;
  name: string;
  mobile: string;
  created_at?: string;
}

export interface CircularNotice {
  id: string;
  title: string;
  ref_number: string;
  category: 'Academic' | 'Examination' | 'Affiliation' | 'General' | 'Urgent';
  content: string;
  published_date: string;
  issued_by: string;
  file_url?: string;
  target_district?: string;
}

export interface StudentReturn {
  id: string;
  college_id: string;
  college_name: string;
  college_code: string;
  academic_year: string;
  course: 'B.Ed' | 'M.Ed' | 'B.Sc.B.Ed' | 'B.A.B.Ed' | 'M.Phil' | 'Ph.D';
  total_students: number;
  submitted_date: string;
  status: 'Draft' | 'Submitted' | 'Verified' | 'Requires Revision';
  remarks?: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message: string;
}

export const TN_DISTRICTS = [
  'Ariyalur',
  'Chengalpattu',
  'Chennai',
  'Coimbatore',
  'Cuddalore',
  'Dharmapuri',
  'Dindigul',
  'Erode',
  'Kallakurichi',
  'Kanchipuram',
  'Kanyakumari',
  'Karur',
  'Krishnagiri',
  'Madurai',
  'Mayiladuthurai',
  'Nagapattinam',
  'Namakkal',
  'Nilgiris',
  'Perambalur',
  'Pudukkottai',
  'Ramanathapuram',
  'Ranipet',
  'Salem',
  'Sivaganga',
  'Tenkasi',
  'Thanjavur',
  'Theni',
  'Thoothukudi',
  'Tiruchirappalli',
  'Tirunelveli',
  'Tirupathur',
  'Tiruppur',
  'Tiruvallur',
  'Tiruvannamalai',
  'Tiruvarur',
  'Vellore',
  'Viluppuram',
  'Virudhunagar'
] as const;

export type District = typeof TN_DISTRICTS[number];

// MODULE 1: QR BASED ANSWER SCRIPT MANAGEMENT
export interface AnswerScriptMap {
  id: string;
  qr_id: string;
  register_number: string;
  student_name: string;
  college_name: string;
  programme: string;
  semester: string;
  subject_code: string;
  subject_name: string;
  max_marks: number;
  theory_marks?: number;
  internal_marks?: number;
  attendance_marks?: number;
  practical_marks?: number;
  total_marks?: number;
  result?: 'PASS' | 'FAIL' | 'DISTINCTION' | 'PENDING';
  remarks?: string;
  status: 'Ready for Evaluation' | 'Evaluated' | 'Verified' | 'Published';
  mapped_at: string;
  evaluated_at?: string;
  verified_at?: string;
}

// MODULE 2: ATTENDANCE COMPLIANCE ENGINE
export interface AttendanceRecord {
  id: string;
  student_name: string;
  register_number: string;
  college_name: string;
  college_code: string;
  programme: string;
  semester: string;
  total_working_days: number;
  days_attended: number;
  attendance_percentage: number;
  attendance_marks: number; // Rules: 97-100=5, 93-96=4, 89-92=3, 85-88=2, 81-84=1, <=80=0
  eligibility: 'Eligible' | 'Condonation' | 'Not Eligible';
  status: 'Verified' | 'Pending Audit' | 'Requires Condonation Fee';
  updated_at: string;
}

// MODULE 3: CERTIFICATE MANAGEMENT
export type CertificateType = 
  | 'Degree' 
  | 'Provisional' 
  | 'Migration' 
  | 'Transcript' 
  | 'Duplicate' 
  | 'Rank' 
  | 'Certificate Correction' 
  | 'Genuineness'
  | 'Conduct';

export interface CertificateRequest {
  id: string;
  certificate_id: string;
  certificate_type: CertificateType;
  student_name: string;
  register_number: string;
  college_name: string;
  college_code: string;
  programme: string;
  passing_year: string;
  issue_date?: string;
  digital_signature?: string;
  qr_verification_url?: string;
  status: 'Pending Review' | 'Approved' | 'Digitally Signed' | 'Dispatched' | 'Rejected';
  requested_date: string;
  remarks?: string;
}

// MODULE 4: AI FEEDBACK ANALYTICS
export type FeedbackCategory = 
  | 'Curriculum Feedback' 
  | 'Teaching Practice Feedback' 
  | 'Examination Feedback' 
  | 'Infrastructure Feedback';

export interface AIFeedbackItem {
  id: string;
  category: FeedbackCategory;
  college_name: string;
  raw_feedback: string;
  ai_summary: string;
  approval_pct: number;
  improvement_pct: number;
  sentiment: 'Positive' | 'Constructive' | 'Critical';
  top_suggestions: string[];
  recommendation: string;
  submitted_date: string;
}

// MODULE 5: COLLEGE SUBMISSION PORTAL
export type SubmissionCategory = 
  | 'Attendance' 
  | 'Internal Marks' 
  | 'Teaching Practice Documents' 
  | 'Certificate Requests' 
  | 'Curriculum & Infrastructure Feedback'
  | 'Faculty Profiles';

export interface CollegeSubmission {
  id: string;
  college_name: string;
  college_code: string;
  category: SubmissionCategory;
  title: string;
  description: string;
  file_count: number;
  submitted_date: string;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Needs Correction';
  admin_remarks?: string;
}

// MODULE 6: GRIEVANCE MANAGEMENT
export type GrievanceCategory = 
  | 'Certificate Issue' 
  | 'Revaluation' 
  | 'Mark Correction' 
  | 'Syllabus Suggestion' 
  | 'Technical Issue'
  | 'Faculty Qualification Verification';

export interface TimelineEvent {
  stage: 'Submitted' | 'Under Review' | 'Resolved';
  timestamp: string;
  note: string;
  updated_by: string;
}

export interface GrievanceTicket {
  id: string;
  ticket_number: string;
  college_name: string;
  college_code: string;
  category: GrievanceCategory;
  subject: string;
  description: string;
  assigned_officer?: string;
  status: 'Submitted' | 'Under Review' | 'Resolved';
  timeline: TimelineEvent[];
  created_at: string;
}

// MODULE 7: FACULTY MANAGEMENT & APPROVAL
export type FacultyApprovalStatus = 'Pending Approval' | 'Approved' | 'Rejected' | 'Needs Clarification';

export interface FacultyMember {
  id: string; // matches faculty_id UUID
  faculty_id?: string;
  college_id: string;
  college_name: string;
  college_code: string;
  district?: string;
  faculty_name: string;
  employee_id: string;
  designation: string;
  department: string;
  qualification: string;
  experience: number; // in years
  specialization: string;
  official_email: string;
  phone: string;
  joining_date: string;
  employment_type: 'Permanent' | 'Contract' | 'Adjunct' | 'Guest' | string;
  photo_url?: string;
  resume_url?: string;
  appointment_order_url?: string;
  qualification_cert_url?: string;
  approval_status: FacultyApprovalStatus;
  remarks?: string;
  research_interests?: string;
  subjects_handled?: string;
  publications?: string;
  awards?: string;
  training_programmes?: string;
  created_at: string;
  updated_at?: string;
}

export interface FacultyDocument {
  document_id: string;
  faculty_id: string;
  document_type: string; // Resume | Qualification Certificate | Appointment Order | Photo | Other
  document_name: string;
  storage_url: string;
  uploaded_at: string;
}


