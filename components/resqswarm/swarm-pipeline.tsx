'use client'

import React from 'react'
import type { AgentStatus } from '@/types/resqswarm'
import { Check, ChevronRight, Loader2, Radio } from 'lucide-react'

interface SwarmPipelineProps {
  agents: AgentStatus[]
  cycle: number
}

export function SwarmPipeline({ agents, cycle }: SwarmPipelineProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-2">
          <Radio className="h-3.5 w-3.5 text-[#1E40AF]" />
          <span className="text-xs font-semibold text-slate-900">
            LangGraph Multi-Agent Execution Pipeline
          </span>
        </div>
        <span className="font-mono text-[11px] text-slate-500 tabular-nums">
          {cycle > 0 ? `Cycle #${cycle} · Shared SwarmState` : 'Standby · Ready for activation'}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {agents.map((ag, idx) => {
          const isRunning = ag.status === 'RUNNING'
          const isDone = ag.status === 'COMPLETED'
          const isWarn = ag.status === 'WARNING' || ag.status === 'ERROR'

          return (
            <React.Fragment key={ag.agent_id}>
              <div
                title={ag.latest_decision}
                className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs transition-all ${
                  isRunning
                    ? 'border-blue-400 bg-blue-50 text-[#1E40AF] font-semibold'
                    : isDone
                      ? 'border-emerald-200 bg-emerald-50 text-[#047857]'
                      : isWarn
                        ? 'border-amber-200 bg-amber-50 text-[#B45309]'
                        : 'border-slate-200 bg-[#F8FAFC] text-slate-600'
                }`}
              >
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-white border border-slate-200">
                  {isRunning ? (
                    <Loader2 className="h-3 w-3 animate-spin text-[#1E40AF]" />
                  ) : isDone ? (
                    <Check className="h-3 w-3 text-[#047857]" />
                  ) : (
                    <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                  )}
                </span>
                <span className="font-medium whitespace-nowrap">{ag.name}</span>
              </div>
              {idx < agents.length - 1 && (
                <ChevronRight className="h-3.5 w-3.5 text-slate-400 hidden sm:block shrink-0" />
              )}
            </React.Fragment>
          )
        })}
      </div>
    </div>
  )
}
