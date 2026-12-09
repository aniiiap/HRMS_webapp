import dayjs from 'dayjs'
import {
  ArrowRight,
  Cake,
  CalendarClock,
  Briefcase,
  LogIn,
  LogOut,
  Radio,
  Smartphone,
  UserMinus,
  UserPlus,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import FaceClockModal from '../components/attendance/FaceClockModal'
import { loadFaceModels } from '../utils/faceApi'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { api, messageFromError } from '../api/client'
import EmptyState from '../components/ui/EmptyState'
import PageSkeleton from '../components/ui/PageSkeleton'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import WorkAnniversaryModal from '../components/leaves/WorkAnniversaryModal'
import BirthdayModal from '../components/leaves/BirthdayModal'

import { captureLocation } from '../utils/geolocation'

const PIE_COLORS = ['#0d9488', '#14b8a6', '#2dd4bf', '#5eead4', '#f59e0b', '#78716c', '#a8a29e']

/** Tier 2 analytics & live activity cards — bounded height with internal scroll. */
const TIER2_CARD = 'flex flex-col min-h-[300px] max-h-[420px] lg:h-[380px] lg:max-h-[380px]'

/** Tier 3 people & celebrations row — compact uniform height. */
const DASHBOARD_BOTTOM_CARD = 'flex h-full min-h-[240px] max-h-[340px] flex-col'

function StatMini({ icon: Icon, label, value, iconBg = 'bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400' }) {
  return (
    <div className="group card relative flex h-full min-h-[92px] items-center justify-between gap-3 overflow-hidden px-5 py-4 shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card dark:hover:shadow-brand-900/20">
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium leading-snug text-slate-500 dark:text-slate-400">{label}</p>
        <p className="mt-1 text-2xl font-bold tabular-nums tracking-tight text-slate-900 dark:text-white">{value}</p>
      </div>
      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-black/5 dark:border-white/5 transition-transform duration-200 group-hover:scale-105 ${iconBg}`}>
        <Icon size={20} strokeWidth={2} />
      </div>
    </div>
  )
}

function statusBadge(active) {
  return active ? (
    <span className="inline-flex rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-800 dark:bg-brand-950/80 dark:text-brand-300">
      Active
    </span>
  ) : (
    <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-400">
      Inactive
    </span>
  )
}

function profilePill(name, imageUrl) {
  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={name}
        className="h-10 w-10 shrink-0 rounded-full border border-slate-200 object-cover dark:border-slate-700"
      />
    )
  }
  const initials = (name || '?')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-100 to-brand-200 text-xs font-bold text-brand-800 dark:from-brand-900/60 dark:to-brand-800/40 dark:text-brand-200">
      {initials}
    </div>
  )
}

function leaveStatusBadge(status) {
  const s = String(status || '').toLowerCase()
  const map = {
    pending: 'bg-amber-50 text-amber-900 dark:bg-amber-950/50 dark:text-amber-200',
    approved: 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200',
    rejected: 'bg-rose-50 text-rose-900 dark:bg-rose-950/50 dark:text-rose-200',
  }
  return (
    <span
      className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize ${map[s] || 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'}`}
    >
      {status}
    </span>
  )
}

function SectionTitle({ children, action }) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
      <h3 className="text-[15px] font-semibold tracking-tight text-slate-900 dark:text-white">{children}</h3>
      {action}
    </div>
  )
}

const PULSE_EVENT_META = {
  check_in: {
    icon: LogIn,
    dot: 'bg-emerald-500 ring-emerald-100 dark:ring-emerald-900/50',
    chip: 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200',
  },
  check_out: {
    icon: LogOut,
    dot: 'bg-slate-500 ring-slate-100 dark:ring-slate-700',
    chip: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  },
  leave: {
    icon: CalendarClock,
    dot: 'bg-amber-500 ring-amber-100 dark:ring-amber-900/50',
    chip: 'bg-amber-50 text-amber-900 dark:bg-amber-950/50 dark:text-amber-200',
  },
}

function formatPulseTime(iso) {
  if (!iso) return '—'
  return dayjs(iso).format('h:mm A')
}

function TeamPulsePanel({ pulse }) {
  const events = pulse?.events || []

  if (events.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 px-4 py-10 text-center dark:border-slate-700">
        <Radio size={28} className="text-brand-500 dark:text-brand-400" strokeWidth={1.5} />
        <p className="mt-3 text-sm font-medium text-slate-700 dark:text-slate-200">Quiet day so far</p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          When employees check in, check out, or submit leave today, those events will show up here.
        </p>
      </div>
    )
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <ul className="relative min-h-0 flex-1 space-y-0 overflow-y-auto pr-1">
        <div className="absolute bottom-2 left-[15px] top-2 w-px bg-gradient-to-b from-brand-300 via-brand-200 to-transparent dark:from-brand-700 dark:via-brand-900" />
        {events.map((event, index) => {
          const meta = PULSE_EVENT_META[event.type] || PULSE_EVENT_META.check_in
          const Icon = meta.icon
          return (
            <li key={event.id} className="relative flex gap-3 pb-4 last:pb-0">
              <div className="relative z-10 flex shrink-0 flex-col items-center">
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-full ring-4 ${meta.dot} ${
                    index === 0 ? 'animate-pulse' : ''
                  }`}
                >
                  <Icon size={14} className="text-white" strokeWidth={2.5} />
                </span>
              </div>
              <div className="min-w-0 flex-1 rounded-xl border border-slate-100 bg-white/80 px-3 py-2.5 shadow-sm dark:border-slate-700/80 dark:bg-slate-900/60">
                <div className="flex items-start justify-between gap-2">
                  <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{event.name}</p>
                  <time className="shrink-0 text-[11px] font-medium tabular-nums text-slate-400 dark:text-slate-500">
                    {formatPulseTime(event.at)}
                  </time>
                </div>
                <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                  {event.department || 'Team member'}
                </p>
                <p className={`mt-1 inline-flex rounded-md px-1.5 py-0.5 text-[11px] font-medium ${meta.chip}`}>
                  {event.detail}
                </p>
              </div>
            </li>
          )
        })}
      </ul>
      {pulse?.has_more && (
        <p className="mt-2 text-center text-[11px] text-slate-500 dark:text-slate-400">
          +{(pulse.total_events ?? 0) - events.length} more events today
        </p>
      )}
    </div>
  )
}

/** Donut + legend below — avoids clipped side labels on narrow cards */
function DepartmentDonut({ deptData, isDark }) {
  if (!deptData.length) {
    return <p className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">No department data yet.</p>
  }
  const tip = isDark
    ? {
        borderRadius: 12,
        border: '1px solid #334155',
        background: '#0f172a',
        color: '#e2e8f0',
        boxShadow: '0 10px 40px rgba(0,0,0,0.4)',
      }
    : {
        borderRadius: 12,
        border: '1px solid rgb(226 232 240)',
        boxShadow: '0 10px 40px rgba(0,0,0,0.12)',
      }
  return (
    <div className="flex w-full flex-col gap-2">
      <div className="relative mx-auto aspect-square w-full max-w-[160px] sm:max-w-[176px]">
        <ResponsiveContainer width="100%" height="100%" minWidth={160} minHeight={160}>
          <PieChart margin={{ top: 4, right: 4, bottom: 4, left: 4 }}>
            <Pie
              data={deptData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius="52%"
              outerRadius="78%"
              paddingAngle={2}
            >
              {deptData.map((entry, index) => (
                <Cell key={entry.name} fill={entry.fill || PIE_COLORS[index % PIE_COLORS.length]} stroke="transparent" />
              ))}
            </Pie>
            <Tooltip contentStyle={tip} formatter={(value, name) => [`${value}`, name]} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="flex flex-wrap justify-center gap-x-3 gap-y-1.5 border-t border-slate-100 pt-2 text-left dark:border-slate-700/80">
        {deptData.map((d, index) => (
          <li key={d.name} className="flex max-w-[100%] items-center gap-2 text-[11px] text-slate-600 dark:text-slate-400 sm:text-xs">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-sm"
              style={{ backgroundColor: d.fill || PIE_COLORS[index % PIE_COLORS.length] }}
            />
            <span className="truncate font-medium text-slate-800 dark:text-slate-200">{d.name}</span>
            <span className="tabular-nums text-slate-500 dark:text-slate-500">({d.value})</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass-panel overflow-hidden rounded-xl border border-white/60 bg-white/80 px-3.5 py-2.5 text-sm shadow-xl backdrop-blur-md dark:border-stone-700/50 dark:bg-stone-900/80 dark:shadow-black/50">
        {label && <p className="mb-1.5 font-semibold text-slate-900 dark:text-white">{label}</p>}
        <div className="space-y-1">
          {payload.map((entry, index) => (
            <div key={`item-${index}`} className="flex items-center gap-2 text-xs">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-[3px]"
                style={{ backgroundColor: entry.color || entry.payload?.fill || '#14b8a6' }}
              />
              <span className="font-medium text-slate-700 dark:text-slate-300">
                {entry.name}: <span className="tabular-nums font-bold text-slate-900 dark:text-white">{entry.value}</span>
              </span>
            </div>
          ))}
        </div>
      </div>
    )
  }
  return null
}

function AttendanceTrendTooltip({ active, payload }) {
  if (active && payload && payload.length) {
    const d = payload[0]?.payload
    if (!d) return null
    const colorMap = {
      present: '#10b981',
      late: '#f59e0b',
      leave: '#3b82f6',
      weekend: '#94a3b8',
      absent: '#f43f5e',
    }
    const color = colorMap[d.status] || '#94a3b8'
    return (
      <div className="glass-panel overflow-hidden rounded-xl border border-white/60 bg-white/95 px-3 py-2 text-xs shadow-xl backdrop-blur-md dark:border-stone-700/50 dark:bg-stone-900/95 dark:shadow-black/50">
        <p className="font-semibold text-slate-900 dark:text-white">{d.fullDate || `Day ${d.day}`}</p>
        <div className="mt-1 flex items-center gap-1.5 font-medium" style={{ color }}>
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
          <span>{d.statusLabel}</span>
        </div>
        {(d.check_in || d.check_out) && (
          <div className="mt-1.5 border-t border-slate-100 pt-1 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
            <span>In: {d.check_in ? dayjs(d.check_in).format('hh:mm A') : '—'}</span>
            <span className="mx-1.5">|</span>
            <span>Out: {d.check_out ? dayjs(d.check_out).format('hh:mm A') : '—'}</span>
          </div>
        )}
      </div>
    )
  }
  return null
}

export default function DashboardPage() {
  const { user, isPrivileged } = useAuth()
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const [data, setData] = useState(null)
  const [todayAttendance, setTodayAttendance] = useState(null)
  const [punchLoading, setPunchLoading] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const axisColor = isDark ? '#64748b' : '#94a3b8'

  useEffect(() => {
    async function load() {
      setLoading(true)
      try {
        const endpoint = isPrivileged ? '/api/reports/dashboard/' : '/api/reports/me/'
        if (isPrivileged) {
          const params = {}
          if (user?.organization_id) params.organization = user.organization_id
          const res = await api.get(endpoint, { params })
          setData(res.data)
        } else {
          const today = dayjs().format('YYYY-MM-DD')
          const attParams = { ordering: '-date', page_size: 5 }
          if (user?.employee_id) attParams.employee = user.employee_id
          const [dashboardRes, attRes] = await Promise.all([
            api.get(endpoint),
            api.get('/api/attendance/', { params: attParams }),
          ])
          setData(dashboardRes.data)
          const rawRows = Array.isArray(attRes.data) ? attRes.data : attRes.data?.results || []
          const rows = user?.employee_id ? rawRows.filter((r) => r.employee === user.employee_id) : rawRows
          const openAtt = rows.find((r) => r.check_in && !r.check_out && dayjs().diff(dayjs(r.check_in), 'hour') < 16)
          const todayRow = rows.find((r) => r.date === today)
          setTodayAttendance(openAtt || todayRow || null)
        }
      } catch (err) {
        setError(messageFromError(err))
      } finally {
        setLoading(false)
      }
    }
    void load()
    const timer = setInterval(() => {
      void load()
    }, 60000)
    return () => clearInterval(timer)
  }, [isPrivileged, user?.organization_id, user?.employee_id])

  const firstName = user?.first_name || 'there'
  const teamPulse = data?.team_pulse
  const deptData = (data?.department_breakdown || []).map((d, i) => ({
    ...d,
    fill: PIE_COLORS[i % PIE_COLORS.length],
  }))
  const recentLeaves = data?.recent_leave_activity || []
  const upcomingBirthdays = data?.upcoming_birthdays || []
  const workAnniversaries = data?.work_anniversaries || []
  const weeklyTrend = data?.attendance_weekly_trend || []
  const leaveBalances = data?.leave_balances || []
  const attTrend = data?.attendance_trend || []
  const notifications = data?.notifications || []


  const [faceStatus, setFaceStatus] = useState(null)
  const [faceModal, setFaceModal] = useState({ open: false, mode: 'verify', punchType: null })
  const locationPromiseRef = useRef(null)

  useEffect(() => {
    if (!isPrivileged) {
      api.get('/api/attendance/face-status/')
        .then((res) => {
          setFaceStatus(res.data)
          if (res.data?.require_face_clock_in) {
            void loadFaceModels().catch(() => {})
          }
        })
        .catch(() => {})
    }
  }, [isPrivileged])

  async function getCurrentFaceStatus() {
    const { data } = await api.get('/api/attendance/face-status/', { params: { _t: Date.now() } })
    setFaceStatus(data)
    return data
  }

  async function submitPunch(type, facePayload = {}) {
    setPunchLoading(type)
    try {
      const locPromise = locationPromiseRef.current || captureLocation()
      locationPromiseRef.current = null
      const location = await locPromise
      const { data: attendanceRow } = await api.post(`/api/attendance/${type}/`, { ...location, ...facePayload })
      toast.success(type === 'check_in' ? 'Clocked in successfully.' : 'Clocked out successfully.')
      setTodayAttendance(attendanceRow)
      void api.get('/api/reports/me/').then((res) => setData(res.data)).catch(() => {})
    } catch (err) {
      toast.error(messageFromError(err))
      if (user?.employee_id) {
        void api.get('/api/attendance/', { params: { ordering: '-date', page_size: 5, employee: user.employee_id } })
          .then((res) => {
            const rawRows = Array.isArray(res.data) ? res.data : res.data?.results || []
            const today = dayjs().format('YYYY-MM-DD')
            const openAtt = rawRows.find((r) => r.check_in && !r.check_out && dayjs().diff(dayjs(r.check_in), 'hour') < 16)
            const todayRow = rawRows.find((r) => r.date === today)
            setTodayAttendance(openAtt || todayRow || null)
          })
          .catch(() => {})
      }
      throw err
    } finally {
      locationPromiseRef.current = null
      setPunchLoading('')
    }
  }

  async function punch(type) {
    if (type === 'check_in' && todayAttendance?.check_in) {
      toast.error('Already checked in today.')
      return
    }
    if (type === 'check_out' && !todayAttendance?.check_in) {
      toast.error('Check in first.')
      return
    }
    if (type === 'check_out' && todayAttendance?.check_out) {
      toast.error('Already checked out today.')
      return
    }

    let currentFaceStatus = faceStatus
    if (currentFaceStatus === null) {
      try {
        currentFaceStatus = await getCurrentFaceStatus()
      } catch {
        // Keep null; server still enforces rule if enabled.
      }
    } else {
      void getCurrentFaceStatus().catch(() => {})
    }

    if (currentFaceStatus?.require_face_clock_in) {
      locationPromiseRef.current = captureLocation()
      locationPromiseRef.current.catch(() => {})
      setFaceModal({
        open: true,
        mode: currentFaceStatus.face_enrolled ? 'verify' : 'enroll',
        punchType: type,
      })
      return
    }
    try {
      await submitPunch(type)
    } catch {
      // Error already surfaced via toast
    }
  }

  if (!isPrivileged) {
    const trendChart = attTrend.map((d) => {
      const isPresent = d.status === 'present'
      const isLate = d.status === 'late' || d.status === 'anomaly' || d.status === 'incomplete'
      const isLeave = d.status === 'leave' || d.status === 'holiday'
      const isWeekend = d.status === 'weekend'
      const isAbsent = !isPresent && !isLate && !isLeave && !isWeekend

      let statusLabel = 'Absent'
      if (isPresent) statusLabel = 'Present'
      else if (isLate) statusLabel = d.status_key === 'in_progress' ? 'In Progress' : 'Late / Anomaly'
      else if (isLeave) statusLabel = d.status === 'holiday' ? 'Holiday' : 'Approved Leave'
      else if (isWeekend) statusLabel = 'Weekly Off'

      return {
        date: d.date,
        day: dayjs(d.date).format('D'),
        fullDate: dayjs(d.date).format('ddd, DD MMM YYYY'),
        status: isPresent ? 'present' : isLate ? 'late' : isLeave ? 'leave' : isWeekend ? 'weekend' : 'absent',
        statusLabel,
        present: isPresent ? 1 : 0,
        late: isLate ? 1 : 0,
        leave: isLeave ? 1 : 0,
        weekend: isWeekend ? 1 : 0,
        absent: isAbsent ? 1 : 0,
        check_in: d.check_in,
        check_out: d.check_out,
      }
    })

    return (
      <div className="space-y-5">
        <div className="rounded-2xl bg-gradient-to-r from-brand-700 via-brand-600 to-brand-800 p-4 text-white shadow-glow md:p-5 motion-safe:animate-fade-up">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold tracking-tight md:text-2xl">Hi {firstName},</h2>
              <p className="mt-1 text-xs text-brand-100 md:text-sm">Your workspace — attendance and leave</p>
            </div>
            <div className="rounded-xl bg-white/15 p-2">
              <Smartphone size={18} />
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-white/10 p-2">
            <button
              type="button"
              onClick={() => void punch('check_in')}
              disabled={punchLoading === 'check_in'}
              className="inline-flex items-center justify-center gap-1 rounded-xl bg-white px-3 py-2.5 text-sm font-semibold text-brand-700 shadow-sm transition hover:bg-brand-50 disabled:opacity-60"
            >
              <LogIn size={16} />
              Clock in
            </button>
            <button
              type="button"
              onClick={() => void punch('check_out')}
              disabled={punchLoading === 'check_out'}
              className="inline-flex items-center justify-center gap-1 rounded-xl bg-slate-900/40 px-3 py-2.5 text-sm font-semibold text-white ring-1 ring-white/30 transition hover:bg-slate-900/55 disabled:opacity-60"
            >
              <LogOut size={16} />
              Clock out
            </button>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/10 px-3 py-2 text-xs">
            <span>
              Today: In {todayAttendance?.check_in ? dayjs(todayAttendance.check_in).format('HH:mm') : '-'} | Out {todayAttendance?.check_out ? dayjs(todayAttendance.check_out).format('HH:mm') : '-'}
            </span>
            {faceStatus?.require_face_clock_in && (
              faceStatus.face_enrolled ? (
                <span className="rounded-lg bg-emerald-500/20 px-2.5 py-1 text-[11px] font-semibold text-emerald-100 ring-1 ring-emerald-300/30">
                  Face Enrolled
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => setFaceModal({ open: true, mode: 'enroll', punchType: null })}
                  className="rounded-lg bg-white/15 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-white/25"
                >
                  Enroll Face
                </button>
              )
            )}
          </div>
          <FaceClockModal
            open={faceModal.open}
            mode={faceModal.mode}
            punchType={faceModal.punchType}
            enrolledDescriptor={faceStatus?.face_descriptor}
            onClose={() => setFaceModal({ open: false, mode: 'verify', punchType: null })}
            onEnrolled={(resData) => setFaceStatus((prev) => ({ ...(prev || {}), ...resData }))}
            onVerified={(facePayload) => submitPunch(faceModal.punchType, facePayload)}
          />
        </div>
        {error && <div className="rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300">{error}</div>}
        {loading && <PageSkeleton rows={5} />}

        {!loading && (
          <>
            <div className={`grid grid-cols-1 gap-4 ${user?.role === 'manager' ? 'sm:grid-cols-4' : 'sm:grid-cols-2'}`}>
              <div className="card p-5">
                <p className="text-sm text-slate-500 dark:text-slate-400">Attendance days (month)</p>
                <p className="mt-2 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">{data?.attendance_days_this_month ?? '—'}</p>
              </div>
              <div className="card p-5">
                <p className="text-sm text-slate-500 dark:text-slate-400">Pending my leaves</p>
                <p className="mt-2 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">{data?.pending_my_leaves ?? '—'}</p>
              </div>
              {user?.role === 'manager' && (
                <>
                  <div className="card p-5 relative overflow-hidden bg-brand-50/50 dark:bg-brand-900/10">
                    <p className="text-sm text-brand-700 dark:text-brand-300">Pending team leaves</p>
                    <p className="mt-2 text-2xl font-bold tabular-nums text-brand-800 dark:text-brand-100">{data?.pending_team_leaves ?? 0}</p>
                    <Link to="/leaves?tab=approvals" className="absolute inset-0 z-10" aria-label="Review team leaves" />
                  </div>
                  <div className="card p-5 relative overflow-hidden bg-fuchsia-50/50 dark:bg-fuchsia-900/10">
                    <p className="text-sm text-fuchsia-700 dark:text-fuchsia-300">Pending team attendance</p>
                    <p className="mt-2 text-2xl font-bold tabular-nums text-fuchsia-800 dark:text-fuchsia-100">{data?.pending_team_attendance ?? 0}</p>
                    <Link to="/attendance?tab=approvals" className="absolute inset-0 z-10" aria-label="Review team attendance" />
                  </div>
                </>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="card p-5">
                <SectionTitle
                  action={
                    <Link to="/leaves" className="text-xs font-semibold text-brand-600 dark:text-brand-400">
                      Apply leave
                    </Link>
                  }
                >
                  Leave balances
                </SectionTitle>
                {leaveBalances.length === 0 ? (
                  <EmptyState title="No leave policy" description="Contact HR to assign a leave policy." />
                ) : (
                  <ul className="space-y-2">
                    {leaveBalances.map((b) => (
                      <li key={b.leave_type} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-800/50">
                        <span className="text-sm font-medium text-slate-800 dark:text-slate-200">{b.label}</span>
                        <span className="text-sm tabular-nums text-slate-600 dark:text-slate-300">
                          {b.remaining} / {b.quota} left
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="card p-5">
                <SectionTitle>Attendance (last 2 weeks)</SectionTitle>
                <div className="h-[200px] w-full">
                  {trendChart.length === 0 ? (
                    <EmptyState title="No trend data" />
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={trendChart} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                        <XAxis dataKey="day" tick={{ fontSize: 10, fill: axisColor }} stroke={axisColor} />
                        <YAxis hide allowDecimals={false} />
                        <Tooltip content={<AttendanceTrendTooltip />} cursor={{ fill: 'rgba(148, 163, 184, 0.08)' }} />
                        <Bar dataKey="present" stackId="a" fill="#10b981" name="Present" />
                        <Bar dataKey="late" stackId="a" fill="#f59e0b" name="Late / Anomaly" />
                        <Bar dataKey="leave" stackId="a" fill="#3b82f6" name="Leave / Holiday" />
                        <Bar dataKey="weekend" stackId="a" fill={isDark ? '#475569' : '#cbd5e1'} name="Weekly off" />
                        <Bar dataKey="absent" stackId="a" fill="#f43f5e" name="Absent" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-center gap-x-3.5 gap-y-1.5 border-t border-slate-100 pt-3 text-[11px] text-slate-600 dark:border-slate-800 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-[#10b981]" /> Present
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-[#f59e0b]" /> Late / Anomaly
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-[#3b82f6]" /> Leave
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-slate-300 dark:bg-slate-600" /> Weekly off
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-[#f43f5e]" /> Absent
                  </span>
                </div>
              </div>
            </div>

            <div className="card p-5">
              <SectionTitle>Notifications</SectionTitle>
              {notifications.length === 0 ? (
                <EmptyState title="All caught up" description="No new notifications." />
              ) : (
                <ul className="max-h-48 space-y-2 overflow-y-auto">
                  {notifications.map((n) => (
                    <li key={n.id} className="rounded-lg border border-slate-100 px-3 py-2 dark:border-slate-700">
                      <p className="text-sm font-medium text-slate-900 dark:text-white">{n.title}</p>
                      <p className="line-clamp-2 text-xs text-slate-500">{n.message}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )}
        <WorkAnniversaryModal 
          anniversaries={data?.work_anniversaries || []} 
          currentUser={user}
        />
        <BirthdayModal 
          birthdays={data?.upcoming_birthdays || []} 
          currentUser={user}
        />
      </div>
    )
  }

  return (
    <div className="space-y-8 md:space-y-10">
      {error && <div className="rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300">{error}</div>}

      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white md:text-2xl">Dashboard</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Attendance, people, leave, and celebrations at a glance.</p>
        </div>
        <div className="hidden text-xs font-medium text-slate-400 sm:block dark:text-slate-500">{dayjs().format('dddd, DD-MM-YYYY')}</div>
      </div>

      {/* Tier 1: Executive Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-[#0a272a] to-slate-900 p-5 sm:p-6 text-white shadow-card ring-1 ring-white/10">
        <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-brand-500/20 blur-2xl" />
        <div className="relative z-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-300">
                Workspace Overview
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Active
              </span>
            </div>
            <h2 className="mt-2 text-xl sm:text-2xl font-bold tracking-tight text-white">
              Hello, {firstName}
            </h2>
            <p className="mt-1 text-sm text-slate-300">
              You have{' '}
              <span className="font-semibold tabular-nums text-white">
                {data?.pending_leaves ?? 0}
              </span>{' '}
              leave {data?.pending_leaves === 1 ? 'request' : 'requests'} waiting for review.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/employees"
              className="rounded-xl bg-white/[0.08] px-3.5 py-2.5 text-xs sm:text-sm font-medium text-slate-200 transition-colors hover:bg-white/[0.15] hover:text-white"
            >
              People
            </Link>
            <Link
              to="/attendance"
              className="rounded-xl bg-white/[0.08] px-3.5 py-2.5 text-xs sm:text-sm font-medium text-slate-200 transition-colors hover:bg-white/[0.15] hover:text-white"
            >
              Attendance
            </Link>
            <Link
              to="/payroll"
              className="rounded-xl bg-white/[0.08] px-3.5 py-2.5 text-xs sm:text-sm font-medium text-slate-200 transition-colors hover:bg-white/[0.15] hover:text-white"
            >
              Payroll
            </Link>
            <Link
              to="/leaves"
              className="inline-flex items-center gap-2 rounded-xl bg-brand-500 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-sm transition-all hover:bg-brand-400 active:scale-[0.99]"
            >
              Review queue
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </div>

      {/* Tier 1B: Full-Width 4 KPI Cards (Zero Label Truncation) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 lg:gap-5">
        <StatMini
          icon={UserPlus}
          label="Total present today"
          value={data?.present_today ?? '—'}
          iconBg="bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400"
        />
        <StatMini
          icon={UserMinus}
          label="Not clocked in"
          value={data?.absent_today ?? '—'}
          iconBg="bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
        />
        <StatMini
          icon={CalendarClock}
          label="On approved leave"
          value={data?.on_leave_today ?? '—'}
          iconBg="bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400"
        />
        <StatMini
          icon={LogIn}
          label="Late arrivals today"
          value={data?.late_arrivals_today ?? '—'}
          iconBg="bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400"
        />
      </div>

      {/* Tier 2: Live Activity + Weekly Attendance Chart + Department Donut */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-stretch">
        <div className={`card relative overflow-hidden p-5 sm:p-6 lg:col-span-5 ${TIER2_CARD}`}>
          <SectionTitle
            action={
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-semibold text-brand-800 dark:bg-brand-950/60 dark:text-brand-200">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-500" />
                </span>
                Live today
              </span>
            }
          >
            Today&apos;s company activity
          </SectionTitle>
          <p className="-mt-2 mb-3 text-xs text-slate-500 dark:text-slate-400">
            {teamPulse?.date_label || 'Today'} — check-ins, check-outs, and leave events.
          </p>
          <div className="flex min-h-0 flex-1 flex-col">
            <TeamPulsePanel pulse={teamPulse} />
          </div>
        </div>

        <div className={`card p-5 sm:p-6 lg:col-span-4 ${TIER2_CARD}`}>
          <SectionTitle>Present this week</SectionTitle>
          <div className="min-h-[180px] w-full flex-1">
            <ResponsiveContainer width="100%" height="100%" minWidth={160} minHeight={160}>
              <BarChart data={weeklyTrend} margin={{ top: 8, right: 8, left: -12, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDark ? 'rgba(148,163,184,0.12)' : 'rgba(148,163,184,0.2)'} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: axisColor }} stroke={axisColor} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 11, fill: axisColor }} stroke={axisColor} allowDecimals={false} width={36} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(148, 163, 184, 0.08)' }} />
                <Bar dataKey="present" name="Present" fill="#0d9488" maxBarSize={32} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className={`card p-5 sm:p-6 lg:col-span-3 ${TIER2_CARD}`}>
          <SectionTitle>People by department</SectionTitle>
          <p className="-mt-2 mb-2 text-xs text-slate-500 dark:text-slate-400">Headcount snapshot</p>
          <div className="flex min-h-0 flex-1 flex-col justify-start overflow-y-auto pr-0.5">
            <DepartmentDonut deptData={deptData} isDark={isDark} />
          </div>
        </div>
      </div>

      {/* Tier 3: People & Celebrations (Balanced 3-Column Row) */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3 md:items-stretch">
        <div className={`card p-5 sm:p-6 ${DASHBOARD_BOTTOM_CARD}`}>
          <div className="mb-3 flex shrink-0 items-center justify-between gap-2">
            <h3 className="text-[15px] font-semibold tracking-tight text-slate-900 dark:text-white">Recent leave activity</h3>
            <Link to="/leaves" className="shrink-0 whitespace-nowrap text-xs font-semibold text-brand-600 hover:text-brand-500 dark:text-brand-400">
              Open leaves
            </Link>
          </div>
          <div className="flex min-h-0 flex-1 flex-col">
            {recentLeaves.length === 0 ? (
              <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-slate-200 px-4 py-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
                No recent leave requests.
              </div>
            ) : (
              <ul className="min-h-0 flex-1 space-y-2.5 overflow-y-auto pr-0.5">
                {recentLeaves.map((row) => (
                  <li
                    key={row.id}
                    className="flex gap-3 rounded-xl border border-slate-100 bg-slate-50/90 p-3 dark:border-slate-700/80 dark:bg-slate-800/40"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm dark:bg-slate-900">
                      <CalendarClock size={18} className="text-brand-600 dark:text-brand-400" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-slate-900 dark:text-white">{row.employee_name}</p>
                      <p className="text-xs capitalize text-slate-500 dark:text-slate-400">
                        {row.leave_type_name || String(row.leave_type || '').replace(/_/g, ' ')} ·{' '}
                        {row.start_date && row.end_date
                          ? `${dayjs(row.start_date).format('DD-MM-YYYY')} – ${dayjs(row.end_date).format('DD-MM-YYYY')}`
                          : '—'}
                      </p>
                      <div className="mt-1.5">{leaveStatusBadge(row.status)}</div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className={`card p-5 sm:p-6 ${DASHBOARD_BOTTOM_CARD}`}>
          <div className="mb-3 flex shrink-0 items-center justify-between gap-2">
            <div>
              <h3 className="text-[15px] font-semibold tracking-tight text-slate-900 dark:text-white">Birthdays</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Upcoming celebrations</p>
            </div>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 border border-amber-200/60 dark:bg-amber-950/50 dark:text-amber-400 dark:border-amber-800/40">
              <Cake size={18} strokeWidth={2} />
            </div>
          </div>
          <div className="flex min-h-0 flex-1 flex-col">
            {upcomingBirthdays.length === 0 ? (
              <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-slate-200 px-4 py-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
                Add date of birth on employee profiles to see birthdays here.
              </div>
            ) : (
              <ul className="min-h-0 flex-1 space-y-2.5 overflow-y-auto pr-0.5">
                {upcomingBirthdays.map((b) => (
                  <li
                    key={b.employee_code}
                    className="flex gap-3 rounded-xl border border-slate-100 bg-slate-50/90 p-3 dark:border-slate-700/80 dark:bg-slate-800/40"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-bold text-brand-700 border border-brand-200/60 dark:bg-brand-950/60 dark:text-brand-300 dark:border-brand-800/50">
                      {b.name
                        .split(' ')
                        .map((w) => w[0])
                        .join('')
                        .slice(0, 2)
                        .toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-900 dark:text-white">{b.name}</p>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">{b.designation || '—'}</p>
                      <p className="mt-1 text-xs font-semibold text-brand-600 dark:text-brand-400">
                        {b.days_until === 0
                          ? 'Today!'
                          : `In ${b.days_until} day${b.days_until === 1 ? '' : 's'} · ${dayjs(b.next_birthday).format('DD-MM-YYYY')}`}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className={`card p-5 sm:p-6 ${DASHBOARD_BOTTOM_CARD}`}>
          <div className="mb-3 flex shrink-0 items-center justify-between gap-2">
            <div>
              <h3 className="text-[15px] font-semibold tracking-tight text-slate-900 dark:text-white">Work anniversaries</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Upcoming milestones</p>
            </div>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 border border-brand-200/60 dark:bg-brand-950/50 dark:text-brand-400 dark:border-brand-800/40">
              <Briefcase size={18} strokeWidth={2} />
            </div>
          </div>
          <div className="flex min-h-0 flex-1 flex-col">
            {workAnniversaries.length === 0 ? (
              <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-slate-200 px-4 py-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
                No work anniversaries coming up.
              </div>
            ) : (
              <ul className="min-h-0 flex-1 space-y-2.5 overflow-y-auto pr-0.5">
                {workAnniversaries.map((w) => (
                  <li
                    key={`${w.employee_code}-${w.next_anniversary}`}
                    className="flex items-start gap-2.5 rounded-xl border border-slate-100 bg-slate-50/90 p-3 dark:border-slate-700/80 dark:bg-slate-800/40"
                  >
                    {profilePill(w.name, w.profile_image)}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{w.name}</p>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">{w.designation || 'Team member'}</p>
                      <p className="mt-1 text-xs font-semibold text-brand-600 dark:text-brand-400">
                        {w.days_until === 0
                          ? `${w.years_completed} year${w.years_completed === 1 ? '' : 's'} milestone today!`
                          : `${w.years_completed} year${w.years_completed === 1 ? '' : 's'} on ${dayjs(w.next_anniversary).format('DD-MM-YYYY')}`}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      <WorkAnniversaryModal 
        anniversaries={data?.work_anniversaries || []} 
        currentUser={user}
      />
      <BirthdayModal 
        birthdays={data?.upcoming_birthdays || []} 
        currentUser={user}
      />
    </div>
  )
}
