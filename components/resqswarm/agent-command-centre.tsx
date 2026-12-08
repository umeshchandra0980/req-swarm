'use client'

import React from 'react'
import type { AgentMessage, AgentStatus, DecisionLogEntry } from '@/types/resqswarm'
import { Activity, ArrowRight, Bot, CheckCircle, Clock, FileCheck2 } from 'lucide-react'

interface AgentCommandCentreProps {
  agents: AgentStatus[]
  messages: AgentMessage[]
  decisionLogs: DecisionLogEntry[]
}

export function AgentCommandCentre({ agents, messages, decisionLogs }: AgentCommandCentreProps) {
  const statusBadge = (status: AgentStatus['status']) => {
    switch (status) {
      case 'RUNNING':
        return 'border-blue-200 bg-blue-50 text-[#1E40AF]'
      case 'COMPLETED':
        return 'border-emerald-200 bg-emerald-50 text-[#047857]'
      case 'WARNING':
        return 'border-amber-200 bg-amber-50 text-[#B45309]'
      case 'ERROR':
        return 'border-red-200 bg-red-50 text-[#DC2626]'
      default:
        return 'border-slate-200 bg-slate-100 text-slate-600'
    }
  }

  const msgBadge = (type: AgentMessage['message_type']) => {
    switch (type) {
      case 'ALERT':
      case 'CONFLICT':
        return 'bg-red-50 text-[#DC2626] border-red-200'
      case 'APPROVAL':
        return 'bg-emerald-50 text-[#047857] border-emerald-200'
      default:
        return 'bg-blue-50 text-[#1E40AF] border-blue-200'
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        {agents.map((ag) => (
          <div
            key={ag.agent_id}
            className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col justify-between gap-2.5 shadow-xs"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F8FAFC] border border-slate-200">
                  <Bot className="h-4 w-4 text-[#1E40AF]" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-slate-900">{ag.name}</h4>
                  <p className="text-[11px] text-slate-500">{ag.role}</p>
                </div>
              </div>
              <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${statusBadge(ag.status)}`}>
                {ag.status}
              </span>
            </div>

            <p className="text-xs text-slate-700 leading-relaxed line-clamp-3">{ag.latest_decision}</p>

            <div className="flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] text-slate-500 font-mono">
              <span className="flex items-center gap-1">
                <CheckCircle className="h-3 w-3 text-[#047857]" /> Done: {ag.completed_tasks}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3 text-[#D97706]" /> Pending: {ag.pending_tasks}
              </span>
              <span>{ag.last_updated || '—'}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white flex flex-col shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-2.5">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-[#1E40AF]" />
              <h3 className="text-xs font-semibold text-slate-900">
                Agent-to-Agent Collaboration Timeline
              </h3>
            </div>
            <span className="text-[11px] font-mono text-slate-500">{messages.length} events</span>
          </div>
          <div className="max-h-[340px] overflow-y-auto divide-y divide-slate-100 px-4">
            {messages.length === 0 ? (
              <p className="py-6 text-xs text-slate-500 text-center">
                No agent communications yet. Start the simulation to watch LangGraph nodes collaborate.
              </p>
            ) : (
              [...messages].reverse().map((m) => (
                <div key={m.id} className="py-2.5 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <div className="flex items-center gap-1.5 font-semibold text-slate-900">
                      <span>{m.from_agent}</span>
                      <ArrowRight className="h-3 w-3 text-slate-400" />
                      <span className="text-[#1E40AF]">{m.to_agent}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`rounded border px-1.5 py-0.5 text-[10px] font-mono ${msgBadge(m.message_type)}`}>
                        {m.message_type}
                      </span>
                      <span className="font-mono text-slate-500">{m.timestamp}</span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-700">{m.summary}</p>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white flex flex-col shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-2.5">
            <div className="flex items-center gap-2">
              <FileCheck2 className="h-4 w-4 text-[#047857]" />
              <h3 className="text-xs font-semibold text-slate-900">
                Traceable Decision History
              </h3>
            </div>
            <span className="text-[11px] font-mono text-slate-500">{decisionLogs.length} records</span>
          </div>
          <div className="max-h-[340px] overflow-y-auto divide-y divide-slate-100 px-4">
            {decisionLogs.length === 0 ? (
              <p className="py-6 text-xs text-slate-500 text-center">No decisions recorded yet.</p>
            ) : (
              [...decisionLogs].reverse().map((d) => (
                <div key={d.id} className="py-2.5 space-y-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-[#047857]">
                      Cycle #{d.cycle} · {d.agent}
                    </span>
                    <span className="font-mono text-slate-500">{d.timestamp}</span>
                  </div>
                  <div className="text-xs font-medium text-slate-900">{d.decision}</div>
                  <p className="text-xs text-slate-600">{d.rationale}</p>
                  {d.evidence.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {d.evidence.slice(0, 4).map((ev, i) => (
                        <span
                          key={i}
                          className="rounded bg-[#F8FAFC] border border-slate-200 px-1.5 py-0.5 text-[10px] font-mono text-slate-700"
                        >
                          {ev}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
