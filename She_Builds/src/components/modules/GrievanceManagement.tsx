import React, { useState } from 'react';
import { 
  AlertCircle, 
  Search, 
  Plus, 
  UserCheck, 
  CheckCircle2, 
  Clock, 
  Send, 
  ShieldAlert, 
  ArrowRight,
  MessageSquare,
  Building
} from 'lucide-react';
import { GrievanceTicket, GrievanceCategory } from '../../types';

interface Props {
  tickets: GrievanceTicket[];
  onUpdateTickets: (tickets: GrievanceTicket[]) => void;
  onShowToast: (title: string, message: string, type: 'success' | 'error' | 'info') => void;
  isAdmin?: boolean;
  collegeName?: string;
  collegeCode?: string;
}

export const GrievanceManagement: React.FC<Props> = ({ 
  tickets, 
  onUpdateTickets, 
  onShowToast, 
  isAdmin = false,
  collegeName = 'Government College of Education, Orathanadu',
  collegeCode = 'TNTEU10402'
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [showRaiseModal, setShowRaiseModal] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<GrievanceTicket | null>(null);

  // Form for new ticket
  const [newTicket, setNewTicket] = useState({
    category: 'Certificate Issue' as GrievanceCategory,
    subject: '',
    description: ''
  });

  // Admin Officer Assignment State
  const [assignedOfficerInput, setAssignedOfficerInput] = useState('');
  const [resolutionNoteInput, setResolutionNoteInput] = useState('');

  const handleRaiseTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTicket.subject || !newTicket.description) {
      return onShowToast('Missing Fields', 'Please fill in subject and issue description.', 'error');
    }

    const ticketNum = `TNTEU-GRV-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const createdDate = new Date().toLocaleString();

    const ticket: GrievanceTicket = {
      id: `grv-${Date.now()}`,
      ticket_number: ticketNum,
      college_name: collegeName,
      college_code: collegeCode,
      category: newTicket.category,
      subject: newTicket.subject,
      description: newTicket.description,
      status: 'Submitted',
      created_at: createdDate,
      timeline: [
        {
          stage: 'Submitted',
          timestamp: createdDate,
          note: 'Grievance ticket registered through Affiliated College Portal.',
          updated_by: collegeName
        }
      ]
    };

    onUpdateTickets([ticket, ...tickets]);
    onShowToast('Grievance Ticket Raised', `Ticket ${ticketNum} assigned for TNTEU official review.`, 'success');
    setShowRaiseModal(false);
    setNewTicket({
      category: 'Certificate Issue',
      subject: '',
      description: ''
    });
  };

  const handleAssignOfficer = (ticketId: string) => {
    if (!assignedOfficerInput) {
      return onShowToast('Select Officer', 'Please enter or select an assigned officer name.', 'error');
    }

    const updated = tickets.map(t => {
      if (t.id === ticketId) {
        const now = new Date().toLocaleString();
        return {
          ...t,
          assigned_officer: assignedOfficerInput,
          status: 'Under Review' as const,
          timeline: [
            ...t.timeline,
            {
              stage: 'Under Review' as const,
              timestamp: now,
              note: `Assigned to ${assignedOfficerInput} for grievance investigation.`,
              updated_by: 'TNTEU Admin Desk'
            }
          ]
        };
      }
      return t;
    });

    onUpdateTickets(updated);
    if (selectedTicket?.id === ticketId) {
      setSelectedTicket(updated.find(x => x.id === ticketId) || null);
    }
    onShowToast('Officer Assigned', `Grievance ticket placed Under Review by ${assignedOfficerInput}`, 'info');
    setAssignedOfficerInput('');
  };

  const handleResolveTicket = (ticketId: string) => {
    if (!resolutionNoteInput) {
      return onShowToast('Resolution Required', 'Please enter official resolution notes.', 'error');
    }

    const updated = tickets.map(t => {
      if (t.id === ticketId) {
        const now = new Date().toLocaleString();
        return {
          ...t,
          status: 'Resolved' as const,
          timeline: [
            ...t.timeline,
            {
              stage: 'Resolved' as const,
              timestamp: now,
              note: resolutionNoteInput,
              updated_by: t.assigned_officer || 'Controller of Examinations, TNTEU'
            }
          ]
        };
      }
      return t;
    });

    onUpdateTickets(updated);
    if (selectedTicket?.id === ticketId) {
      setSelectedTicket(updated.find(x => x.id === ticketId) || null);
    }
    onShowToast('Grievance Resolved', 'Ticket closed and resolution notice transmitted to college.', 'success');
    setResolutionNoteInput('');
  };

  const filteredTickets = tickets.filter(t => {
    const matchesSearch = t.ticket_number.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          t.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          t.college_name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCat = categoryFilter === 'All' || t.category === categoryFilter;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-white border-2 border-slate-200 rounded-3xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-red-50 border-2 border-red-100 text-red-600 rounded-2xl">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-black text-[#003366] uppercase tracking-tight">
              Grievance & Redressal Cell
            </h3>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              TNTEU Official Helpdesk for Revaluation, Certificates, Mark Corrections & Syllabus Feedback
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {!isAdmin && (
            <button
              onClick={() => setShowRaiseModal(true)}
              className="px-5 py-2.5 bg-[#003366] hover:bg-blue-900 text-white font-black rounded-xl text-xs uppercase tracking-wide transition-all shadow-md flex items-center space-x-2"
            >
              <Plus className="w-4 h-4 text-amber-400" />
              <span>Raise New Grievance Ticket</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter and List Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left: Tickets List */}
        <div className="lg:col-span-5 bg-white border-2 border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
            <h4 className="text-sm font-black text-[#003366] uppercase">Grievance Tickets ({filteredTickets.length})</h4>
            <select
              value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-[#003366]"
            >
              <option value="All">All Categories</option>
              <option value="Certificate Issue">Certificate Issue</option>
              <option value="Revaluation">Revaluation</option>
              <option value="Mark Correction">Mark Correction</option>
              <option value="Syllabus Suggestion">Syllabus Suggestion</option>
              <option value="Technical Issue">Technical Issue</option>
            </select>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Search ticket no, subject..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs text-slate-800 font-medium focus:outline-none focus:border-[#003366]"
            />
          </div>

          <div className="space-y-3 max-h-[550px] overflow-y-auto pr-1">
            {filteredTickets.map(t => (
              <div
                key={t.id}
                onClick={() => setSelectedTicket(t)}
                className={`p-4 rounded-2xl border-2 transition-all cursor-pointer space-y-2 ${
                  selectedTicket?.id === t.id
                    ? 'bg-[#003366] text-white border-[#003366] shadow-sm'
                    : 'bg-slate-50 text-slate-800 border-slate-200 hover:border-blue-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`font-mono text-[10px] font-bold px-2 py-0.5 rounded ${
                    selectedTicket?.id === t.id ? 'bg-white/20 text-white' : 'bg-blue-100 text-[#003366]'
                  }`}>
                    {t.ticket_number}
                  </span>
                  <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                    t.status === 'Resolved' ? 'bg-emerald-500 text-white' :
                    t.status === 'Under Review' ? 'bg-amber-400 text-slate-950' : 'bg-slate-300 text-slate-800'
                  }`}>
                    {t.status}
                  </span>
                </div>

                <h5 className="text-xs font-black truncate">{t.subject}</h5>
                <p className={`text-[10px] font-medium truncate ${selectedTicket?.id === t.id ? 'text-blue-100' : 'text-slate-500'}`}>
                  {t.college_name}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Ticket Detail & Timeline Panel */}
        <div className="lg:col-span-7 bg-white border-2 border-slate-200 rounded-3xl p-6 shadow-sm space-y-6">
          {selectedTicket ? (
            <div className="space-y-6">
              
              {/* Ticket Top Info */}
              <div className="border-b pb-4 border-slate-100 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 bg-red-50 text-red-700 border border-red-200 font-black rounded-lg text-xs uppercase">
                    {selectedTicket.category}
                  </span>
                  <span className="font-mono text-xs font-bold text-slate-500">
                    Raised: {selectedTicket.created_at}
                  </span>
                </div>

                <h3 className="text-lg font-black text-[#003366]">{selectedTicket.subject}</h3>
                <p className="text-xs font-bold text-slate-600">College: {selectedTicket.college_name}</p>
                <p className="text-xs text-slate-700 bg-slate-50 p-3 rounded-2xl border border-slate-200 font-medium">
                  {selectedTicket.description}
                </p>
              </div>

              {/* INTERACTIVE TIMELINE DISPLAY */}
              <div className="space-y-3">
                <h4 className="text-xs font-black text-[#003366] uppercase flex items-center space-x-1.5">
                  <Clock className="w-4 h-4 text-blue-600" />
                  <span>Interactive Resolution Timeline</span>
                </h4>

                <div className="relative border-l-2 border-slate-200 ml-4 space-y-6 py-2">
                  {['Submitted', 'Under Review', 'Resolved'].map((stage, idx) => {
                    const event = selectedTicket.timeline.find(e => e.stage === stage);
                    const isPassed = Boolean(event);
                    const isCurrent = selectedTicket.status === stage;

                    return (
                      <div key={stage} className="relative pl-6">
                        {/* Timeline Node Icon */}
                        <div className={`absolute -left-3 top-0.5 w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs font-bold ${
                          isPassed
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                            : 'bg-white border-slate-300 text-slate-400'
                        }`}>
                          {isPassed ? <CheckCircle2 className="w-3.5 h-3.5" /> : idx + 1}
                        </div>

                        <div>
                          <p className={`text-xs font-black uppercase ${
                            isCurrent ? 'text-[#003366]' : isPassed ? 'text-emerald-800' : 'text-slate-400'
                          }`}>
                            Stage {idx + 1}: {stage}
                          </p>

                          {event ? (
                            <div className="mt-1 p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1 text-xs">
                              <p className="text-slate-800 font-medium">{event.note}</p>
                              <p className="text-[10px] text-slate-500 font-mono">
                                Updated by: <strong>{event.updated_by}</strong> • {event.timestamp}
                              </p>
                            </div>
                          ) : (
                            <p className="text-[11px] text-slate-400 font-medium mt-0.5">Pending stage progression...</p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Admin Management Actions */}
              {isAdmin && selectedTicket.status !== 'Resolved' && (
                <div className="p-4 bg-slate-900 text-white rounded-2xl border-2 border-slate-800 space-y-4">
                  <h4 className="text-xs font-black text-amber-400 uppercase">TNTEU Admin Redressal Desk</h4>
                  
                  {selectedTicket.status === 'Submitted' && (
                    <div className="space-y-2">
                      <label className="block text-[11px] font-bold text-slate-300 uppercase">Assign Officer</label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="e.g. Dr. S. Ramanathan, Controller of Examinations"
                          value={assignedOfficerInput}
                          onChange={e => setAssignedOfficerInput(e.target.value)}
                          className="flex-1 px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-amber-400 font-medium"
                        />
                        <button
                          onClick={() => handleAssignOfficer(selectedTicket.id)}
                          className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black rounded-xl uppercase"
                        >
                          Assign & Review
                        </button>
                      </div>
                    </div>
                  )}

                  {selectedTicket.status === 'Under Review' && (
                    <div className="space-y-2">
                      <label className="block text-[11px] font-bold text-slate-300 uppercase">Official Resolution Notes</label>
                      <textarea
                        rows={2}
                        placeholder="Enter final resolution details or revaluation result..."
                        value={resolutionNoteInput}
                        onChange={e => setResolutionNoteInput(e.target.value)}
                        className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-400 font-medium"
                      />
                      <button
                        onClick={() => handleResolveTicket(selectedTicket.id)}
                        className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black rounded-xl uppercase tracking-wider"
                      >
                        Resolve Grievance & Close Ticket
                      </button>
                    </div>
                  )}
                </div>
              )}

            </div>
          ) : (
            <div className="py-20 text-center text-slate-400 space-y-2">
              <ShieldAlert className="w-12 h-12 mx-auto text-slate-300" />
              <p className="text-xs font-medium">Select a grievance ticket from the list to view its resolution timeline.</p>
            </div>
          )}
        </div>

      </div>

      {/* Raise Grievance Modal */}
      {showRaiseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
          <div className="bg-white border-2 border-slate-200 text-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <h4 className="text-base font-black text-[#003366] uppercase">Raise Official Grievance Ticket</h4>
            <form onSubmit={handleRaiseTicket} className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Grievance Category</label>
                <select
                  value={newTicket.category}
                  onChange={e => setNewTicket({ ...newTicket, category: e.target.value as GrievanceCategory })}
                  className="w-full px-3.5 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-[#003366]"
                >
                  <option value="Certificate Issue">Certificate Issue</option>
                  <option value="Revaluation">Revaluation</option>
                  <option value="Mark Correction">Mark Correction</option>
                  <option value="Syllabus Suggestion">Syllabus Suggestion</option>
                  <option value="Technical Issue">Technical Issue</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Subject</label>
                <input
                  type="text"
                  placeholder="e.g. Revaluation request for BED201 Educational Psychology"
                  value={newTicket.subject}
                  onChange={e => setNewTicket({ ...newTicket, subject: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-[#003366]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Detailed Description</label>
                <textarea
                  rows={4}
                  placeholder="Provide candidate register numbers, subject codes, and specific concern..."
                  value={newTicket.description}
                  onChange={e => setNewTicket({ ...newTicket, description: e.target.value })}
                  className="w-full p-3 bg-slate-50 border-2 border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-[#003366]"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowRaiseModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 text-xs font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#003366] text-white text-xs font-black rounded-xl uppercase tracking-wide"
                >
                  Submit Ticket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
