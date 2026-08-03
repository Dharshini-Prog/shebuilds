import React, { useState } from 'react';
import { 
  QrCode, 
  CheckCircle2, 
  Eye, 
  EyeOff, 
  Lock, 
  User, 
  Building, 
  BookOpen, 
  Award, 
  Save, 
  Send, 
  ShieldCheck, 
  Search,
  Scan
} from 'lucide-react';
import { AnswerScriptMap } from '../../types';

interface Props {
  scripts: AnswerScriptMap[];
  onUpdateScripts: (updated: AnswerScriptMap[]) => void;
  onShowToast: (title: string, message: string, type: 'success' | 'error' | 'info') => void;
}

export const AnswerScriptManagement: React.FC<Props> = ({ scripts, onUpdateScripts, onShowToast }) => {
  const [activeTab, setActiveTab] = useState<'initial' | 'evaluation' | 'final'>('initial');

  // TAB 1 - Initial Committee State
  const [scannedQR, setScannedQR] = useState('');
  const [initialForm, setInitialForm] = useState({
    register_number: '',
    student_name: '',
    college_name: 'Government College of Education, Orathanadu',
    programme: 'B.Ed Pedagogy of Tamil',
    semester: 'Semester II',
    subject_code: 'BED201',
    subject_name: 'Educational Psychology',
    max_marks: 70
  });

  // TAB 2 - Evaluation Committee State
  const [selectedEvalQR, setSelectedEvalQR] = useState<string>('');
  const [theoryMarks, setTheoryMarks] = useState<number | ''>('');
  const [evalRemarks, setEvalRemarks] = useState('');

  // TAB 3 - Final Committee State
  const [selectedFinalQR, setSelectedFinalQR] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');

  // Generate simulated QR Scan
  const handleSimulateScan = () => {
    const randomQR = `QR-TNTEU-2026-${Math.floor(10000 + Math.random() * 90000)}`;
    setScannedQR(randomQR);
    onShowToast('QR Code Scanned', `Answer booklet barcode recognized: ${randomQR}`, 'info');
  };

  // Tab 1: Save Mapping
  const handleSaveMapping = (e: React.FormEvent) => {
    e.preventDefault();
    if (!scannedQR) {
      return onShowToast('Scan QR First', 'Please scan or simulate answer booklet QR code.', 'error');
    }
    if (!initialForm.register_number || !initialForm.student_name) {
      return onShowToast('Missing Fields', 'Please enter student register number and name.', 'error');
    }

    const newMap: AnswerScriptMap = {
      id: `script-${Date.now()}`,
      qr_id: scannedQR,
      register_number: initialForm.register_number,
      student_name: initialForm.student_name,
      college_name: initialForm.college_name,
      programme: initialForm.programme,
      semester: initialForm.semester,
      subject_code: initialForm.subject_code,
      subject_name: initialForm.subject_name,
      max_marks: Number(initialForm.max_marks),
      status: 'Ready for Evaluation',
      mapped_at: new Date().toLocaleString()
    };

    onUpdateScripts([newMap, ...scripts]);
    onShowToast('Mapping Saved', `QR Code ${scannedQR} linked to Register No ${initialForm.register_number}`, 'success');

    // Reset Form
    setScannedQR('');
    setInitialForm({
      ...initialForm,
      register_number: '',
      student_name: ''
    });
  };

  // Tab 2: Evaluator Submit Marks
  const currentEvalScript = scripts.find(s => s.qr_id === selectedEvalQR);

  const handleSubmitEvaluation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentEvalScript) {
      return onShowToast('Select Script', 'Please select a scanned QR answer script.', 'error');
    }
    if (theoryMarks === '' || Number(theoryMarks) < 0 || Number(theoryMarks) > currentEvalScript.max_marks) {
      return onShowToast('Invalid Marks', `Theory marks must be between 0 and ${currentEvalScript.max_marks}.`, 'error');
    }

    const updated = scripts.map(s => {
      if (s.qr_id === selectedEvalQR) {
        return {
          ...s,
          theory_marks: Number(theoryMarks),
          remarks: evalRemarks,
          status: 'Evaluated' as const,
          evaluated_at: new Date().toLocaleString()
        };
      }
      return s;
    });

    onUpdateScripts(updated);
    onShowToast('Evaluation Submitted', `Marks submitted anonymously for Booklet ${selectedEvalQR}`, 'success');
    setSelectedEvalQR('');
    setTheoryMarks('');
    setEvalRemarks('');
  };

  // Tab 3: Final Verify & Publish
  const currentFinalScript = scripts.find(s => s.qr_id === selectedFinalQR);

  const handleVerify = (scriptId: string) => {
    const updated = scripts.map(s => {
      if (s.id === scriptId) {
        const theory = s.theory_marks || 0;
        const internal = s.internal_marks || 20;
        const attendance = s.attendance_marks || 5;
        const practical = s.practical_marks || 18;
        const total = theory + internal + attendance + practical;
        const result = total >= 50 ? (total >= 85 ? 'DISTINCTION' : 'PASS') : 'FAIL';

        return {
          ...s,
          internal_marks: internal,
          attendance_marks: attendance,
          practical_marks: practical,
          total_marks: total,
          result,
          status: 'Verified' as const,
          verified_at: new Date().toLocaleString()
        };
      }
      return s;
    });

    onUpdateScripts(updated);
    onShowToast('Marks Verified', 'Theory, internal, attendance and practical marks audited.', 'success');
  };

  const handlePublish = (scriptId: string) => {
    const updated = scripts.map(s => {
      if (s.id === scriptId) {
        return {
          ...s,
          status: 'Published' as const
        };
      }
      return s;
    });

    onUpdateScripts(updated);
    onShowToast('Result Published', 'Student statement of marks released to college portal.', 'success');
  };

  return (
    <div className="space-y-6">
      
      {/* Module Title Banner */}
      <div className="bg-white border-2 border-slate-200 rounded-3xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-blue-50 border-2 border-blue-100 text-[#003366] rounded-2xl">
            <QrCode className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-black text-[#003366] uppercase tracking-tight">
              QR-Based Answer Script Management
            </h3>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              TNTEU Examination Board • Anonymous 3-Tier Evaluation Workflow
            </p>
          </div>
        </div>

        {/* Committee Tabs */}
        <div className="flex items-center space-x-2 bg-slate-100 p-1.5 rounded-2xl border-2 border-slate-200">
          <button
            onClick={() => setActiveTab('initial')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all uppercase ${
              activeTab === 'initial'
                ? 'bg-[#003366] text-white shadow-sm'
                : 'text-slate-600 hover:text-[#003366]'
            }`}
          >
            1. Initial Committee
          </button>
          <button
            onClick={() => setActiveTab('evaluation')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all uppercase ${
              activeTab === 'evaluation'
                ? 'bg-[#003366] text-white shadow-sm'
                : 'text-slate-600 hover:text-[#003366]'
            }`}
          >
            2. Evaluation Committee
          </button>
          <button
            onClick={() => setActiveTab('final')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all uppercase ${
              activeTab === 'final'
                ? 'bg-[#003366] text-white shadow-sm'
                : 'text-slate-600 hover:text-[#003366]'
            }`}
          >
            3. Final Committee
          </button>
        </div>
      </div>

      {/* TAB 1: INITIAL COMMITTEE (QR MAPPING) */}
      {activeTab === 'initial' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* QR Scanner & Mapping Form */}
          <div className="lg:col-span-5 bg-white border-2 border-slate-200 rounded-3xl p-6 shadow-sm space-y-5">
            <div className="flex items-center justify-between border-b pb-3 border-slate-100">
              <h4 className="text-sm font-black text-[#003366] uppercase flex items-center space-x-2">
                <Scan className="w-4 h-4 text-blue-600" />
                <span>Map Answer Script QR</span>
              </h4>
              <span className="text-[10px] font-bold px-2.5 py-0.5 bg-blue-50 text-[#003366] rounded-full border border-blue-200">
                Step 1 of 3
              </span>
            </div>

            {/* QR Scanner Simulator Card */}
            <div className="bg-slate-900 text-white p-5 rounded-2xl text-center space-y-3 relative overflow-hidden">
              <div className="w-16 h-16 mx-auto bg-blue-500/10 border-2 border-blue-400/40 rounded-2xl flex items-center justify-center">
                <QrCode className="w-8 h-8 text-blue-400 animate-pulse" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-300">BarCode / QR Code Scanner</p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {scannedQR ? (
                    <span className="text-emerald-400 font-mono font-bold">{scannedQR}</span>
                  ) : (
                    'Ready to scan barcode on booklet cover sheet...'
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={handleSimulateScan}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-black rounded-xl uppercase tracking-wider transition-all shadow-md flex items-center justify-center space-x-2"
              >
                <Scan className="w-4 h-4" />
                <span>Simulate QR Scan</span>
              </button>
            </div>

            {/* Mapping Input Form */}
            <form onSubmit={handleSaveMapping} className="space-y-3 pt-2">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Student Register Number
                </label>
                <input
                  type="text"
                  placeholder="e.g. 202610401015"
                  value={initialForm.register_number}
                  onChange={e => setInitialForm({ ...initialForm, register_number: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs text-slate-800 font-medium focus:outline-none focus:border-[#003366]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Student Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. S. Kavitha"
                  value={initialForm.student_name}
                  onChange={e => setInitialForm({ ...initialForm, student_name: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs text-slate-800 font-medium focus:outline-none focus:border-[#003366]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Affiliated College
                </label>
                <input
                  type="text"
                  value={initialForm.college_name}
                  onChange={e => setInitialForm({ ...initialForm, college_name: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs text-slate-800 font-medium focus:outline-none focus:border-[#003366]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Programme</label>
                  <input
                    type="text"
                    value={initialForm.programme}
                    onChange={e => setInitialForm({ ...initialForm, programme: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs text-slate-800 font-medium focus:outline-none focus:border-[#003366]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Semester</label>
                  <input
                    type="text"
                    value={initialForm.semester}
                    onChange={e => setInitialForm({ ...initialForm, semester: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs text-slate-800 font-medium focus:outline-none focus:border-[#003366]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Subject</label>
                <input
                  type="text"
                  value={initialForm.subject_name}
                  onChange={e => setInitialForm({ ...initialForm, subject_name: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs text-slate-800 font-medium focus:outline-none focus:border-[#003366]"
                />
              </div>

              <button
                type="submit"
                className="w-full mt-2 py-3 bg-[#003366] hover:bg-blue-900 text-white font-black rounded-xl text-xs uppercase tracking-wide transition-all shadow-md flex items-center justify-center space-x-2"
              >
                <Save className="w-4 h-4 text-amber-400" />
                <span>Save Mapping & Link QR</span>
              </button>
            </form>
          </div>

          {/* Mapped Scripts Table */}
          <div className="lg:col-span-7 bg-white border-2 border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b pb-3 border-slate-100">
              <h4 className="text-sm font-black text-[#003366] uppercase">
                Mapped Scripts Database ({scripts.length})
              </h4>
              <span className="text-xs text-slate-500 font-medium">Ready for Anonymous Evaluation</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b-2 border-slate-200 bg-slate-50 text-slate-700 uppercase font-black">
                    <th className="p-3">QR ID</th>
                    <th className="p-3">Register No</th>
                    <th className="p-3">Student & College</th>
                    <th className="p-3">Subject</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {scripts.map(s => (
                    <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-3 font-mono font-bold text-[#003366]">{s.qr_id}</td>
                      <td className="p-3 font-bold text-slate-800">{s.register_number}</td>
                      <td className="p-3">
                        <p className="font-bold text-slate-900">{s.student_name}</p>
                        <p className="text-[10px] text-slate-500 truncate max-w-[180px]">{s.college_name}</p>
                      </td>
                      <td className="p-3">
                        <p className="font-semibold text-slate-800">{s.subject_code}</p>
                        <p className="text-[10px] text-slate-500">{s.subject_name}</p>
                      </td>
                      <td className="p-3">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wide border ${
                          s.status === 'Published' ? 'bg-emerald-100 text-emerald-800 border-emerald-300' :
                          s.status === 'Verified' ? 'bg-blue-100 text-blue-800 border-blue-300' :
                          s.status === 'Evaluated' ? 'bg-amber-100 text-amber-900 border-amber-300' :
                          'bg-slate-100 text-slate-800 border-slate-300'
                        }`}>
                          {s.status}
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

      {/* TAB 2: EVALUATION COMMITTEE (ANONYMOUS EVALUATION) */}
      {activeTab === 'evaluation' && (
        <div className="bg-white border-2 border-slate-200 rounded-3xl p-6 shadow-sm space-y-6">
          <div className="p-4 bg-amber-500/10 border-2 border-amber-500/30 rounded-2xl flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <ShieldCheck className="w-6 h-6 text-amber-600 shrink-0" />
              <div>
                <h4 className="text-sm font-black text-amber-950 uppercase">Strict Anonymous Evaluation Mode Active</h4>
                <p className="text-xs text-amber-900 font-medium">
                  Student Name, Register Number, College, and Programme details are strictly redacted for double-blind university valuation.
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-1 px-3 py-1 bg-amber-500 text-slate-950 rounded-full text-[10px] font-black uppercase">
              <Lock className="w-3 h-3" />
              <span>Double Blind</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            
            {/* Left: Select or Scan QR */}
            <div className="md:col-span-5 space-y-4 bg-slate-50 p-5 rounded-2xl border-2 border-slate-200">
              <h4 className="text-xs font-black text-[#003366] uppercase">Select Answer Booklet QR</h4>
              
              <div className="space-y-2">
                {scripts.filter(s => s.status === 'Ready for Evaluation' || s.status === 'Evaluated').map(s => (
                  <button
                    key={s.id}
                    onClick={() => {
                      setSelectedEvalQR(s.qr_id);
                      setTheoryMarks(s.theory_marks !== undefined ? s.theory_marks : '');
                      setEvalRemarks(s.remarks || '');
                    }}
                    className={`w-full p-3 rounded-xl border-2 text-left transition-all flex items-center justify-between ${
                      selectedEvalQR === s.qr_id
                        ? 'bg-[#003366] text-white border-[#003366] shadow-sm'
                        : 'bg-white text-slate-800 border-slate-200 hover:border-blue-300'
                    }`}
                  >
                    <div>
                      <p className="text-xs font-mono font-bold">{s.qr_id}</p>
                      <p className="text-[11px] opacity-80 mt-0.5">{s.subject_code} - {s.subject_name}</p>
                    </div>
                    <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                      s.status === 'Evaluated' ? 'bg-emerald-500 text-white' : 'bg-amber-400 text-slate-950'
                    }`}>
                      {s.status}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Right: Evaluator Input Panel */}
            <div className="md:col-span-7 bg-slate-900 text-white p-6 rounded-2xl border-2 border-slate-800 space-y-5">
              {currentEvalScript ? (
                <form onSubmit={handleSubmitEvaluation} className="space-y-5">
                  <div className="border-b border-slate-800 pb-4 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-mono font-bold text-amber-400 uppercase tracking-widest">
                        Booklet QR ID
                      </span>
                      <h3 className="text-xl font-mono font-black text-white mt-0.5">
                        {currentEvalScript.qr_id}
                      </h3>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 font-bold uppercase">Max Marks</span>
                      <p className="text-xl font-black text-amber-400">{currentEvalScript.max_marks}</p>
                    </div>
                  </div>

                  {/* Redacted Alert Box */}
                  <div className="p-3 bg-red-950/40 border border-red-500/30 rounded-xl text-xs text-red-300 flex items-center justify-between">
                    <span className="font-mono text-[11px]">STUDENT IDENTIFIERS: [REDACTED BY EXAM BOARD]</span>
                    <EyeOff className="w-4 h-4 text-red-400" />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Subject</label>
                    <p className="text-sm font-semibold text-white bg-slate-800 p-2.5 rounded-xl border border-slate-700">
                      {currentEvalScript.subject_code} - {currentEvalScript.subject_name}
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-amber-400 uppercase mb-1">
                      Theory Marks (Max {currentEvalScript.max_marks})
                    </label>
                    <input
                      type="number"
                      min="0"
                      max={currentEvalScript.max_marks}
                      placeholder={`Enter marks out of ${currentEvalScript.max_marks}`}
                      value={theoryMarks}
                      onChange={e => setTheoryMarks(e.target.value === '' ? '' : Number(e.target.value))}
                      className="w-full px-4 py-3 bg-slate-950 border-2 border-amber-500/50 rounded-xl text-lg font-bold text-amber-300 focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase mb-1">Evaluator Remarks</label>
                    <textarea
                      rows={3}
                      placeholder="Enter valuation feedback or remarks..."
                      value={evalRemarks}
                      onChange={e => setEvalRemarks(e.target.value)}
                      className="w-full p-3 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl text-xs uppercase tracking-wider transition-all shadow-lg flex items-center justify-center space-x-2"
                  >
                    <Send className="w-4 h-4" />
                    <span>Submit Anonymous Valuation</span>
                  </button>
                </form>
              ) : (
                <div className="py-12 text-center text-slate-400 space-y-2">
                  <Scan className="w-10 h-10 mx-auto text-slate-600" />
                  <p className="text-xs font-medium">Select an answer script from the left list to begin anonymous evaluation.</p>
                </div>
              )}
            </div>

          </div>
        </div>
      )}

      {/* TAB 3: FINAL COMMITTEE (VERIFY & PUBLISH) */}
      {activeTab === 'final' && (
        <div className="bg-white border-2 border-slate-200 rounded-3xl p-6 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b pb-4 border-slate-100">
            <div>
              <h4 className="text-base font-black text-[#003366] uppercase">Final Committee - Audit & Result Release</h4>
              <p className="text-xs text-slate-500 font-medium">Verify theory marks with internal continuous assessment and publish results.</p>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search register no or QR..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:border-[#003366]"
              />
            </div>
          </div>

          <div className="space-y-4">
            {scripts
              .filter(s => s.register_number.includes(searchTerm) || s.qr_id.includes(searchTerm) || s.student_name.toLowerCase().includes(searchTerm.toLowerCase()))
              .map(s => (
                <div key={s.id} className="p-5 bg-slate-50 border-2 border-slate-200 rounded-2xl space-y-4 hover:border-blue-300 transition-all">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-200 pb-3">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-mono text-xs font-bold text-[#003366] bg-blue-100 px-2.5 py-0.5 rounded-md">
                          {s.qr_id}
                        </span>
                        <span className="text-xs font-black text-slate-900">{s.student_name}</span>
                        <span className="text-xs text-slate-500">({s.register_number})</span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1 font-medium">
                        {s.college_name} • <strong className="text-slate-800">{s.programme} ({s.semester})</strong>
                      </p>
                    </div>

                    <div className="flex items-center space-x-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-black uppercase border ${
                        s.status === 'Published' ? 'bg-emerald-100 text-emerald-800 border-emerald-300' :
                        s.status === 'Verified' ? 'bg-blue-100 text-blue-800 border-blue-300' :
                        'bg-amber-100 text-amber-900 border-amber-300'
                      }`}>
                        {s.status}
                      </span>
                    </div>
                  </div>

                  {/* Marks Breakdown Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-6 gap-3 text-center">
                    <div className="p-2.5 bg-white rounded-xl border border-slate-200">
                      <p className="text-[10px] text-slate-500 font-bold uppercase">Theory</p>
                      <p className="text-sm font-black text-[#003366]">{s.theory_marks ?? '—'} / 70</p>
                    </div>
                    <div className="p-2.5 bg-white rounded-xl border border-slate-200">
                      <p className="text-[10px] text-slate-500 font-bold uppercase">Internal</p>
                      <p className="text-sm font-black text-slate-800">{s.internal_marks ?? 20} / 25</p>
                    </div>
                    <div className="p-2.5 bg-white rounded-xl border border-slate-200">
                      <p className="text-[10px] text-slate-500 font-bold uppercase">Attendance</p>
                      <p className="text-sm font-black text-slate-800">{s.attendance_marks ?? 5} / 5</p>
                    </div>
                    <div className="p-2.5 bg-white rounded-xl border border-slate-200">
                      <p className="text-[10px] text-slate-500 font-bold uppercase">Practical</p>
                      <p className="text-sm font-black text-slate-800">{s.practical_marks ?? 18} / 20</p>
                    </div>
                    <div className="p-2.5 bg-amber-50 rounded-xl border border-amber-200">
                      <p className="text-[10px] text-amber-800 font-bold uppercase">Total</p>
                      <p className="text-sm font-black text-amber-950">{s.total_marks ?? '—'} / 120</p>
                    </div>
                    <div className="p-2.5 bg-slate-900 text-white rounded-xl">
                      <p className="text-[10px] text-amber-400 font-bold uppercase">Result</p>
                      <p className="text-sm font-black uppercase text-white">{s.result || 'PENDING'}</p>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center justify-end space-x-3 pt-1">
                    <button
                      onClick={() => handleVerify(s.id)}
                      disabled={s.status === 'Verified' || s.status === 'Published'}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white text-xs font-bold rounded-xl transition-all flex items-center space-x-1.5 uppercase tracking-wide"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Verify Marks</span>
                    </button>
                    <button
                      onClick={() => handlePublish(s.id)}
                      disabled={s.status === 'Published'}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs font-bold rounded-xl transition-all flex items-center space-x-1.5 uppercase tracking-wide"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Publish Result</span>
                    </button>
                  </div>
                </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
