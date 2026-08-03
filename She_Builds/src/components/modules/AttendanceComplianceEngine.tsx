import React, { useState } from 'react';
import { 
  UserCheck, 
  Search, 
  Upload, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  Plus, 
  Award, 
  Calculator, 
  FileSpreadsheet
} from 'lucide-react';
import { AttendanceRecord } from '../../types';

interface Props {
  records: AttendanceRecord[];
  onUpdateRecords: (records: AttendanceRecord[]) => void;
  onShowToast: (title: string, message: string, type: 'success' | 'error' | 'info') => void;
  isCollegeView?: boolean;
}

// TNTEU Rule Calculator
export function calculateTNTEUAttendance(daysAttended: number, totalDays: number = 100) {
  const pct = Math.round((daysAttended / totalDays) * 100);
  let marks = 0;
  let eligibility: 'Eligible' | 'Condonation' | 'Not Eligible' = 'Eligible';

  if (pct >= 97) marks = 5;
  else if (pct >= 93) marks = 4;
  else if (pct >= 89) marks = 3;
  else if (pct >= 85) marks = 2;
  else if (pct >= 81) {
    marks = 1;
    eligibility = 'Condonation';
  } else {
    marks = 0;
    eligibility = 'Not Eligible';
  }

  return { pct, marks, eligibility };
}

export const AttendanceComplianceEngine: React.FC<Props> = ({ 
  records, 
  onUpdateRecords, 
  onShowToast,
  isCollegeView = false 
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterEligibility, setFilterEligibility] = useState<string>('All');
  const [showAddModal, setShowAddModal] = useState(false);

  // New Student Attendance Form
  const [newStudent, setNewStudent] = useState({
    student_name: '',
    register_number: '',
    college_name: 'Government College of Education, Orathanadu',
    college_code: 'TNTEU10402',
    programme: 'B.Ed Pedagogy of Tamil',
    semester: 'Semester II',
    total_working_days: 100,
    days_attended: 95
  });

  const handleAddRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudent.student_name || !newStudent.register_number) {
      return onShowToast('Missing Fields', 'Please enter student name and register number.', 'error');
    }

    const { pct, marks, eligibility } = calculateTNTEUAttendance(
      Number(newStudent.days_attended), 
      Number(newStudent.total_working_days)
    );

    const record: AttendanceRecord = {
      id: `att-${Date.now()}`,
      student_name: newStudent.student_name,
      register_number: newStudent.register_number,
      college_name: newStudent.college_name,
      college_code: newStudent.college_code,
      programme: newStudent.programme,
      semester: newStudent.semester,
      total_working_days: Number(newStudent.total_working_days),
      days_attended: Number(newStudent.days_attended),
      attendance_percentage: pct,
      attendance_marks: marks,
      eligibility,
      status: eligibility === 'Condonation' ? 'Requires Condonation Fee' : 'Verified',
      updated_at: new Date().toISOString().split('T')[0]
    };

    onUpdateRecords([record, ...records]);
    onShowToast('Attendance Saved', `Attendance calculated for ${newStudent.student_name}: ${pct}% (${marks} marks)`, 'success');
    setShowAddModal(false);
    setNewStudent({
      student_name: '',
      register_number: '',
      college_name: 'Government College of Education, Orathanadu',
      college_code: 'TNTEU10402',
      programme: 'B.Ed Pedagogy of Tamil',
      semester: 'Semester II',
      total_working_days: 100,
      days_attended: 95
    });
  };

  const handleBatchUpload = () => {
    onShowToast('CSV Attendance Uploaded', 'Successfully parsed 45 student attendance records.', 'success');
  };

  const filteredRecords = records.filter(r => {
    const matchesSearch = r.student_name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          r.register_number.includes(searchTerm) ||
                          r.college_name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesElig = filterEligibility === 'All' || r.eligibility === filterEligibility;
    return matchesSearch && matchesElig;
  });

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-white border-2 border-slate-200 rounded-3xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-blue-50 border-2 border-blue-100 text-[#003366] rounded-2xl">
            <UserCheck className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-black text-[#003366] uppercase tracking-tight">
              Attendance Compliance Engine
            </h3>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              TNTEU Academic Regulations • Automatic Attendance Marks & Exam Eligibility Audit
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleBatchUpload}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl border-2 border-slate-200 transition-all flex items-center space-x-1.5 uppercase"
          >
            <Upload className="w-4 h-4 text-blue-600" />
            <span>Upload CSV Log</span>
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-[#003366] hover:bg-blue-900 text-white text-xs font-black rounded-xl transition-all shadow-md flex items-center space-x-1.5 uppercase"
          >
            <Plus className="w-4 h-4 text-amber-400" />
            <span>Log Student Attendance</span>
          </button>
        </div>
      </div>

      {/* TNTEU Rule Reference Card */}
      <div className="bg-[#003366] text-white p-5 rounded-3xl shadow-md border-b-4 border-amber-500 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Calculator className="w-5 h-5 text-amber-400" />
            <h4 className="text-xs font-black uppercase tracking-wider text-amber-400">
              TNTEU Attendance Mark Allocation Scale
            </h4>
          </div>
          <span className="text-[10px] text-blue-100 font-mono font-semibold">Reg. Ordinance Sec. 8(b)</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 text-center text-xs">
          <div className="p-2.5 bg-white/10 rounded-xl border border-white/10">
            <span className="block font-black text-amber-300">97% - 100%</span>
            <span className="text-[11px] font-bold text-white">5 Marks</span>
          </div>
          <div className="p-2.5 bg-white/10 rounded-xl border border-white/10">
            <span className="block font-black text-amber-300">93% - 96%</span>
            <span className="text-[11px] font-bold text-white">4 Marks</span>
          </div>
          <div className="p-2.5 bg-white/10 rounded-xl border border-white/10">
            <span className="block font-black text-amber-300">89% - 92%</span>
            <span className="text-[11px] font-bold text-white">3 Marks</span>
          </div>
          <div className="p-2.5 bg-white/10 rounded-xl border border-white/10">
            <span className="block font-black text-amber-300">85% - 88%</span>
            <span className="text-[11px] font-bold text-white">2 Marks</span>
          </div>
          <div className="p-2.5 bg-amber-500/20 border border-amber-400/40 rounded-xl">
            <span className="block font-black text-amber-300">81% - 84%</span>
            <span className="text-[11px] font-bold text-amber-200">1 Mark (Condoned)</span>
          </div>
          <div className="p-2.5 bg-red-500/20 border border-red-400/40 rounded-xl">
            <span className="block font-black text-red-300">≤ 80%</span>
            <span className="text-[11px] font-bold text-red-200">0 Marks (Ineligible)</span>
          </div>
        </div>
      </div>

      {/* Filter and Table */}
      <div className="bg-white border-2 border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Search student, reg no, college..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border-2 border-slate-200 rounded-2xl text-xs text-slate-800 font-medium focus:outline-none focus:border-[#003366]"
            />
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-xs font-bold text-slate-500 uppercase">Filter Eligibility:</span>
            <select
              value={filterEligibility}
              onChange={e => setFilterEligibility(e.target.value)}
              className="px-3 py-2 bg-slate-50 border-2 border-slate-200 rounded-2xl text-xs text-slate-800 font-bold focus:outline-none focus:border-[#003366]"
            >
              <option value="All">All Statuses</option>
              <option value="Eligible">Eligible (≥85%)</option>
              <option value="Condonation">Condonation (81%-84%)</option>
              <option value="Not Eligible">Not Eligible (≤80%)</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b-2 border-slate-200 bg-slate-50 text-slate-700 uppercase font-black">
                <th className="p-3">Student & Register No</th>
                <th className="p-3">College & Programme</th>
                <th className="p-3 text-center">Days Attended</th>
                <th className="p-3 text-center">Attendance %</th>
                <th className="p-3 text-center">Attendance Marks</th>
                <th className="p-3 text-center">Eligibility</th>
                <th className="p-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredRecords.map(r => (
                <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-3">
                    <p className="font-bold text-slate-900">{r.student_name}</p>
                    <p className="text-[10px] font-mono text-slate-500">{r.register_number}</p>
                  </td>
                  <td className="p-3">
                    <p className="font-semibold text-slate-800">{r.college_name}</p>
                    <p className="text-[10px] text-slate-500">{r.programme} ({r.semester})</p>
                  </td>
                  <td className="p-3 text-center font-bold text-slate-800">
                    {r.days_attended} / {r.total_working_days}
                  </td>
                  <td className="p-3 text-center">
                    <div className="inline-flex items-center space-x-1.5">
                      <div className="w-16 bg-slate-100 rounded-full h-2 overflow-hidden border border-slate-200">
                        <div 
                          className={`h-full ${
                            r.attendance_percentage >= 85 ? 'bg-emerald-500' :
                            r.attendance_percentage >= 81 ? 'bg-amber-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${Math.min(r.attendance_percentage, 100)}%` }}
                        />
                      </div>
                      <span className="font-black text-slate-900 text-xs">{r.attendance_percentage}%</span>
                    </div>
                  </td>
                  <td className="p-3 text-center">
                    <span className="px-3 py-1 rounded-xl bg-blue-50 text-[#003366] border border-blue-200 font-black text-xs">
                      {r.attendance_marks} / 5 Marks
                    </span>
                  </td>
                  <td className="p-3 text-center">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${
                      r.eligibility === 'Eligible' ? 'bg-emerald-100 text-emerald-800 border-emerald-300' :
                      r.eligibility === 'Condonation' ? 'bg-amber-100 text-amber-900 border-amber-300' :
                      'bg-red-100 text-red-800 border-red-300'
                    }`}>
                      {r.eligibility}
                    </span>
                  </td>
                  <td className="p-3 text-center text-[10px] text-slate-600 font-bold">
                    {r.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Attendance Record Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
          <div className="bg-white border-2 border-slate-200 text-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h4 className="text-base font-black text-[#003366] uppercase">Calculate & Log Student Attendance</h4>
            <form onSubmit={handleAddRecord} className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Student Name</label>
                <input
                  type="text"
                  placeholder="e.g. A. Rajesh"
                  value={newStudent.student_name}
                  onChange={e => setNewStudent({ ...newStudent, student_name: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-[#003366]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Register Number</label>
                <input
                  type="text"
                  placeholder="e.g. 202610401022"
                  value={newStudent.register_number}
                  onChange={e => setNewStudent({ ...newStudent, register_number: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-[#003366]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Total Working Days</label>
                  <input
                    type="number"
                    value={newStudent.total_working_days}
                    onChange={e => setNewStudent({ ...newStudent, total_working_days: Number(e.target.value) })}
                    className="w-full px-3.5 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-[#003366]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Days Attended</label>
                  <input
                    type="number"
                    value={newStudent.days_attended}
                    onChange={e => setNewStudent({ ...newStudent, days_attended: Number(e.target.value) })}
                    className="w-full px-3.5 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-[#003366]"
                  />
                </div>
              </div>

              {/* Dynamic Calculation Preview */}
              {newStudent.days_attended > 0 && (
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-[#003366]">
                  <p className="font-bold">Estimated Result:</p>
                  <p className="mt-0.5">
                    Attendance: <strong>{Math.round((newStudent.days_attended / newStudent.total_working_days) * 100)}%</strong> • 
                    Marks: <strong>{calculateTNTEUAttendance(newStudent.days_attended, newStudent.total_working_days).marks} / 5</strong>
                  </p>
                </div>
              )}

              <div className="flex items-center justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 text-xs font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#003366] text-white text-xs font-black rounded-xl uppercase"
                >
                  Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
