'use client'

import React, { useState, useCallback, useEffect } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import type { AIAgentResponse } from '@/lib/aiAgent'
import { FiHome, FiBriefcase, FiBookOpen, FiDollarSign, FiTrendingUp, FiSettings, FiPlus, FiRefreshCw, FiX, FiCheckCircle, FiAlertCircle, FiChevronRight, FiZap, FiTarget, FiBarChart2, FiCalendar, FiActivity, FiArrowUpRight, FiArrowDownRight, FiLoader, FiMenu, FiPercent, FiLayers, FiAward, FiStar } from 'react-icons/fi'

// --- AGENT IDS ---
const WORKSPACE_COORDINATOR_ID = '6996ba92910fdc0fc93efe64'
const INSIGHTS_AGENT_ID = '6996ba9343854f9a9f502ddb'
const NOTION_TASK_AGENT_ID = '6996ba75a70005839efd8688'
const CALENDAR_DEADLINE_AGENT_ID = '6996ba757a21c1635e918e6a'

// --- THEME ---
const THEME = {
  bg: 'hsl(20, 40%, 4%)',
  fg: 'hsl(30, 30%, 95%)',
  card: 'hsl(20, 40%, 6%)',
  cardFg: 'hsl(30, 30%, 95%)',
  popover: 'hsl(20, 40%, 9%)',
  primary: 'hsl(30, 30%, 95%)',
  primaryFg: 'hsl(20, 40%, 10%)',
  secondary: 'hsl(20, 35%, 12%)',
  secondaryFg: 'hsl(30, 30%, 95%)',
  accent: 'hsl(24, 80%, 45%)',
  accentFg: 'hsl(30, 30%, 98%)',
  destructive: 'hsl(0, 63%, 31%)',
  muted: 'hsl(20, 30%, 15%)',
  mutedFg: 'hsl(30, 20%, 60%)',
  border: 'hsl(20, 30%, 15%)',
  input: 'hsl(20, 30%, 20%)',
  ring: 'hsl(24, 80%, 45%)',
  sidebarBg: 'hsl(20, 40%, 5%)',
  sidebarFg: 'hsl(30, 30%, 95%)',
  sidebarBorder: 'hsl(20, 30%, 12%)',
  sidebarPrimary: 'hsl(24, 80%, 45%)',
  sidebarAccent: 'hsl(20, 30%, 12%)',
}

// --- TYPES ---
type Screen = 'dashboard' | 'projects' | 'learning' | 'finances' | 'insights'

interface Project {
  id: string
  clientName: string
  title: string
  description: string
  deliverables: string
  deadline: string
  budget: number
  status: 'Active' | 'Review' | 'Complete'
}

interface LearningEntry {
  id: string
  courseName: string
  topic: string
  completion: number
  notes: string
  dateLogged: string
}

interface FinanceEntry {
  id: string
  type: 'earning' | 'spending'
  amount: number
  category: string
  project: string
  date: string
}

interface SyncResult {
  status: string
  message: string
  actionsTaken: string[]
  details: string
  recommendations: string[]
}

// --- SAMPLE DATA ---
const SAMPLE_PROJECTS: Project[] = [
  { id: 'p1', clientName: 'Acme Corp', title: 'Brand Launch Video', description: 'Full brand launch campaign video with 3 cuts', deliverables: '30s teaser, 60s hero, 15s social cuts', deadline: '2026-03-15', budget: 8500, status: 'Active' },
  { id: 'p2', clientName: 'Stellar Studios', title: 'Product Demo Reel', description: 'Product showcase reel for SaaS platform', deliverables: '90s demo video, 6 feature clips', deadline: '2026-03-01', budget: 5200, status: 'Review' },
  { id: 'p3', clientName: 'Neon Fitness', title: 'Workout Series', description: 'Monthly workout tutorial series', deliverables: '4 workout videos, intro/outro templates', deadline: '2026-02-28', budget: 3800, status: 'Active' },
  { id: 'p4', clientName: 'TechVibe', title: 'App Promo', description: 'App store promotional video', deliverables: '30s app promo, screenshots', deadline: '2026-02-20', budget: 2500, status: 'Complete' },
]

const SAMPLE_LEARNING: LearningEntry[] = [
  { id: 'l1', courseName: 'Advanced Color Grading', topic: 'DaVinci Resolve', completion: 72, notes: 'Completed HDR module, starting ACES workflow', dateLogged: '2026-02-18' },
  { id: 'l2', courseName: 'Motion Graphics Mastery', topic: 'After Effects', completion: 45, notes: 'Learning expressions and 3D layers', dateLogged: '2026-02-16' },
  { id: 'l3', courseName: 'Sound Design for Film', topic: 'Audio', completion: 90, notes: 'Nearly done, final project pending', dateLogged: '2026-02-14' },
]

const SAMPLE_FINANCES: FinanceEntry[] = [
  { id: 'f1', type: 'earning', amount: 4200, category: 'Project Payment', project: 'Brand Launch Video', date: '2026-02-15' },
  { id: 'f2', type: 'earning', amount: 2600, category: 'Project Payment', project: 'Product Demo Reel', date: '2026-02-10' },
  { id: 'f3', type: 'spending', amount: 49, category: 'Software Subscription', project: 'General', date: '2026-02-12' },
  { id: 'f4', type: 'spending', amount: 199, category: 'Course Purchase', project: 'Learning', date: '2026-02-08' },
  { id: 'f5', type: 'earning', amount: 1500, category: 'Freelance Gig', project: 'Workout Series', date: '2026-02-05' },
  { id: 'f6', type: 'spending', amount: 85, category: 'Stock Footage', project: 'App Promo', date: '2026-02-03' },
]

// --- HELPERS ---
function generateId() {
  return Math.random().toString(36).substring(2, 10)
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm leading-relaxed">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
  )
}

function handleAgentResponse(result: AIAgentResponse): SyncResult | null {
  if (result.success && result.response) {
    const agentResult = result.response.result
    const status = agentResult?.status || 'unknown'
    const message = agentResult?.message || result.response.message || ''
    const actionsTaken = Array.isArray(agentResult?.data?.actions_taken) ? agentResult.data.actions_taken : []
    const details = agentResult?.data?.details || ''
    const recommendations = Array.isArray(agentResult?.data?.recommendations) ? agentResult.data.recommendations : []
    return { status, message, actionsTaken, details, recommendations }
  }
  return null
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(amount)
}

// --- COMPONENTS ---

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, { bg: string; text: string }> = {
    'Active': { bg: 'hsl(24, 80%, 45%)', text: 'hsl(30, 30%, 98%)' },
    'Review': { bg: 'hsl(45, 80%, 45%)', text: 'hsl(20, 40%, 10%)' },
    'Complete': { bg: 'hsl(140, 50%, 35%)', text: 'hsl(30, 30%, 98%)' },
    'success': { bg: 'hsl(140, 50%, 35%)', text: 'hsl(30, 30%, 98%)' },
    'error': { bg: 'hsl(0, 63%, 31%)', text: 'hsl(30, 30%, 98%)' },
    'partial': { bg: 'hsl(45, 80%, 45%)', text: 'hsl(20, 40%, 10%)' },
  }
  const c = colors[status] || { bg: THEME.muted, text: THEME.mutedFg }
  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold tracking-tight" style={{ background: c.bg, color: c.text }}>
      {status}
    </span>
  )
}

function SkeletonCard() {
  return (
    <div className="rounded-2xl p-6 animate-pulse" style={{ background: THEME.card, border: `2px solid ${THEME.border}` }}>
      <div className="h-4 rounded-lg w-3/4 mb-3" style={{ background: THEME.muted }} />
      <div className="h-3 rounded-lg w-1/2 mb-2" style={{ background: THEME.muted }} />
      <div className="h-3 rounded-lg w-2/3" style={{ background: THEME.muted }} />
    </div>
  )
}

function SyncResultPanel({ syncResult, onClose }: { syncResult: SyncResult; onClose: () => void }) {
  return (
    <div className="rounded-2xl p-5 relative" style={{ background: THEME.secondary, border: `2px solid ${THEME.accent}` }}>
      <button onClick={onClose} className="absolute top-3 right-3 p-1 rounded-lg transition-colors hover:opacity-70" style={{ color: THEME.mutedFg }}>
        <FiX size={16} />
      </button>
      <div className="flex items-center gap-2 mb-3">
        {syncResult.status === 'success' ? (
          <FiCheckCircle size={18} style={{ color: 'hsl(140, 50%, 45%)' }} />
        ) : syncResult.status === 'error' ? (
          <FiAlertCircle size={18} style={{ color: 'hsl(0, 63%, 50%)' }} />
        ) : (
          <FiCheckCircle size={18} style={{ color: THEME.accent }} />
        )}
        <StatusBadge status={syncResult.status} />
      </div>
      <div style={{ color: THEME.fg }} className="mb-3">
        {renderMarkdown(syncResult.message)}
      </div>
      {Array.isArray(syncResult.actionsTaken) && syncResult.actionsTaken.length > 0 && (
        <div className="mb-3">
          <span className="text-xs font-semibold tracking-tight mb-1 block" style={{ color: THEME.accent }}>Actions Taken</span>
          {syncResult.actionsTaken.map((action, i) => (
            <div key={i} className="text-sm flex items-start gap-2 py-0.5" style={{ color: THEME.mutedFg }}>
              <FiChevronRight size={12} className="mt-1 flex-shrink-0" style={{ color: THEME.accent }} />
              <span>{action}</span>
            </div>
          ))}
        </div>
      )}
      {syncResult.details && (
        <div className="mb-3" style={{ color: THEME.mutedFg }}>
          <span className="text-xs font-semibold tracking-tight mb-1 block" style={{ color: THEME.accent }}>Details</span>
          {renderMarkdown(syncResult.details)}
        </div>
      )}
      {Array.isArray(syncResult.recommendations) && syncResult.recommendations.length > 0 && (
        <div>
          <span className="text-xs font-semibold tracking-tight mb-1 block" style={{ color: THEME.accent }}>Recommendations</span>
          {syncResult.recommendations.map((rec, i) => (
            <div key={i} className="text-xs flex items-start gap-2 py-0.5" style={{ color: THEME.mutedFg }}>
              <FiStar size={10} className="mt-0.5 flex-shrink-0" style={{ color: THEME.accent }} />
              <span>{rec}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function SlideOverPanel({ show, onClose, title, children }: { show: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  if (!show) return null
  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0" style={{ background: 'rgba(0,0,0,0.6)' }} onClick={onClose} />
      <div className="relative w-full max-w-md h-full overflow-y-auto p-6" style={{ background: THEME.card, borderLeft: `2px solid ${THEME.border}` }}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold tracking-tight font-serif" style={{ color: THEME.fg }}>{title}</h2>
          <button onClick={onClose} className="p-2 rounded-xl transition-colors" style={{ color: THEME.mutedFg, background: THEME.muted }}>
            <FiX size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

function StatCard({ icon, label, value, sub }: { icon: React.ReactNode; label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-2xl p-5 transition-all duration-300 hover:shadow-xl" style={{ background: THEME.card, border: `2px solid ${THEME.border}` }}>
      <div className="flex items-center gap-3 mb-3">
        <div className="p-2.5 rounded-xl" style={{ background: THEME.secondary }}>
          {icon}
        </div>
        <span className="text-xs font-semibold tracking-tight uppercase" style={{ color: THEME.mutedFg }}>{label}</span>
      </div>
      <div className="text-2xl font-bold tracking-tight" style={{ color: THEME.fg }}>{value}</div>
      {sub && <div className="text-xs mt-1" style={{ color: THEME.mutedFg }}>{sub}</div>}
    </div>
  )
}

function EmptyState({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
      <div className="p-4 rounded-2xl mb-4" style={{ background: THEME.secondary }}>
        {icon}
      </div>
      <h3 className="text-base font-semibold tracking-tight mb-2" style={{ color: THEME.fg }}>{title}</h3>
      <p className="text-sm max-w-sm" style={{ color: THEME.mutedFg }}>{description}</p>
    </div>
  )
}

function AgentInfoPanel({ activeAgentId }: { activeAgentId: string | null }) {
  const agents = [
    { id: WORKSPACE_COORDINATOR_ID, name: 'Workspace Coordinator', purpose: 'Orchestrates sync across Notion & Calendar' },
    { id: NOTION_TASK_AGENT_ID, name: 'Notion Task Agent', purpose: 'Creates/updates Notion pages and databases' },
    { id: CALENDAR_DEADLINE_AGENT_ID, name: 'Calendar Deadline Agent', purpose: 'Manages Google Calendar events & reminders' },
    { id: INSIGHTS_AGENT_ID, name: 'Insights & Summary Agent', purpose: 'Analyzes data and generates recommendations' },
  ]
  return (
    <div className="rounded-2xl p-4" style={{ background: THEME.card, border: `2px solid ${THEME.border}` }}>
      <h3 className="text-xs font-semibold tracking-tight uppercase mb-3" style={{ color: THEME.mutedFg }}>Agent Network</h3>
      <div className="space-y-2">
        {agents.map(agent => (
          <div key={agent.id} className="flex items-center gap-3 py-1.5 px-2 rounded-xl transition-colors" style={{ background: activeAgentId === agent.id ? THEME.secondary : 'transparent' }}>
            <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: activeAgentId === agent.id ? THEME.accent : THEME.muted }} />
            <div className="min-w-0">
              <div className="text-xs font-semibold tracking-tight truncate" style={{ color: activeAgentId === agent.id ? THEME.accent : THEME.fg }}>{agent.name}</div>
              <div className="text-xs truncate" style={{ color: THEME.mutedFg }}>{agent.purpose}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// --- FORM COMPONENTS ---

function FormLabel({ children }: { children: React.ReactNode }) {
  return <label className="block text-xs font-semibold tracking-tight mb-1.5" style={{ color: THEME.mutedFg }}>{children}</label>
}

function FormInput({ value, onChange, placeholder, type = 'text' }: { value: string; onChange: (v: string) => void; placeholder?: string; type?: string }) {
  return (
    <input
      type={type}
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full rounded-xl px-4 py-2.5 text-sm outline-none transition-colors"
      style={{ background: THEME.input, color: THEME.fg, border: `2px solid ${THEME.border}` }}
    />
  )
}

function FormTextarea({ value, onChange, placeholder, rows = 3 }: { value: string; onChange: (v: string) => void; placeholder?: string; rows?: number }) {
  return (
    <textarea
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      className="w-full rounded-xl px-4 py-2.5 text-sm outline-none transition-colors resize-none"
      style={{ background: THEME.input, color: THEME.fg, border: `2px solid ${THEME.border}` }}
    />
  )
}

function FormSelect({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: { value: string; label: string }[] }) {
  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      className="w-full rounded-xl px-4 py-2.5 text-sm outline-none transition-colors appearance-none cursor-pointer"
      style={{ background: THEME.input, color: THEME.fg, border: `2px solid ${THEME.border}` }}
    >
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  )
}

function PrimaryButton({ onClick, disabled, loading, children, fullWidth }: { onClick: () => void; disabled?: boolean; loading?: boolean; children: React.ReactNode; fullWidth?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-semibold tracking-tight transition-all duration-300 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed ${fullWidth ? 'w-full' : ''}`}
      style={{ background: THEME.accent, color: THEME.accentFg }}
    >
      {loading && <FiLoader className="animate-spin" size={16} />}
      {children}
    </button>
  )
}

function SecondaryButton({ onClick, disabled, children }: { onClick: () => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-semibold tracking-tight transition-all duration-300 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
      style={{ background: THEME.secondary, color: THEME.fg, border: `2px solid ${THEME.border}` }}
    >
      {children}
    </button>
  )
}

// --- SCREEN: DASHBOARD ---
function DashboardScreen({
  projects, learning, finances, sampleData,
  syncing, syncResult, onSync, onClearSync, activeAgentId,
}: {
  projects: Project[]
  learning: LearningEntry[]
  finances: FinanceEntry[]
  sampleData: boolean
  syncing: boolean
  syncResult: SyncResult | null
  onSync: () => void
  onClearSync: () => void
  activeAgentId: string | null
}) {
  const activeProjects = projects.filter(p => p.status === 'Active').length
  const totalEarnings = finances.filter(f => f.type === 'earning').reduce((s, f) => s + f.amount, 0)
  const avgLearning = learning.length > 0 ? Math.round(learning.reduce((s, l) => s + l.completion, 0) / learning.length) : 0
  const upcomingDeadlines = projects.filter(p => p.status !== 'Complete').length

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight font-serif" style={{ color: THEME.fg }}>Dashboard</h1>
          <p className="text-sm mt-1" style={{ color: THEME.mutedFg }}>Overview of your creative workflow</p>
        </div>
        <PrimaryButton onClick={onSync} loading={syncing} disabled={syncing}>
          <FiRefreshCw size={16} />
          Sync & Update
        </PrimaryButton>
      </div>

      {syncResult && <SyncResultPanel syncResult={syncResult} onClose={onClearSync} />}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={<FiPercent size={18} style={{ color: THEME.accent }} />} label="Learning Progress" value={`${avgLearning}%`} sub={`${learning.length} active courses`} />
        <StatCard icon={<FiBriefcase size={18} style={{ color: THEME.accent }} />} label="Active Projects" value={`${activeProjects}`} sub={`${projects.length} total`} />
        <StatCard icon={<FiDollarSign size={18} style={{ color: THEME.accent }} />} label="Earnings This Month" value={formatCurrency(totalEarnings)} sub="Across all projects" />
        <StatCard icon={<FiCalendar size={18} style={{ color: THEME.accent }} />} label="Upcoming Deadlines" value={`${upcomingDeadlines}`} sub="Projects in progress" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <div className="rounded-2xl p-5" style={{ background: THEME.card, border: `2px solid ${THEME.border}` }}>
          <h2 className="text-base font-bold tracking-tight mb-4 font-serif" style={{ color: THEME.fg }}>Recent Activity</h2>
          {projects.length === 0 && learning.length === 0 && finances.length === 0 ? (
            <EmptyState icon={<FiActivity size={24} style={{ color: THEME.mutedFg }} />} title="No activity yet" description="Add projects, log learning, or track finances to see activity here." />
          ) : (
            <div className="space-y-3">
              {projects.slice(0, 3).map(p => (
                <div key={p.id} className="flex items-center gap-3 p-3 rounded-xl" style={{ background: THEME.secondary }}>
                  <div className="p-2 rounded-lg" style={{ background: THEME.muted }}>
                    <FiBriefcase size={14} style={{ color: THEME.accent }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold tracking-tight truncate" style={{ color: THEME.fg }}>{p.title}</div>
                    <div className="text-xs" style={{ color: THEME.mutedFg }}>{p.clientName}</div>
                  </div>
                  <StatusBadge status={p.status} />
                </div>
              ))}
              {learning.slice(0, 2).map(l => (
                <div key={l.id} className="flex items-center gap-3 p-3 rounded-xl" style={{ background: THEME.secondary }}>
                  <div className="p-2 rounded-lg" style={{ background: THEME.muted }}>
                    <FiBookOpen size={14} style={{ color: THEME.accent }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold tracking-tight truncate" style={{ color: THEME.fg }}>{l.courseName}</div>
                    <div className="text-xs" style={{ color: THEME.mutedFg }}>{l.completion}% complete</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming Deadlines */}
        <div className="rounded-2xl p-5" style={{ background: THEME.card, border: `2px solid ${THEME.border}` }}>
          <h2 className="text-base font-bold tracking-tight mb-4 font-serif" style={{ color: THEME.fg }}>Upcoming Deadlines</h2>
          {projects.filter(p => p.status !== 'Complete').length === 0 ? (
            <EmptyState icon={<FiCalendar size={24} style={{ color: THEME.mutedFg }} />} title="No upcoming deadlines" description="Add projects with deadlines to see your timeline here." />
          ) : (
            <div className="space-y-3">
              {projects.filter(p => p.status !== 'Complete').sort((a, b) => a.deadline.localeCompare(b.deadline)).map(p => (
                <div key={p.id} className="flex items-center gap-3 p-3 rounded-xl" style={{ background: THEME.secondary }}>
                  <div className="flex flex-col items-center justify-center p-2 rounded-xl min-w-[50px]" style={{ background: THEME.muted }}>
                    <span className="text-xs font-bold" style={{ color: THEME.accent }}>{p.deadline.split('-')[1]}/{p.deadline.split('-')[2]}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold tracking-tight truncate" style={{ color: THEME.fg }}>{p.title}</div>
                    <div className="text-xs" style={{ color: THEME.mutedFg }}>{p.clientName} -- {formatCurrency(p.budget)}</div>
                  </div>
                  <StatusBadge status={p.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <AgentInfoPanel activeAgentId={activeAgentId} />
    </div>
  )
}

// --- SCREEN: PROJECTS ---
function ProjectsScreen({
  projects, setProjects, syncing, syncResult, onSync, onClearSync,
}: {
  projects: Project[]
  setProjects: React.Dispatch<React.SetStateAction<Project[]>>
  syncing: boolean
  syncResult: SyncResult | null
  onSync: () => void
  onClearSync: () => void
}) {
  const [showForm, setShowForm] = useState(false)
  const [filterStatus, setFilterStatus] = useState<string>('All')
  const [form, setForm] = useState({ clientName: '', title: '', description: '', deliverables: '', deadline: '', budget: '', status: 'Active' as Project['status'] })

  const filtered = filterStatus === 'All' ? projects : projects.filter(p => p.status === filterStatus)

  const handleAdd = () => {
    if (!form.clientName || !form.title) return
    const newProject: Project = {
      id: generateId(),
      clientName: form.clientName,
      title: form.title,
      description: form.description,
      deliverables: form.deliverables,
      deadline: form.deadline,
      budget: parseFloat(form.budget) || 0,
      status: form.status,
    }
    setProjects(prev => [...prev, newProject])
    setForm({ clientName: '', title: '', description: '', deliverables: '', deadline: '', budget: '', status: 'Active' })
    setShowForm(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight font-serif" style={{ color: THEME.fg }}>Projects</h1>
          <p className="text-sm mt-1" style={{ color: THEME.mutedFg }}>Manage client projects and deliverables</p>
        </div>
        <div className="flex items-center gap-3">
          <PrimaryButton onClick={onSync} loading={syncing} disabled={syncing}>
            <FiRefreshCw size={16} />
            Sync & Update
          </PrimaryButton>
          <SecondaryButton onClick={() => setShowForm(true)}>
            <FiPlus size={16} />
            Add Project
          </SecondaryButton>
        </div>
      </div>

      {syncResult && <SyncResultPanel syncResult={syncResult} onClose={onClearSync} />}

      {/* Filters */}
      <div className="flex items-center gap-2">
        {['All', 'Active', 'Review', 'Complete'].map(s => (
          <button key={s} onClick={() => setFilterStatus(s)} className="px-4 py-1.5 rounded-xl text-xs font-semibold tracking-tight transition-all duration-200" style={{ background: filterStatus === s ? THEME.accent : THEME.secondary, color: filterStatus === s ? THEME.accentFg : THEME.mutedFg, border: `2px solid ${filterStatus === s ? THEME.accent : THEME.border}` }}>
            {s}
          </button>
        ))}
      </div>

      {/* Project Cards */}
      {filtered.length === 0 ? (
        <EmptyState icon={<FiBriefcase size={24} style={{ color: THEME.mutedFg }} />} title="No projects yet" description="Add your first client project to get started tracking deliverables, deadlines, and budgets." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map(p => (
            <div key={p.id} className="rounded-2xl p-5 transition-all duration-300 hover:shadow-xl" style={{ background: THEME.card, border: `2px solid ${THEME.border}` }}>
              <div className="flex items-start justify-between mb-3">
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold tracking-tight uppercase" style={{ color: THEME.mutedFg }}>{p.clientName}</div>
                  <h3 className="text-base font-bold tracking-tight mt-1 font-serif" style={{ color: THEME.fg }}>{p.title}</h3>
                </div>
                <StatusBadge status={p.status} />
              </div>
              {p.description && <p className="text-sm mb-3 leading-relaxed" style={{ color: THEME.mutedFg }}>{p.description}</p>}
              {p.deliverables && (
                <div className="text-xs mb-3 p-2.5 rounded-xl" style={{ background: THEME.secondary, color: THEME.mutedFg }}>
                  <span className="font-semibold" style={{ color: THEME.accent }}>Deliverables: </span>{p.deliverables}
                </div>
              )}
              <div className="flex items-center justify-between mt-3 pt-3" style={{ borderTop: `1px solid ${THEME.border}` }}>
                <div className="flex items-center gap-1.5 text-xs" style={{ color: THEME.mutedFg }}>
                  <FiCalendar size={12} />
                  {p.deadline || 'No deadline'}
                </div>
                <div className="text-sm font-bold tracking-tight" style={{ color: THEME.accent }}>{formatCurrency(p.budget)}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Project Form */}
      <SlideOverPanel show={showForm} onClose={() => setShowForm(false)} title="Add Project">
        <div className="space-y-4">
          <div>
            <FormLabel>Client Name *</FormLabel>
            <FormInput value={form.clientName} onChange={v => setForm(prev => ({ ...prev, clientName: v }))} placeholder="e.g. Acme Corp" />
          </div>
          <div>
            <FormLabel>Project Title *</FormLabel>
            <FormInput value={form.title} onChange={v => setForm(prev => ({ ...prev, title: v }))} placeholder="e.g. Brand Launch Video" />
          </div>
          <div>
            <FormLabel>Description</FormLabel>
            <FormTextarea value={form.description} onChange={v => setForm(prev => ({ ...prev, description: v }))} placeholder="Describe the project scope..." />
          </div>
          <div>
            <FormLabel>Deliverables</FormLabel>
            <FormTextarea value={form.deliverables} onChange={v => setForm(prev => ({ ...prev, deliverables: v }))} placeholder="30s ad, 60s hero video, social cuts..." />
          </div>
          <div>
            <FormLabel>Deadline</FormLabel>
            <FormInput type="date" value={form.deadline} onChange={v => setForm(prev => ({ ...prev, deadline: v }))} />
          </div>
          <div>
            <FormLabel>Budget ($)</FormLabel>
            <FormInput type="number" value={form.budget} onChange={v => setForm(prev => ({ ...prev, budget: v }))} placeholder="5000" />
          </div>
          <div>
            <FormLabel>Status</FormLabel>
            <FormSelect value={form.status} onChange={v => setForm(prev => ({ ...prev, status: v as Project['status'] }))} options={[{ value: 'Active', label: 'Active' }, { value: 'Review', label: 'Review' }, { value: 'Complete', label: 'Complete' }]} />
          </div>
          <PrimaryButton onClick={handleAdd} disabled={!form.clientName || !form.title} fullWidth>
            <FiPlus size={16} />
            Add Project
          </PrimaryButton>
        </div>
      </SlideOverPanel>
    </div>
  )
}

// --- SCREEN: LEARNING ---
function LearningScreen({
  learning, setLearning, syncing, syncResult, onSync, onClearSync,
}: {
  learning: LearningEntry[]
  setLearning: React.Dispatch<React.SetStateAction<LearningEntry[]>>
  syncing: boolean
  syncResult: SyncResult | null
  onSync: () => void
  onClearSync: () => void
}) {
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ courseName: '', topic: '', completion: '50', notes: '' })

  const avgProgress = learning.length > 0 ? Math.round(learning.reduce((s, l) => s + l.completion, 0) / learning.length) : 0

  const handleAdd = () => {
    if (!form.courseName || !form.topic) return
    const entry: LearningEntry = {
      id: generateId(),
      courseName: form.courseName,
      topic: form.topic,
      completion: parseInt(form.completion) || 0,
      notes: form.notes,
      dateLogged: new Date().toISOString().split('T')[0],
    }
    setLearning(prev => [...prev, entry])
    setForm({ courseName: '', topic: '', completion: '50', notes: '' })
    setShowForm(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight font-serif" style={{ color: THEME.fg }}>Learning</h1>
          <p className="text-sm mt-1" style={{ color: THEME.mutedFg }}>Track your skill development and courses</p>
        </div>
        <div className="flex items-center gap-3">
          <PrimaryButton onClick={onSync} loading={syncing} disabled={syncing}>
            <FiRefreshCw size={16} />
            Sync & Update
          </PrimaryButton>
          <SecondaryButton onClick={() => setShowForm(true)}>
            <FiPlus size={16} />
            Log Progress
          </SecondaryButton>
        </div>
      </div>

      {syncResult && <SyncResultPanel syncResult={syncResult} onClose={onClearSync} />}

      {/* Progress Overview */}
      <div className="rounded-2xl p-5" style={{ background: THEME.card, border: `2px solid ${THEME.border}` }}>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold tracking-tight" style={{ color: THEME.fg }}>Overall Progress</h2>
          <span className="text-lg font-bold tracking-tight" style={{ color: THEME.accent }}>{avgProgress}%</span>
        </div>
        <div className="w-full h-3 rounded-full overflow-hidden" style={{ background: THEME.muted }}>
          <div className="h-full rounded-full transition-all duration-500" style={{ width: `${avgProgress}%`, background: THEME.accent }} />
        </div>
        <div className="text-xs mt-2" style={{ color: THEME.mutedFg }}>{learning.length} course{learning.length !== 1 ? 's' : ''} in progress</div>
      </div>

      {/* Learning Entries */}
      {learning.length === 0 ? (
        <EmptyState icon={<FiBookOpen size={24} style={{ color: THEME.mutedFg }} />} title="No learning entries yet" description="Start logging your skill development to track progress over time." />
      ) : (
        <div className="space-y-3">
          {learning.map(l => (
            <div key={l.id} className="rounded-2xl p-5 transition-all duration-300 hover:shadow-xl" style={{ background: THEME.card, border: `2px solid ${THEME.border}` }}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="text-base font-bold tracking-tight font-serif" style={{ color: THEME.fg }}>{l.courseName}</h3>
                  <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full text-xs font-semibold" style={{ background: THEME.secondary, color: THEME.accent }}>{l.topic}</span>
                </div>
                <span className="text-sm font-bold tracking-tight" style={{ color: THEME.accent }}>{l.completion}%</span>
              </div>
              <div className="w-full h-2 rounded-full overflow-hidden mb-3" style={{ background: THEME.muted }}>
                <div className="h-full rounded-full transition-all duration-500" style={{ width: `${l.completion}%`, background: THEME.accent }} />
              </div>
              {l.notes && <p className="text-sm leading-relaxed mb-2" style={{ color: THEME.mutedFg }}>{l.notes}</p>}
              <div className="text-xs" style={{ color: THEME.mutedFg }}>Logged: {l.dateLogged}</div>
            </div>
          ))}
        </div>
      )}

      {/* Log Progress Form */}
      <SlideOverPanel show={showForm} onClose={() => setShowForm(false)} title="Log Progress">
        <div className="space-y-4">
          <div>
            <FormLabel>Course Name *</FormLabel>
            <FormInput value={form.courseName} onChange={v => setForm(prev => ({ ...prev, courseName: v }))} placeholder="e.g. Advanced Color Grading" />
          </div>
          <div>
            <FormLabel>Topic *</FormLabel>
            <FormInput value={form.topic} onChange={v => setForm(prev => ({ ...prev, topic: v }))} placeholder="e.g. DaVinci Resolve" />
          </div>
          <div>
            <FormLabel>Completion ({form.completion}%)</FormLabel>
            <input
              type="range"
              min="0"
              max="100"
              value={form.completion}
              onChange={e => setForm(prev => ({ ...prev, completion: e.target.value }))}
              className="w-full h-2 rounded-full appearance-none cursor-pointer"
              style={{ background: THEME.muted, accentColor: THEME.accent }}
            />
            <div className="flex justify-between text-xs mt-1" style={{ color: THEME.mutedFg }}>
              <span>0%</span><span>100%</span>
            </div>
          </div>
          <div>
            <FormLabel>Notes</FormLabel>
            <FormTextarea value={form.notes} onChange={v => setForm(prev => ({ ...prev, notes: v }))} placeholder="What did you learn today?" />
          </div>
          <PrimaryButton onClick={handleAdd} disabled={!form.courseName || !form.topic} fullWidth>
            <FiPlus size={16} />
            Log Progress
          </PrimaryButton>
        </div>
      </SlideOverPanel>
    </div>
  )
}

// --- SCREEN: FINANCES ---
function FinancesScreen({
  finances, setFinances, projects, syncing, syncResult, onSync, onClearSync,
}: {
  finances: FinanceEntry[]
  setFinances: React.Dispatch<React.SetStateAction<FinanceEntry[]>>
  projects: Project[]
  syncing: boolean
  syncResult: SyncResult | null
  onSync: () => void
  onClearSync: () => void
}) {
  const [showForm, setShowForm] = useState(false)
  const [activeTab, setActiveTab] = useState<'earning' | 'spending'>('earning')
  const [form, setForm] = useState({ type: 'earning' as 'earning' | 'spending', amount: '', category: 'Project Payment', project: '', date: '' })

  const totalEarnings = finances.filter(f => f.type === 'earning').reduce((s, f) => s + f.amount, 0)
  const totalSpending = finances.filter(f => f.type === 'spending').reduce((s, f) => s + f.amount, 0)
  const net = totalEarnings - totalSpending

  const filteredEntries = finances.filter(f => f.type === activeTab)

  const handleAdd = () => {
    if (!form.amount || !form.category) return
    const entry: FinanceEntry = {
      id: generateId(),
      type: form.type,
      amount: parseFloat(form.amount) || 0,
      category: form.category,
      project: form.project || 'General',
      date: form.date || new Date().toISOString().split('T')[0],
    }
    setFinances(prev => [...prev, entry])
    setForm({ type: 'earning', amount: '', category: 'Project Payment', project: '', date: '' })
    setShowForm(false)
  }

  const earningCategories = [
    { value: 'Project Payment', label: 'Project Payment' },
    { value: 'Freelance Gig', label: 'Freelance Gig' },
    { value: 'Royalties', label: 'Royalties' },
    { value: 'Other Income', label: 'Other Income' },
  ]
  const spendingCategories = [
    { value: 'Software Subscription', label: 'Software Subscription' },
    { value: 'Hardware', label: 'Hardware' },
    { value: 'Course Purchase', label: 'Course Purchase' },
    { value: 'Stock Footage', label: 'Stock Footage' },
    { value: 'Marketing', label: 'Marketing' },
    { value: 'Other Expense', label: 'Other Expense' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight font-serif" style={{ color: THEME.fg }}>Finances</h1>
          <p className="text-sm mt-1" style={{ color: THEME.mutedFg }}>Track earnings and spending</p>
        </div>
        <div className="flex items-center gap-3">
          <PrimaryButton onClick={onSync} loading={syncing} disabled={syncing}>
            <FiRefreshCw size={16} />
            Sync & Update
          </PrimaryButton>
          <SecondaryButton onClick={() => setShowForm(true)}>
            <FiPlus size={16} />
            Add Entry
          </SecondaryButton>
        </div>
      </div>

      {syncResult && <SyncResultPanel syncResult={syncResult} onClose={onClearSync} />}

      {/* Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl p-5" style={{ background: THEME.card, border: `2px solid ${THEME.border}` }}>
          <div className="flex items-center gap-2 mb-2">
            <FiArrowUpRight size={16} style={{ color: 'hsl(140, 50%, 45%)' }} />
            <span className="text-xs font-semibold tracking-tight uppercase" style={{ color: THEME.mutedFg }}>Total Earnings</span>
          </div>
          <div className="text-xl font-bold tracking-tight" style={{ color: 'hsl(140, 50%, 45%)' }}>{formatCurrency(totalEarnings)}</div>
        </div>
        <div className="rounded-2xl p-5" style={{ background: THEME.card, border: `2px solid ${THEME.border}` }}>
          <div className="flex items-center gap-2 mb-2">
            <FiArrowDownRight size={16} style={{ color: 'hsl(0, 63%, 50%)' }} />
            <span className="text-xs font-semibold tracking-tight uppercase" style={{ color: THEME.mutedFg }}>Total Spending</span>
          </div>
          <div className="text-xl font-bold tracking-tight" style={{ color: 'hsl(0, 63%, 50%)' }}>{formatCurrency(totalSpending)}</div>
        </div>
        <div className="rounded-2xl p-5" style={{ background: THEME.card, border: `2px solid ${THEME.border}` }}>
          <div className="flex items-center gap-2 mb-2">
            <FiBarChart2 size={16} style={{ color: THEME.accent }} />
            <span className="text-xs font-semibold tracking-tight uppercase" style={{ color: THEME.mutedFg }}>Net</span>
          </div>
          <div className="text-xl font-bold tracking-tight" style={{ color: net >= 0 ? 'hsl(140, 50%, 45%)' : 'hsl(0, 63%, 50%)' }}>{formatCurrency(net)}</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2">
        <button onClick={() => setActiveTab('earning')} className="px-5 py-2 rounded-xl text-sm font-semibold tracking-tight transition-all duration-200" style={{ background: activeTab === 'earning' ? THEME.accent : THEME.secondary, color: activeTab === 'earning' ? THEME.accentFg : THEME.mutedFg, border: `2px solid ${activeTab === 'earning' ? THEME.accent : THEME.border}` }}>
          Earnings
        </button>
        <button onClick={() => setActiveTab('spending')} className="px-5 py-2 rounded-xl text-sm font-semibold tracking-tight transition-all duration-200" style={{ background: activeTab === 'spending' ? THEME.accent : THEME.secondary, color: activeTab === 'spending' ? THEME.accentFg : THEME.mutedFg, border: `2px solid ${activeTab === 'spending' ? THEME.accent : THEME.border}` }}>
          Spending
        </button>
      </div>

      {/* Entries */}
      {filteredEntries.length === 0 ? (
        <EmptyState icon={<FiDollarSign size={24} style={{ color: THEME.mutedFg }} />} title={`No ${activeTab} entries yet`} description={`Add your first ${activeTab} entry to start tracking your financial flow.`} />
      ) : (
        <div className="space-y-3">
          {filteredEntries.map(f => (
            <div key={f.id} className="rounded-2xl p-4 flex items-center gap-4" style={{ background: THEME.card, border: `2px solid ${THEME.border}` }}>
              <div className="p-2.5 rounded-xl" style={{ background: THEME.secondary }}>
                {f.type === 'earning' ? <FiArrowUpRight size={16} style={{ color: 'hsl(140, 50%, 45%)' }} /> : <FiArrowDownRight size={16} style={{ color: 'hsl(0, 63%, 50%)' }} />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold tracking-tight" style={{ color: THEME.fg }}>{f.category}</div>
                <div className="text-xs" style={{ color: THEME.mutedFg }}>{f.project} -- {f.date}</div>
              </div>
              <div className="text-base font-bold tracking-tight" style={{ color: f.type === 'earning' ? 'hsl(140, 50%, 45%)' : 'hsl(0, 63%, 50%)' }}>
                {f.type === 'earning' ? '+' : '-'}{formatCurrency(f.amount)}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Entry Form */}
      <SlideOverPanel show={showForm} onClose={() => setShowForm(false)} title="Add Entry">
        <div className="space-y-4">
          <div>
            <FormLabel>Type</FormLabel>
            <div className="flex gap-2">
              <button onClick={() => setForm(prev => ({ ...prev, type: 'earning', category: 'Project Payment' }))} className="flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all" style={{ background: form.type === 'earning' ? THEME.accent : THEME.secondary, color: form.type === 'earning' ? THEME.accentFg : THEME.mutedFg, border: `2px solid ${form.type === 'earning' ? THEME.accent : THEME.border}` }}>
                Earning
              </button>
              <button onClick={() => setForm(prev => ({ ...prev, type: 'spending', category: 'Software Subscription' }))} className="flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all" style={{ background: form.type === 'spending' ? THEME.accent : THEME.secondary, color: form.type === 'spending' ? THEME.accentFg : THEME.mutedFg, border: `2px solid ${form.type === 'spending' ? THEME.accent : THEME.border}` }}>
                Spending
              </button>
            </div>
          </div>
          <div>
            <FormLabel>Amount ($) *</FormLabel>
            <FormInput type="number" value={form.amount} onChange={v => setForm(prev => ({ ...prev, amount: v }))} placeholder="1000" />
          </div>
          <div>
            <FormLabel>Category *</FormLabel>
            <FormSelect value={form.category} onChange={v => setForm(prev => ({ ...prev, category: v }))} options={form.type === 'earning' ? earningCategories : spendingCategories} />
          </div>
          <div>
            <FormLabel>Project</FormLabel>
            <FormSelect value={form.project} onChange={v => setForm(prev => ({ ...prev, project: v }))} options={[{ value: '', label: 'General' }, ...projects.map(p => ({ value: p.title, label: `${p.clientName} - ${p.title}` }))]} />
          </div>
          <div>
            <FormLabel>Date</FormLabel>
            <FormInput type="date" value={form.date} onChange={v => setForm(prev => ({ ...prev, date: v }))} />
          </div>
          <PrimaryButton onClick={handleAdd} disabled={!form.amount || !form.category} fullWidth>
            <FiPlus size={16} />
            Add Entry
          </PrimaryButton>
        </div>
      </SlideOverPanel>
    </div>
  )
}

// --- SCREEN: INSIGHTS ---
function InsightsScreen({
  projects, learning, finances, activeAgentId,
}: {
  projects: Project[]
  learning: LearningEntry[]
  finances: FinanceEntry[]
  activeAgentId: string | null
}) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [insightResult, setInsightResult] = useState<SyncResult | null>(null)

  const generateInsights = async () => {
    setLoading(true)
    setError(null)
    setInsightResult(null)

    const contextMessage = `Analyze my creative freelance data and provide insights:

PROJECTS (${projects.length} total):
${projects.map(p => `- ${p.title} for ${p.clientName}: Status=${p.status}, Deadline=${p.deadline}, Budget=$${p.budget}, Deliverables: ${p.deliverables}`).join('\n')}

LEARNING (${learning.length} courses):
${learning.map(l => `- ${l.courseName} (${l.topic}): ${l.completion}% complete, Notes: ${l.notes}`).join('\n')}

FINANCES:
Earnings: ${finances.filter(f => f.type === 'earning').map(f => `$${f.amount} from ${f.category} (${f.project})`).join(', ')}
Spending: ${finances.filter(f => f.type === 'spending').map(f => `$${f.amount} on ${f.category} (${f.project})`).join(', ')}

Please provide: productivity trends, financial health analysis, learning velocity, project pipeline assessment, and actionable recommendations.`

    try {
      const result = await callAIAgent(contextMessage, INSIGHTS_AGENT_ID)
      const parsed = handleAgentResponse(result)
      if (parsed) {
        setInsightResult(parsed)
      } else {
        setError('Failed to parse insights response. Please try again.')
      }
    } catch (err) {
      setError('Failed to generate insights. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const totalEarnings = finances.filter(f => f.type === 'earning').reduce((s, f) => s + f.amount, 0)
  const totalSpending = finances.filter(f => f.type === 'spending').reduce((s, f) => s + f.amount, 0)
  const avgLearning = learning.length > 0 ? Math.round(learning.reduce((s, l) => s + l.completion, 0) / learning.length) : 0
  const activeProjects = projects.filter(p => p.status === 'Active').length

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight font-serif" style={{ color: THEME.fg }}>Insights</h1>
          <p className="text-sm mt-1" style={{ color: THEME.mutedFg }}>AI-powered analysis of your creative workflow</p>
        </div>
        <PrimaryButton onClick={generateInsights} loading={loading} disabled={loading}>
          <FiZap size={16} />
          Generate Insights
        </PrimaryButton>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl p-4 text-center" style={{ background: THEME.card, border: `2px solid ${THEME.border}` }}>
          <FiTarget size={20} className="mx-auto mb-2" style={{ color: THEME.accent }} />
          <div className="text-lg font-bold tracking-tight" style={{ color: THEME.fg }}>{activeProjects}</div>
          <div className="text-xs" style={{ color: THEME.mutedFg }}>Active Projects</div>
        </div>
        <div className="rounded-2xl p-4 text-center" style={{ background: THEME.card, border: `2px solid ${THEME.border}` }}>
          <FiAward size={20} className="mx-auto mb-2" style={{ color: THEME.accent }} />
          <div className="text-lg font-bold tracking-tight" style={{ color: THEME.fg }}>{avgLearning}%</div>
          <div className="text-xs" style={{ color: THEME.mutedFg }}>Avg Learning</div>
        </div>
        <div className="rounded-2xl p-4 text-center" style={{ background: THEME.card, border: `2px solid ${THEME.border}` }}>
          <FiArrowUpRight size={20} className="mx-auto mb-2" style={{ color: 'hsl(140, 50%, 45%)' }} />
          <div className="text-lg font-bold tracking-tight" style={{ color: THEME.fg }}>{formatCurrency(totalEarnings)}</div>
          <div className="text-xs" style={{ color: THEME.mutedFg }}>Earnings</div>
        </div>
        <div className="rounded-2xl p-4 text-center" style={{ background: THEME.card, border: `2px solid ${THEME.border}` }}>
          <FiLayers size={20} className="mx-auto mb-2" style={{ color: THEME.accent }} />
          <div className="text-lg font-bold tracking-tight" style={{ color: THEME.fg }}>{formatCurrency(totalEarnings - totalSpending)}</div>
          <div className="text-xs" style={{ color: THEME.mutedFg }}>Net Income</div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-2xl p-4 flex items-center gap-3" style={{ background: THEME.secondary, border: `2px solid hsl(0, 63%, 31%)` }}>
          <FiAlertCircle size={18} style={{ color: 'hsl(0, 63%, 50%)' }} />
          <div className="flex-1">
            <p className="text-sm font-semibold" style={{ color: THEME.fg }}>{error}</p>
          </div>
          <button onClick={generateInsights} className="text-xs font-semibold px-3 py-1.5 rounded-xl" style={{ background: THEME.accent, color: THEME.accentFg }}>Retry</button>
        </div>
      )}

      {/* Loading Skeletons */}
      {loading && (
        <div className="space-y-4">
          <div className="flex items-center gap-3 mb-2">
            <FiLoader className="animate-spin" size={18} style={{ color: THEME.accent }} />
            <span className="text-sm font-semibold" style={{ color: THEME.accent }}>Analyzing your data...</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        </div>
      )}

      {/* Insight Results */}
      {insightResult && !loading && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <FiCheckCircle size={18} style={{ color: 'hsl(140, 50%, 45%)' }} />
            <StatusBadge status={insightResult.status} />
          </div>

          {/* Main Message */}
          <div className="rounded-2xl p-5" style={{ background: THEME.card, border: `2px solid ${THEME.border}` }}>
            <h3 className="text-base font-bold tracking-tight mb-3 font-serif flex items-center gap-2" style={{ color: THEME.fg }}>
              <FiBarChart2 size={18} style={{ color: THEME.accent }} />
              Summary
            </h3>
            <div style={{ color: THEME.mutedFg }}>
              {renderMarkdown(insightResult.message)}
            </div>
          </div>

          {/* Actions Taken */}
          {Array.isArray(insightResult.actionsTaken) && insightResult.actionsTaken.length > 0 && (
            <div className="rounded-2xl p-5" style={{ background: THEME.card, border: `2px solid ${THEME.border}` }}>
              <h3 className="text-base font-bold tracking-tight mb-3 font-serif flex items-center gap-2" style={{ color: THEME.fg }}>
                <FiActivity size={18} style={{ color: THEME.accent }} />
                Analysis Performed
              </h3>
              <div className="space-y-2">
                {insightResult.actionsTaken.map((action, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 rounded-xl" style={{ background: THEME.secondary }}>
                    <FiChevronRight size={14} className="mt-0.5 flex-shrink-0" style={{ color: THEME.accent }} />
                    <span className="text-sm" style={{ color: THEME.fg }}>{action}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Details */}
          {insightResult.details && (
            <div className="rounded-2xl p-5" style={{ background: THEME.card, border: `2px solid ${THEME.border}` }}>
              <h3 className="text-base font-bold tracking-tight mb-3 font-serif flex items-center gap-2" style={{ color: THEME.fg }}>
                <FiTrendingUp size={18} style={{ color: THEME.accent }} />
                Detailed Analysis
              </h3>
              <div style={{ color: THEME.mutedFg }}>
                {renderMarkdown(insightResult.details)}
              </div>
            </div>
          )}

          {/* Recommendations */}
          {Array.isArray(insightResult.recommendations) && insightResult.recommendations.length > 0 && (
            <div className="rounded-2xl p-5" style={{ background: THEME.card, border: `2px solid ${THEME.accent}` }}>
              <h3 className="text-base font-bold tracking-tight mb-3 font-serif flex items-center gap-2" style={{ color: THEME.fg }}>
                <FiStar size={18} style={{ color: THEME.accent }} />
                Recommendations
              </h3>
              <div className="space-y-2">
                {insightResult.recommendations.map((rec, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 rounded-xl" style={{ background: THEME.secondary }}>
                    <span className="text-xs font-bold mt-0.5 flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center" style={{ background: THEME.accent, color: THEME.accentFg }}>{i + 1}</span>
                    <span className="text-sm" style={{ color: THEME.fg }}>{rec}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* No data prompt */}
      {!insightResult && !loading && !error && (
        <EmptyState icon={<FiTrendingUp size={24} style={{ color: THEME.mutedFg }} />} title="Ready to analyze" description="Click 'Generate Insights' to get AI-powered analysis of your projects, learning progress, and financial data." />
      )}
    </div>
  )
}

// --- MAIN PAGE ---
export default function Page() {
  const [screen, setScreen] = useState<Screen>('dashboard')
  const [sampleData, setSampleData] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const [projects, setProjects] = useState<Project[]>([])
  const [learning, setLearning] = useState<LearningEntry[]>([])
  const [finances, setFinances] = useState<FinanceEntry[]>([])

  const [syncing, setSyncing] = useState(false)
  const [syncResult, setSyncResult] = useState<SyncResult | null>(null)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [syncError, setSyncError] = useState<string | null>(null)

  // Sample data toggle
  useEffect(() => {
    if (sampleData) {
      setProjects(SAMPLE_PROJECTS)
      setLearning(SAMPLE_LEARNING)
      setFinances(SAMPLE_FINANCES)
    } else {
      setProjects([])
      setLearning([])
      setFinances([])
    }
    setSyncResult(null)
    setSyncError(null)
  }, [sampleData])

  const handleSync = useCallback(async () => {
    setSyncing(true)
    setSyncResult(null)
    setSyncError(null)
    setActiveAgentId(WORKSPACE_COORDINATOR_ID)

    const message = `Sync the following CreatorFlow data to Notion and Google Calendar:

PROJECTS (${projects.length}):
${projects.map(p => `- "${p.title}" for ${p.clientName}: Status=${p.status}, Deadline=${p.deadline}, Budget=$${p.budget}, Deliverables: ${p.deliverables}, Description: ${p.description}`).join('\n')}

LEARNING LOG (${learning.length} entries):
${learning.map(l => `- ${l.courseName} (${l.topic}): ${l.completion}% complete, Notes: ${l.notes}, Date: ${l.dateLogged}`).join('\n')}

FINANCES (${finances.length} entries):
${finances.map(f => `- ${f.type === 'earning' ? 'EARNED' : 'SPENT'} $${f.amount} | Category: ${f.category} | Project: ${f.project} | Date: ${f.date}`).join('\n')}

Please create/update Notion pages for all items and set Google Calendar events for project deadlines.`

    try {
      const result = await callAIAgent(message, WORKSPACE_COORDINATOR_ID)
      const parsed = handleAgentResponse(result)
      if (parsed) {
        setSyncResult(parsed)
      } else {
        setSyncError('Sync completed but response could not be parsed.')
      }
    } catch (err) {
      setSyncError('Sync failed. Please check your connection and try again.')
    } finally {
      setSyncing(false)
      setActiveAgentId(null)
    }
  }, [projects, learning, finances])

  const clearSyncResult = () => {
    setSyncResult(null)
    setSyncError(null)
  }

  const navItems: { id: Screen; icon: React.ReactNode; label: string }[] = [
    { id: 'dashboard', icon: <FiHome size={18} />, label: 'Dashboard' },
    { id: 'projects', icon: <FiBriefcase size={18} />, label: 'Projects' },
    { id: 'learning', icon: <FiBookOpen size={18} />, label: 'Learning' },
    { id: 'finances', icon: <FiDollarSign size={18} />, label: 'Finances' },
    { id: 'insights', icon: <FiTrendingUp size={18} />, label: 'Insights' },
  ]

  return (
    <div className="flex h-screen overflow-hidden font-sans" style={{ background: THEME.bg, color: THEME.fg }}>
      {/* Mobile overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden" style={{ background: 'rgba(0,0,0,0.5)' }} onClick={() => setMobileMenuOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 flex flex-col transition-transform duration-300 lg:relative lg:translate-x-0 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`} style={{ background: THEME.sidebarBg, borderRight: `2px solid ${THEME.sidebarBorder}` }}>
        {/* Logo */}
        <div className="p-6 flex items-center gap-3" style={{ borderBottom: `1px solid ${THEME.sidebarBorder}` }}>
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: THEME.accent }}>
            <FiZap size={18} style={{ color: THEME.accentFg }} />
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight font-serif" style={{ color: THEME.sidebarFg }}>CreatorFlow</h1>
            <p className="text-xs" style={{ color: THEME.mutedFg }}>Productivity Hub</p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 px-3 space-y-1">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => { setScreen(item.id); setMobileMenuOpen(false) }}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold tracking-tight transition-all duration-200"
              style={{
                background: screen === item.id ? THEME.sidebarAccent : 'transparent',
                color: screen === item.id ? THEME.sidebarPrimary : THEME.mutedFg,
              }}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>

        {/* Sample Data Toggle */}
        <div className="px-4 py-4" style={{ borderTop: `1px solid ${THEME.sidebarBorder}` }}>
          <div className="flex items-center justify-between p-3 rounded-xl" style={{ background: THEME.secondary }}>
            <span className="text-xs font-semibold tracking-tight" style={{ color: THEME.mutedFg }}>Sample Data</span>
            <button
              onClick={() => setSampleData(prev => !prev)}
              className="relative w-10 h-5 rounded-full transition-colors duration-200"
              style={{ background: sampleData ? THEME.accent : THEME.muted }}
            >
              <div
                className="absolute top-0.5 w-4 h-4 rounded-full transition-transform duration-200"
                style={{ background: THEME.fg, left: sampleData ? '22px' : '2px' }}
              />
            </button>
          </div>
        </div>

        {/* Settings */}
        <div className="px-3 pb-4">
          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold tracking-tight transition-all duration-200" style={{ color: THEME.mutedFg }}>
            <FiSettings size={18} />
            Settings
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* Header */}
        <header className="flex items-center justify-between px-6 py-4 flex-shrink-0" style={{ background: THEME.card, borderBottom: `2px solid ${THEME.border}` }}>
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileMenuOpen(true)} className="lg:hidden p-2 rounded-xl" style={{ color: THEME.fg }}>
              <FiMenu size={20} />
            </button>
            <h2 className="text-base font-bold tracking-tight font-serif capitalize" style={{ color: THEME.fg }}>{screen}</h2>
          </div>
          <div className="flex items-center gap-3">
            {syncing && (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold" style={{ background: THEME.secondary, color: THEME.accent }}>
                <FiLoader className="animate-spin" size={14} />
                Syncing...
              </div>
            )}
            {syncResult && !syncing && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold" style={{ background: THEME.secondary, color: 'hsl(140, 50%, 45%)' }}>
                <FiCheckCircle size={14} />
                Synced
              </div>
            )}
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Sync Error */}
          {syncError && (
            <div className="rounded-2xl p-4 mb-6 flex items-center gap-3" style={{ background: THEME.secondary, border: `2px solid hsl(0, 63%, 31%)` }}>
              <FiAlertCircle size={18} style={{ color: 'hsl(0, 63%, 50%)' }} />
              <div className="flex-1">
                <p className="text-sm font-semibold" style={{ color: THEME.fg }}>{syncError}</p>
              </div>
              <button onClick={() => { setSyncError(null); handleSync() }} className="text-xs font-semibold px-3 py-1.5 rounded-xl" style={{ background: THEME.accent, color: THEME.accentFg }}>Retry</button>
              <button onClick={() => setSyncError(null)} className="p-1" style={{ color: THEME.mutedFg }}><FiX size={14} /></button>
            </div>
          )}

          {screen === 'dashboard' && (
            <DashboardScreen
              projects={projects}
              learning={learning}
              finances={finances}
              sampleData={sampleData}
              syncing={syncing}
              syncResult={syncResult}
              onSync={handleSync}
              onClearSync={clearSyncResult}
              activeAgentId={activeAgentId}
            />
          )}

          {screen === 'projects' && (
            <ProjectsScreen
              projects={projects}
              setProjects={setProjects}
              syncing={syncing}
              syncResult={syncResult}
              onSync={handleSync}
              onClearSync={clearSyncResult}
            />
          )}

          {screen === 'learning' && (
            <LearningScreen
              learning={learning}
              setLearning={setLearning}
              syncing={syncing}
              syncResult={syncResult}
              onSync={handleSync}
              onClearSync={clearSyncResult}
            />
          )}

          {screen === 'finances' && (
            <FinancesScreen
              finances={finances}
              setFinances={setFinances}
              projects={projects}
              syncing={syncing}
              syncResult={syncResult}
              onSync={handleSync}
              onClearSync={clearSyncResult}
            />
          )}

          {screen === 'insights' && (
            <InsightsScreen
              projects={projects}
              learning={learning}
              finances={finances}
              activeAgentId={activeAgentId}
            />
          )}
        </div>
      </main>
    </div>
  )
}
