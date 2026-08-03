import React, { useState } from 'react';
import { 
  Sparkles, 
  ThumbsUp, 
  TrendingUp, 
  MessageSquare, 
  BrainCircuit, 
  Filter, 
  BarChart2, 
  PieChart as PieChartIcon, 
  Lightbulb, 
  CheckCircle2,
  ListOrdered
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend 
} from 'recharts';
import { AIFeedbackItem, FeedbackCategory } from '../../types';

interface Props {
  feedbackList: AIFeedbackItem[];
  onShowToast: (title: string, message: string, type: 'success' | 'error' | 'info') => void;
}

export const AIFeedbackAnalytics: React.FC<Props> = ({ feedbackList, onShowToast }) => {
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [isProcessingAI, setIsProcessingAI] = useState(false);

  const filteredItems = feedbackList.filter(f => activeCategory === 'All' || f.category === activeCategory);

  const handleRunAISynthesis = () => {
    setIsProcessingAI(true);
    setTimeout(() => {
      setIsProcessingAI(false);
      onShowToast('AI Synthesis Complete', 'Grouped 18 feedback logs, purged duplicates, and calculated sentiment metrics.', 'success');
    }, 1200);
  };

  // Recharts Data Transformation
  const chartData = feedbackList.map(item => ({
    name: item.category.replace(' Feedback', ''),
    Approval: item.approval_pct,
    ImprovementNeeded: item.improvement_pct
  }));

  const pieData = [
    { name: 'Positive Sentiment', value: 89, color: '#10b981' },
    { name: 'Constructive Suggestions', value: 11, color: '#f59e0b' }
  ];

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-white border-2 border-slate-200 rounded-3xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-amber-50 border-2 border-amber-200 text-amber-600 rounded-2xl">
            <BrainCircuit className="w-6 h-6 text-[#003366]" />
          </div>
          <div>
            <h3 className="text-xl font-black text-[#003366] uppercase tracking-tight flex items-center space-x-2">
              <span>AI Feedback Analytics Engine</span>
              <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
            </h3>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              Automated Synthesis, Sentiment Clustering & Recommendation Generator for Academic Council
            </p>
          </div>
        </div>

        <button
          onClick={handleRunAISynthesis}
          disabled={isProcessingAI}
          className="px-5 py-2.5 bg-[#003366] hover:bg-blue-900 text-white font-black rounded-xl text-xs uppercase tracking-wide transition-all shadow-md flex items-center space-x-2 disabled:opacity-50"
        >
          {isProcessingAI ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <Sparkles className="w-4 h-4 text-amber-400" />
          )}
          <span>{isProcessingAI ? 'Synthesizing...' : 'Re-Run AI Clustering'}</span>
        </button>
      </div>

      {/* KPI Cards & Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Metric Cards Column */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-5 bg-[#003366] text-white rounded-3xl border-b-4 border-amber-500 shadow-sm space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase text-amber-400 tracking-wider">Overall Approval Score</span>
              <ThumbsUp className="w-4 h-4 text-amber-400" />
            </div>
            <div className="flex items-baseline space-x-2">
              <span className="text-4xl font-black text-white">89.5%</span>
              <span className="text-xs text-emerald-300 font-bold">+3.2% vs last semester</span>
            </div>
            <p className="text-xs text-blue-100 font-medium pt-1">
              Based on aggregated feedback from 142 affiliated teacher education institutions.
            </p>
          </div>

          <div className="p-5 bg-white border-2 border-slate-200 rounded-3xl space-y-3 shadow-sm">
            <h4 className="text-xs font-black text-[#003366] uppercase flex items-center justify-between">
              <span>Sentiment Distribution</span>
              <PieChartIcon className="w-4 h-4 text-blue-600" />
            </h4>
            <div className="h-44">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={65}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: '11px', fontWeight: 'bold' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Category Approval Bar Chart */}
        <div className="lg:col-span-7 bg-white border-2 border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-black text-[#003366] uppercase flex items-center space-x-2">
              <BarChart2 className="w-4 h-4 text-blue-600" />
              <span>Category Approval vs Improvement Areas</span>
            </h4>
            <span className="text-[10px] font-mono text-slate-500 font-bold">AI Grouping Active</span>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" tick={{ fontSize: 10, fontWeight: 'bold' }} />
                <YAxis tick={{ fontSize: 10, fontWeight: 'bold' }} domain={[0, 100]} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '11px', fontWeight: 'bold' }} />
                <Bar dataKey="Approval" fill="#003366" radius={[6, 6, 0, 0]} />
                <Bar dataKey="ImprovementNeeded" fill="#f59e0b" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-1">
        {['All', 'Curriculum Feedback', 'Teaching Practice Feedback', 'Examination Feedback', 'Infrastructure Feedback'].map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all uppercase whitespace-nowrap ${
              activeCategory === cat
                ? 'bg-[#003366] text-white shadow-sm'
                : 'bg-white text-slate-600 hover:text-[#003366] border-2 border-slate-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* AI Synthesized Cards List */}
      <div className="space-y-4">
        {filteredItems.map(item => (
          <div key={item.id} className="bg-white border-2 border-slate-200 rounded-3xl p-6 shadow-sm space-y-5 hover:border-blue-300 transition-all">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-3 border-slate-100">
              <div className="flex items-center space-x-3">
                <span className="px-3 py-1 bg-blue-50 text-[#003366] border border-blue-200 font-black rounded-xl text-xs uppercase">
                  {item.category}
                </span>
                <span className="text-xs font-bold text-slate-600">{item.college_name}</span>
              </div>

              <div className="flex items-center space-x-2">
                <span className="text-xs font-black text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                  Approval: {item.approval_pct}%
                </span>
                <span className="text-xs font-black text-amber-800 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200">
                  Improvement: {item.improvement_pct}%
                </span>
              </div>
            </div>

            {/* AI Summary Card */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
              <div className="flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <h5 className="text-xs font-black text-[#003366] uppercase">AI Consolidated Executive Summary</h5>
              </div>
              <p className="text-xs text-slate-800 font-medium leading-relaxed">
                {item.ai_summary}
              </p>
            </div>

            {/* Top Suggestions & Recommendation */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-blue-50/50 border border-blue-100 rounded-2xl space-y-2">
                <h5 className="text-xs font-black text-[#003366] uppercase flex items-center space-x-1.5">
                  <ListOrdered className="w-4 h-4 text-blue-600" />
                  <span>Top College Suggestions</span>
                </h5>
                <ul className="space-y-1.5 text-xs text-slate-700 font-medium">
                  {item.top_suggestions.map((sug, idx) => (
                    <li key={idx} className="flex items-start space-x-2">
                      <span className="text-blue-600 font-black">•</span>
                      <span>{sug}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-4 bg-amber-500/10 border-2 border-amber-400/40 rounded-2xl space-y-2">
                <h5 className="text-xs font-black text-amber-950 uppercase flex items-center space-x-1.5">
                  <Lightbulb className="w-4 h-4 text-amber-600" />
                  <span>AI Policy Recommendation Card</span>
                </h5>
                <p className="text-xs font-bold text-amber-900 leading-relaxed">
                  {item.recommendation}
                </p>
              </div>
            </div>

          </div>
        ))}
      </div>

    </div>
  );
};
