import React, { useState, useEffect } from 'react';
import {
  Bot,
  Send,
  Sparkles,
  HelpCircle,
  ShieldCheck,
  CheckCircle,
  Database,
  ArrowRight,
  Info,
  AlertTriangle,
  FileText,
  BarChart2,
  Calendar,
  Layers
} from 'lucide-react';
import { User, AssistantResponse } from '../types';
import { api } from '../services/api';

interface AIAssistantViewProps {
  currentUser: User;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  evidence?: any;
  suggestedActions?: string[];
  district?: string | null;
  reportingPeriod?: string;
  datasetClassification?: string;
  sqlMetricsSummary?: any;
  insufficientData?: boolean;
  timestamp: string;
}

export const AIAssistantView: React.FC<AIAssistantViewProps> = ({ currentUser }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [suggestedQuestions, setSuggestedQuestions] = useState<string[]>([]);

  useEffect(() => {
    api.getSuggestedQuestions().then((q) => setSuggestedQuestions(q)).catch(() => {});

    // Working example conversation pre-loaded
    const exampleUserMsg: ChatMessage = {
      id: 'ex-user-1',
      sender: 'user',
      text: 'What is the counselling workload and capacity gap in Kamrup Metro?',
      timestamp: '10:45 AM'
    };

    const exampleAiMsg: ChatMessage = {
      id: 'ex-ai-1',
      sender: 'assistant',
      text: 'In Kamrup Metro, there are currently 9 active healthcare counsellors deployed across 5 facilities, providing a combined monthly capacity of 650 clients. The current active caseload is 545 clients, resulting in an aggregate capacity utilization rate of 83.8%. Of the 5 tracked facilities in Kamrup Metro, 2 unit(s) exceed the 80% stress threshold, led by GMCH Psychiatric OPD operating at 87.5% capacity.',
      district: 'Kamrup Metro',
      reportingPeriod: 'Longitudinal Operational Window (24 Months / Recent Pilot Data)',
      datasetClassification: 'Synthetic Demonstration Dataset (NESFIC-D-29 Protocol)',
      sqlMetricsSummary: {
        district: 'Kamrup Metro',
        total_facilities: 5,
        active_counsellors: 9,
        monthly_client_capacity: 650,
        current_active_caseload: 545,
        utilization_rate_pct: 83.8,
        strained_facilities_count: 2,
        facilities: [
          { facility: 'GMCH Psychiatric OPD', block: 'Dispur', counsellors: 3, monthly_capacity: 200, active_caseload: 175, utilization_pct: 87.5 },
          { facility: 'Sonapur District Hospital', block: 'Sonapur', counsellors: 2, monthly_capacity: 150, active_caseload: 130, utilization_pct: 86.7 },
          { facility: 'Capital State Dispensary', block: 'Dispur', counsellors: 2, monthly_capacity: 120, active_caseload: 95, utilization_pct: 79.2 },
          { facility: 'Chandrapur Model Hospital', block: 'Chandrapur', counsellors: 1, monthly_capacity: 100, active_caseload: 80, utilization_pct: 80.0 },
          { facility: 'Rani CHC Wellness Unit', block: 'Rani', counsellors: 1, monthly_capacity: 80, active_caseload: 65, utilization_pct: 81.3 }
        ]
      },
      suggestedActions: [
        'Deploy rotational tele-counselling support to relieve GMCH and Sonapur CHC.',
        'Review pending counsellor allocation recommendation REC-2026-KM-002.'
      ],
      insufficientData: false,
      timestamp: '10:45 AM'
    };

    setMessages([exampleUserMsg, exampleAiMsg]);
  }, [currentUser]);

  const handleSend = async (queryText?: string) => {
    const textToSend = queryText || inputValue;
    if (!textToSend.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setLoading(true);

    try {
      const res: AssistantResponse = await api.queryAssistant(
        textToSend,
        currentUser.role === 'district_manager' && currentUser.district ? currentUser.district : undefined
      );

      const assistantMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'assistant',
        text: res.answer,
        evidence: res.supporting_evidence,
        suggestedActions: res.suggested_actions,
        district: res.district,
        reportingPeriod: res.reporting_period,
        datasetClassification: res.dataset_classification,
        sqlMetricsSummary: res.sql_metrics_summary,
        insufficientData: res.insufficient_data,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'assistant',
        text: `Unable to process query: ${err.message || 'Database connection issue.'}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 flex flex-col h-[calc(100vh-8.5rem)]">
      {/* Top Banner */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm shrink-0 flex items-center justify-between flex-wrap gap-3">
        <div>
          <span className="text-xs font-bold text-teal-600 uppercase tracking-wider">
            Module 7: Grounded Intelligence Interface
          </span>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center space-x-2">
            <Bot className="w-5 h-5 text-teal-600" />
            <span>AI Planning Assistant (Administrative Copilot)</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Strictly data-grounded analytical queries answering questions about trends, gaps, and priority actions.
          </p>
        </div>

        <div className="flex items-center space-x-3 text-xs">
          <div className="flex items-center space-x-1.5 font-medium text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200">
            <Database className="w-4 h-4 text-emerald-600" />
            <span>Live Database Grounded (SQL Aggregates)</span>
          </div>
          <span className="text-[11px] font-mono text-slate-500 bg-slate-100 px-2 py-1 rounded border border-slate-200">
            NESFIC-D-29
          </span>
        </div>
      </div>

      {/* Chat Messages Container */}
      <div className="flex-1 bg-white rounded-xl border border-slate-200 shadow-sm p-4 overflow-y-auto space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-3xl rounded-2xl p-4 text-xs leading-relaxed ${
                msg.sender === 'user'
                  ? 'bg-teal-700 text-white shadow-sm rounded-br-none'
                  : 'bg-slate-50 border border-slate-200 text-slate-900 shadow-sm rounded-bl-none'
              }`}
            >
              {/* Message Header & Metadata Badges */}
              <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
                <span className={`font-bold text-[11px] ${msg.sender === 'user' ? 'text-teal-200' : 'text-teal-800'}`}>
                  {msg.sender === 'user' ? 'Authorised Programme Manager' : 'Jajabor Planning Copilot'}
                </span>

                <div className="flex items-center space-x-2">
                  {msg.datasetClassification && (
                    <span className="text-[9px] font-semibold bg-amber-50 text-amber-800 border border-amber-200 px-1.5 py-0.5 rounded">
                      {msg.datasetClassification}
                    </span>
                  )}
                  {msg.district && (
                    <span className="text-[9px] font-semibold bg-teal-50 text-teal-800 border border-teal-200 px-1.5 py-0.5 rounded">
                      Scope: {msg.district}
                    </span>
                  )}
                  <span className={`text-[10px] ${msg.sender === 'user' ? 'text-teal-200' : 'text-slate-400'}`}>
                    {msg.timestamp}
                  </span>
                </div>
              </div>

              {/* Insufficient Data Warning Banner */}
              {msg.insufficientData && (
                <div className="mb-3 p-2.5 bg-amber-50 rounded-lg border border-amber-200 text-amber-900 flex items-start space-x-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block text-[11px]">INSUFFICIENT DATA ADVISORY</span>
                    <span className="text-[11px]">The queried district or scope is outside active pilot records. Available pilot districts are Kamrup Metro and Barpeta.</span>
                  </div>
                </div>
              )}

              {/* Narrative Answer */}
              <p className="whitespace-pre-line text-sm leading-relaxed">{msg.text}</p>

              {/* Database-Grounded SQL Metrics Card */}
              {msg.sqlMetricsSummary && (
                <div className="mt-3 p-3 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-bold text-slate-700 border-b border-slate-100 pb-1.5">
                    <span className="flex items-center space-x-1.5 text-teal-700">
                      <BarChart2 className="w-3.5 h-3.5" />
                      <span>Database-Grounded SQL Metrics & Evidence</span>
                    </span>
                    <span className="text-[10px] font-mono text-slate-400 font-normal">
                      Reporting Period: {msg.reportingPeriod || 'Recent Operational Cycle'}
                    </span>
                  </div>

                  {/* Summary Metric Badges */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 font-mono text-center">
                    {msg.sqlMetricsSummary.active_counsellors !== undefined && (
                      <div className="p-1.5 bg-slate-50 rounded border border-slate-100">
                        <span className="text-[9px] text-slate-500 font-sans block">Counsellors</span>
                        <span className="text-xs font-bold text-slate-800">{msg.sqlMetricsSummary.active_counsellors}</span>
                      </div>
                    )}
                    {msg.sqlMetricsSummary.monthly_client_capacity !== undefined && (
                      <div className="p-1.5 bg-slate-50 rounded border border-slate-100">
                        <span className="text-[9px] text-slate-500 font-sans block">Monthly Capacity</span>
                        <span className="text-xs font-bold text-slate-800">{msg.sqlMetricsSummary.monthly_client_capacity}</span>
                      </div>
                    )}
                    {msg.sqlMetricsSummary.current_active_caseload !== undefined && (
                      <div className="p-1.5 bg-slate-50 rounded border border-slate-100">
                        <span className="text-[9px] text-slate-500 font-sans block">Active Caseload</span>
                        <span className="text-xs font-bold text-slate-800">{msg.sqlMetricsSummary.current_active_caseload}</span>
                      </div>
                    )}
                    {msg.sqlMetricsSummary.utilization_rate_pct !== undefined && (
                      <div className="p-1.5 bg-slate-50 rounded border border-slate-100">
                        <span className="text-[9px] text-slate-500 font-sans block">Capacity Utilization</span>
                        <span className="text-xs font-bold text-teal-700">{msg.sqlMetricsSummary.utilization_rate_pct}%</span>
                      </div>
                    )}
                    {msg.sqlMetricsSummary.total_records_analysed !== undefined && (
                      <div className="p-1.5 bg-slate-50 rounded border border-slate-100">
                        <span className="text-[9px] text-slate-500 font-sans block">Total Contacts</span>
                        <span className="text-xs font-bold text-slate-800">{msg.sqlMetricsSummary.total_records_analysed}</span>
                      </div>
                    )}
                    {msg.sqlMetricsSummary.top_service_category && (
                      <div className="p-1.5 bg-slate-50 rounded border border-slate-100 col-span-2">
                        <span className="text-[9px] text-slate-500 font-sans block">Top Category</span>
                        <span className="text-xs font-bold text-teal-800 truncate block">{msg.sqlMetricsSummary.top_service_category}</span>
                      </div>
                    )}
                    {msg.sqlMetricsSummary.completion_rate_pct !== undefined && (
                      <div className="p-1.5 bg-slate-50 rounded border border-slate-100">
                        <span className="text-[9px] text-slate-500 font-sans block">Follow-up Rate</span>
                        <span className="text-xs font-bold text-emerald-700">{msg.sqlMetricsSummary.completion_rate_pct}%</span>
                      </div>
                    )}
                    {msg.sqlMetricsSummary.overdue_followups !== undefined && (
                      <div className="p-1.5 bg-slate-50 rounded border border-slate-100">
                        <span className="text-[9px] text-slate-500 font-sans block">Overdue Cases</span>
                        <span className="text-xs font-bold text-rose-700">{msg.sqlMetricsSummary.overdue_followups}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Suggested Actions Chips */}
              {msg.suggestedActions && msg.suggestedActions.length > 0 && (
                <div className="mt-3 pt-2 border-t border-slate-200/80">
                  <span className="text-[10px] font-bold text-teal-800 uppercase tracking-wider block mb-1">
                    Recommended Administrative Next Steps:
                  </span>
                  <ul className="space-y-1">
                    {msg.suggestedActions.map((act, i) => (
                      <li key={i} className="flex items-center space-x-1.5 text-teal-900 font-medium">
                        <CheckCircle className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                        <span>{act}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-xs text-slate-500 flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-teal-600 animate-spin" />
              <span>Querying database telemetry and computing grounded response...</span>
            </div>
          </div>
        )}
      </div>

      {/* Suggested Questions Chips */}
      {suggestedQuestions.length > 0 && (
        <div className="shrink-0 flex items-center space-x-2 overflow-x-auto pb-1 text-xs">
          <span className="text-slate-500 font-semibold whitespace-nowrap text-[11px]">Demonstration Questions:</span>
          {suggestedQuestions.map((q, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(q)}
              className="bg-white hover:bg-teal-50 hover:border-teal-300 border border-slate-200 text-slate-700 px-3 py-1 rounded-full whitespace-nowrap transition text-xs shadow-2xs"
            >
              {q}
            </button>
          ))}
        </div>
      )}

      {/* Input Form */}
      <div className="bg-white rounded-xl border border-slate-200 p-2 shadow-sm shrink-0">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center space-x-2"
        >
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Ask questions about service demand, capacity gaps, camps, or priority actions..."
            className="flex-1 px-4 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
          <button
            type="submit"
            disabled={!inputValue.trim() || loading}
            className="px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-lg text-xs font-bold transition flex items-center space-x-1.5 disabled:opacity-40 shadow-sm"
          >
            <span>Ask</span>
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
};
