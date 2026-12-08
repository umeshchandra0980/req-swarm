'use client'

import React, { useState } from 'react'
import type { DeliveryPlan } from '@/types/resqswarm'
import {
  AlertTriangle,
  CheckCircle2,
  FileText,
  GitCompareArrows,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from 'lucide-react'

interface HitlApprovalPanelProps {
  plan: DeliveryPlan | null
  reasoningMode: string
  busy: boolean
  onApprove: () => void
  onReject: (reason: string) => void
  onReplan: () => void
}

export function HitlApprovalPanel({
  plan,
  reasoningMode,
  busy,
  onApprove,
  onReject,
  onReplan,
}: HitlApprovalPanelProps) {
  const [showExplanation, setShowExplanation] = useState(false)
  const [rejectReason, setRejectReason] = useState('')
  const [showRejectBox, setShowRejectBox] = useState(false)

  if (!plan) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600 shadow-xs">
        No active response plan yet. Click <span className="text-[#1E40AF] font-semibold">START DISASTER SIMULATION</span> to activate the multi-agent swarm.
      </div>
    )
  }

  const statusColors: Record<string, string> = {
    AWAITING_APPROVAL: 'bg-amber-50 text-[#B45309] border-amber-200',
    APPROVED: 'bg-emerald-50 text-[#047857] border-emerald-200',
    REJECTED: 'bg-red-50 text-[#DC2626] border-red-200',
    NONE: 'bg-slate-100 text-slate-700 border-slate-200',
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <ShieldCheck className="h-5 w-5 text-[#1E40AF]" />
          <h3 className="text-sm font-semibold text-slate-900">
            Human-in-the-Loop Dispatch Gate · {plan.id}
          </h3>
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
              statusColors[plan.approval_status] || statusColors.NONE
            }`}
          >
            {plan.approval_status.replace('_', ' ')}
          </span>
          <span className="rounded bg-[#F8FAFC] border border-slate-200 px-2 py-0.5 text-[11px] font-mono text-slate-600">
            Mode: {reasoningMode}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => setShowExplanation((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-[#1E40AF] transition cursor-pointer disabled:opacity-50"
          >
            <FileText className="h-3.5 w-3.5 text-[#1E40AF]" />
            {showExplanation ? 'Hide Explanation' : 'View Decision Explanation'}
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={onReplan}
            className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-medium text-[#1E40AF] hover:bg-blue-100 transition cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${busy ? 'animate-spin' : ''}`} />
            Request Re-plan
          </button>

          {plan.approval_status !== 'APPROVED' && (
            <>
              <button
                type="button"
                disabled={busy}
                onClick={() => setShowRejectBox((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-[#DC2626] hover:bg-red-100 transition cursor-pointer disabled:opacity-50"
              >
                <XCircle className="h-3.5 w-3.5" />
                Reject Plan
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={onApprove}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#047857] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 transition cursor-pointer disabled:opacity-50"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Approve & Dispatch Fleet
              </button>
            </>
          )}
        </div>
      </div>

      {plan.diff_from_previous && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#B45309]">
            <GitCompareArrows className="h-4 w-4" />
            Self-Adapting Response · What Changed & Why
          </div>
          <p className="text-xs text-slate-900 font-medium">{plan.diff_from_previous.trigger_event}</p>
          <p className="text-xs text-slate-700">{plan.diff_from_previous.summary}</p>
          <ul className="space-y-1 text-xs text-slate-700 list-disc pl-4">
            {plan.diff_from_previous.changes.map((c, idx) => (
              <li key={idx}>{c}</li>
            ))}
          </ul>
        </div>
      )}

      {showRejectBox && (
        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-2.5">
          <input
            type="text"
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="Enter rejection reason or constraint override..."
            className="flex-1 min-w-[220px] rounded border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#DC2626]"
          />
          <button
            type="button"
            onClick={() => {
              onReject(rejectReason || 'Commander requested manual re-evaluation')
              setShowRejectBox(false)
              setRejectReason('')
            }}
            className="rounded bg-[#DC2626] px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700 cursor-pointer"
          >
            Confirm Rejection
          </button>
        </div>
      )}

      {showExplanation && (
        <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-3 text-xs text-slate-700 space-y-1.5">
          <div className="font-semibold text-[#1E40AF]">Orchestrator Decision Explanation (Cycle #{plan.cycle})</div>
          <p className="leading-relaxed">{plan.explanation}</p>
          {plan.shortages.length > 0 && (
            <div className="flex items-center gap-1.5 text-[#B45309] pt-1">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              <span>
                {plan.shortages.length} explicit resource shortage(s) reported — inventory is never fabricated.
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
