import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowUpRight,
  Building2,
  Cake,
  CalendarClock,
  CheckCircle2,
  Download,
  IndianRupee,
  Laptop,
  Printer,
  Receipt,
  Sparkles,
  Users,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { api, messageFromError } from '../api/client'
import { fmtInrFull } from '../utils/payrollFormat'

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

const ACTION_BADGE_STYLES = {
  leave: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-800',
  attendance: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800',
  payroll: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800',
  onboarding: 'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/40 dark:text-violet-300 dark:border-violet-800',
}

function MetricCard({ label, value, sub, icon: Icon, tone }) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-slate-700 dark:bg-slate-900/50">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</p>
          <p className="mt-2 truncate text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{value}</p>
          {sub && <p className="mt-1 truncate text-xs text-slate-500">{sub}</p>}
        </div>
        {Icon && (
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tone}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  )
}

export default function ReportsPage() {
  const now = new Date()
  const [selectedYear, setSelectedYear] = useState(now.getFullYear())
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1)
  const [activeSection, setActiveSection] = useState('attendance')
  const [data, setData] = useState(null)
  const [attendance, setAttendance] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const yearOptions = useMemo(() => {
    const cur = new Date().getFullYear()
    return [cur - 2, cur - 1, cur, cur + 1]
  }, [])

  useEffect(() => {
    let active = true
    async function load() {
      setLoading(true)
      setError('')
      try {
        const params = { year: selectedYear, month: selectedMonth }
        const [dashRes, attRes] = await Promise.all([
          api.get('/api/reports/dashboard/', { params }),
          api.get('/api/reports/attendance/', { params }),
        ])
        if (!active) return
        setData(dashRes.data)
        setAttendance(attRes.data)
      } catch (err) {
        if (!active) return
        setError(messageFromError(err))
      } finally {
        if (active) setLoading(false)
      }
    }
    void load()
    return () => {
      active = false
    }
  }, [selectedYear, selectedMonth])

  const attendanceChart = useMemo(() => {
    const byDay = attendance?.by_day || {}
    return Object.entries(byDay)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, present]) => ({
        date: date.slice(-2),
        present,
      }))
  }, [attendance])

  const deptChart = useMemo(
    () => (data?.department_breakdown || []).map((d) => ({ name: d.name, count: d.value })),
    [data]
  )

  const handleExportAttendanceCsv = () => {
    if (!data) return
    const periodLabel = `${MONTHS[selectedMonth - 1]} ${selectedYear}`
    const periodTag = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}`

    const esc = (v) => {
      const s = v === null || v === undefined ? '' : String(v)
      const safe = s.replace(/"/g, '""')
      return /[",\n\r]/.test(safe) ? `"${safe}"` : safe
    }
    const row = (cols) => cols.map(esc).join(',')

    const lines = []
    lines.push(row(['HR Monthly Report', periodLabel]))
    lines.push(row(['Generated At', new Date().toLocaleString()]))
    lines.push('')

    lines.push(row(['OVERVIEW KPIs']))
    lines.push(row(['Metric', 'Value']))
    lines.push(row(['Active Employees', data.employees_total ?? 0]))
    lines.push(row(['Present Today', data.present_today ?? 0]))
    lines.push(row(['On Leave Today', data.on_leave_today ?? 0]))
    lines.push(row(['Absent Today', data.absent_today ?? 0]))
    lines.push(row(['Pending Leave Requests', data.pending_leaves ?? 0]))
    lines.push('')

    lines.push(row(['ATTENDANCE HEALTH', health?.month_label || periodLabel]))
    lines.push(row(['Category', 'Percentage', 'Days']))
    lines.push(row(['Present', `${presentPct}%`, health?.present_days ?? 0]))
    lines.push(row(['Late Arrivals (of present)', `${health?.late_pct ?? 0}%`, health?.late_days ?? 0]))
    lines.push(row(['On Leave', `${leavePct}%`, health?.on_leave_days ?? 0]))
    lines.push(row(['Absent', `${absentPct}%`, health?.absent_days ?? 0]))
    lines.push('')

    lines.push(row(['LEAVE PIPELINE', leaves?.month_label || periodLabel]))
    lines.push(row(['Stage', 'Count']))
    lines.push(row(['Pending', leaves?.pending ?? 0]))
    lines.push(row(['Approved', leaves?.approved ?? 0]))
    lines.push(row(['Rejected', leaves?.rejected ?? 0]))
    lines.push(row(['Awaiting Approval Right Now', leaves?.pending_now ?? 0]))
    lines.push('')

    lines.push(row(['PAYROLL SNAPSHOT', payroll?.period_label || periodLabel]))
    lines.push(row(['Field', 'Value']))
    lines.push(row(['Has Run', payroll?.has_run ? 'Yes' : 'No']))
    lines.push(row(['Status', payroll?.status || '—']))
    lines.push(row(['Gross Payout', payroll?.has_run ? fmtInrFull(payroll.gross_payout) : '—']))
    lines.push(row(['Net Payout', payroll?.has_run ? fmtInrFull(payroll.net_payout) : '—']))
    lines.push(row(['Employees in Run', payroll?.employees_in_run ?? 0]))
    lines.push(row(['Missing Compensation Setup', payroll?.missing_compensation ?? 0]))
    lines.push(row(['Employees On Hold', payroll?.employees_on_hold ?? 0]))
    lines.push(row(['Draft Runs Needing Review', payroll?.draft_runs_count ?? 0]))
    lines.push('')

    lines.push(row(['EXPENSES SUMMARY', expenses?.month_label || periodLabel]))
    lines.push(row(['Status', 'Claims', 'Amount']))
    lines.push(row(['Pending', expenses?.pending_count ?? 0, fmtInrFull(expenses?.pending_amount ?? 0)]))
    lines.push(row(['Approved', expenses?.approved_count ?? 0, fmtInrFull(expenses?.approved_amount ?? 0)]))
    lines.push(row(['Reimbursed', expenses?.reimbursed_count ?? 0, '—']))
    lines.push(row(['Total Claims', expenses?.total_claims ?? 0, '—']))
    lines.push('')

    lines.push(row(['ASSETS INVENTORY']))
    lines.push(row(['Total', 'Assigned', 'Available', 'Under Repair', 'Lost/Broken', 'Utilization %']))
    lines.push(row([
      assets?.total ?? 0,
      assets?.assigned ?? 0,
      assets?.available ?? 0,
      assets?.under_repair ?? 0,
      assets?.lost_broken ?? 0,
      assets?.total ? `${Math.round(((assets.assigned || 0) / assets.total) * 100)}%` : '0%',
    ]))
    lines.push('')

    lines.push(row(['HEADCOUNT BY DEPARTMENT']))
    lines.push(row(['Department', 'Employees']))
    deptChart.forEach((d) => lines.push(row([d.name, d.count])))
    if (deptChart.length === 0) lines.push(row(['No department data', 0]))
    lines.push('')

    lines.push(row(['EMPLOYEE ATTENDANCE SUMMARY', periodLabel]))
    lines.push(row(['Employee Code', 'Name', 'Department', 'Present Days', 'Late Days', 'Leave Days', 'Absent Days']))
    const empRows = attendance?.by_employee || []
    empRows.forEach((r) => {
      lines.push(row([
        r.employee_code || '—',
        r.name,
        r.department || '—',
        r.present_days ?? 0,
        r.late_days ?? 0,
        r.leave_days ?? 0,
        r.absent_days ?? 0,
      ]))
    })
    if (empRows.length === 0) lines.push(row(['No employees found']))
    lines.push('')

    lines.push(row(['PEOPLE HIGHLIGHTS']))
    lines.push(row(['Type', 'Name', 'Info']))
    ;(data.upcoming_birthdays || []).forEach((b) => {
      lines.push(row(['Upcoming Birthday', b.name, b.days_until === 0 ? 'Today' : `in ${b.days_until} day(s)`]))
    })
    ;(data.work_anniversaries || []).forEach((a) => {
      lines.push(row(['Work Anniversary', a.name, `${a.years_completed} yr(s) · in ${a.days_until} day(s)`]))
    })
    lines.push('')

    lines.push(row(['ACTION QUEUE', `Total: ${data.action_queue?.total ?? 0}`]))
    lines.push(row(['Category', 'Title', 'Details']))
    ;(data.action_queue?.items || []).forEach((item) => {
      lines.push(row([item.type, item.title, item.subtitle]))
    })

    const blob = new Blob([`\uFEFF${lines.join('\r\n')}`], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `hr_full_report_${periodTag}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const handlePrintReport = () => {
    if (!data) return
    const esc = (v) =>
      String(v ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')

    const periodLabel = `${MONTHS[selectedMonth - 1]} ${selectedYear}`
    const empRows = (attendance?.by_employee || [])
      .map(
        (r) => `
        <tr>
          <td>${esc(r.employee_code || '—')}</td>
          <td>${esc(r.name)}</td>
          <td>${esc(r.department || '—')}</td>
          <td class="num">${r.present_days ?? 0}</td>
          <td class="num">${r.late_days ?? 0}</td>
          <td class="num">${r.leave_days ?? 0}</td>
          <td class="num">${r.absent_days ?? 0}</td>
        </tr>`
      )
      .join('')

    const deptRows = deptChart
      .map((d) => `<tr><td>${esc(d.name)}</td><td class="num">${d.count}</td></tr>`)
      .join('')

    const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>HR Report — ${esc(periodLabel)}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #0f172a; margin: 28px; font-size: 12px; line-height: 1.45; }
    h1 { font-size: 20px; margin: 0 0 4px; }
    .sub { color: #64748b; margin-bottom: 18px; font-size: 12px; }
    .kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 18px; }
    .kpi { border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px 12px; }
    .kpi-label { font-size: 10px; text-transform: uppercase; color: #64748b; font-weight: 600; }
    .kpi-val { font-size: 18px; font-weight: 700; margin-top: 4px; }
    .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-bottom: 16px; }
    .box { border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; break-inside: avoid; }
    h2 { font-size: 13px; margin: 0 0 8px; color: #1e293b; border-bottom: 1px solid #f1f5f9; padding-bottom: 4px; }
    table { width: 100%; border-collapse: collapse; margin-top: 6px; }
    th, td { border-bottom: 1px solid #e2e8f0; padding: 6px 8px; text-align: left; }
    th { background: #f8fafc; font-size: 11px; text-transform: uppercase; color: #475569; }
    .num { text-align: right; font-variant-numeric: tabular-nums; }
    @media print { body { margin: 14px; } }
  </style>
</head>
<body>
  <h1>HR Monthly Report — ${esc(periodLabel)}</h1>
  <div class="sub">Generated on ${esc(new Date().toLocaleString())}</div>

  <div class="kpis">
    <div class="kpi"><div class="kpi-label">Active Employees</div><div class="kpi-val">${esc(data.employees_total ?? 0)}</div></div>
    <div class="kpi"><div class="kpi-label">Present Today</div><div class="kpi-val">${esc(data.present_today ?? 0)}</div></div>
    <div class="kpi"><div class="kpi-label">Approved Leaves</div><div class="kpi-val">${esc(leaves?.approved ?? 0)}</div></div>
    <div class="kpi"><div class="kpi-label">Payroll Net</div><div class="kpi-val">${esc(payroll?.has_run ? fmtInrFull(payroll.net_payout) : 'No run')}</div></div>
  </div>

  <div class="grid2">
    <div class="box">
      <h2>Attendance Health (${esc(health?.month_label || periodLabel)})</h2>
      <table>
        <tr><td>Present</td><td class="num">${presentPct}% (${health?.present_days ?? 0} days)</td></tr>
        <tr><td>Late Arrivals (of present)</td><td class="num">${health?.late_pct ?? 0}% (${health?.late_days ?? 0} days)</td></tr>
        <tr><td>On Leave</td><td class="num">${leavePct}% (${health?.on_leave_days ?? 0} days)</td></tr>
        <tr><td>Absent</td><td class="num">${absentPct}% (${health?.absent_days ?? 0} days)</td></tr>
      </table>
    </div>
    <div class="box">
      <h2>Leave Pipeline (${esc(leaves?.month_label || periodLabel)})</h2>
      <table>
        <tr><td>Pending</td><td class="num">${leaves?.pending ?? 0}</td></tr>
        <tr><td>Approved</td><td class="num">${leaves?.approved ?? 0}</td></tr>
        <tr><td>Rejected</td><td class="num">${leaves?.rejected ?? 0}</td></tr>
      </table>
    </div>
  </div>

  <div class="grid2">
    <div class="box">
      <h2>Payroll &amp; Expenses</h2>
      <table>
        <tr><td>Payroll Gross</td><td class="num">${esc(payroll?.has_run ? fmtInrFull(payroll.gross_payout) : '—')}</td></tr>
        <tr><td>Payroll Net</td><td class="num">${esc(payroll?.has_run ? fmtInrFull(payroll.net_payout) : '—')}</td></tr>
        <tr><td>Expenses Pending</td><td class="num">${expenses?.pending_count ?? 0} (${esc(fmtInrFull(expenses?.pending_amount ?? 0))})</td></tr>
        <tr><td>Expenses Approved</td><td class="num">${expenses?.approved_count ?? 0} (${esc(fmtInrFull(expenses?.approved_amount ?? 0))})</td></tr>
      </table>
    </div>
    <div class="box">
      <h2>Assets &amp; Departments</h2>
      <table>
        <tr><td>Total Assets</td><td class="num">${assets?.total ?? 0}</td></tr>
        <tr><td>Assigned / Available</td><td class="num">${assets?.assigned ?? 0} / ${assets?.available ?? 0}</td></tr>
        <tr><td>Under Repair</td><td class="num">${assets?.under_repair ?? 0}</td></tr>
        ${deptRows}
      </table>
    </div>
  </div>

  <div class="box">
    <h2>Employee Attendance Summary (${esc(periodLabel)})</h2>
    <table>
      <thead>
        <tr>
          <th>Code</th><th>Name</th><th>Department</th>
          <th class="num">Present</th><th class="num">Late</th><th class="num">Leave</th><th class="num">Absent</th>
        </tr>
      </thead>
      <tbody>
        ${empRows || '<tr><td colspan="7">No employees found.</td></tr>'}
      </tbody>
    </table>
  </div>
</body>
</html>`

    const win = window.open('', '_blank', 'width=960,height=720')
    if (!win) return
    win.document.open()
    win.document.write(html)
    win.document.close()
    win.focus()
    setTimeout(() => {
      win.print()
    }, 250)
  }

  const health = data?.attendance_health
  const payroll = data?.payroll_snapshot
  const leaves = data?.leave_pipeline
  const headcount = data?.headcount_snapshot
  const expenses = data?.expenses_summary
  const assets = data?.assets_summary

  const presentPct = Number(health?.present_pct || 0)
  const leavePct = Number(health?.on_leave_pct || 0)
  const absentPct = Number(health?.absent_pct || 0)
  const leaveTotal = (leaves?.pending || 0) + (leaves?.approved || 0) + (leaves?.rejected || 0)

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">HR Reports</h2>
          <p className="mt-1 text-sm text-slate-500">
            Workforce, attendance, leave, payroll, expense, and asset insights.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <div className="inline-flex items-center overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <select
              aria-label="Select month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(Number(e.target.value))}
              className="border-r border-slate-200 bg-transparent px-3 py-2 text-sm font-medium text-slate-700 outline-none dark:border-slate-700 dark:text-slate-200"
            >
              {MONTHS.map((label, idx) => (
                <option key={label} value={idx + 1}>{label}</option>
              ))}
            </select>
            <select
              aria-label="Select year"
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="bg-transparent px-3 py-2 text-sm font-medium text-slate-700 outline-none dark:text-slate-200"
            >
              {yearOptions.map((yr) => (
                <option key={yr} value={yr}>{yr}</option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={handleExportAttendanceCsv}
            disabled={!data}
            className="btn-primary !py-2 text-sm disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={handlePrintReport}
            disabled={!data}
            className="btn-secondary !py-2 text-sm disabled:opacity-50"
          >
            <Printer className="h-4 w-4" />
            Print / PDF
          </button>
        </div>
      </div>

      {error && <div className="rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/40">{error}</div>}

      {loading && !data ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800/50" />
          ))}
        </div>
      ) : data && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard
              label="Active employees"
              value={data.employees_total ?? '—'}
              sub={headcount?.month_label}
              icon={Users}
              tone="bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-300"
            />
            <MetricCard
              label="Present today"
              value={data.present_today ?? '—'}
              sub={`${data.on_leave_today ?? 0} on leave · ${data.absent_today ?? 0} absent`}
              icon={CheckCircle2}
              tone="bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-300"
            />
            <MetricCard
              label="Pending leaves"
              value={data.pending_leaves ?? '—'}
              sub={`${leaves?.approved ?? 0} approved in ${MONTHS[selectedMonth - 1]}`}
              icon={CalendarClock}
              tone="bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-300"
            />
            <MetricCard
              label={`Payroll (${MONTHS[selectedMonth - 1].slice(0, 3)} ${selectedYear})`}
              value={payroll?.has_run ? fmtInrFull(payroll.net_payout) : 'No run'}
              sub={payroll?.status ? `Status: ${payroll.status}` : 'Create a pay run in Payroll'}
              icon={IndianRupee}
              tone="bg-violet-50 text-violet-600 dark:bg-violet-950/40 dark:text-violet-300"
            />
          </div>

          <div className="flex flex-wrap gap-1.5 rounded-2xl border border-slate-200/80 bg-slate-100/80 p-1.5 dark:border-slate-800 dark:bg-slate-900/60 print:hidden">
            {[
              { id: 'attendance', label: 'Attendance & Leaves' },
              { id: 'finance', label: 'Payroll, Expenses & Assets' },
              { id: 'team', label: `Team & Action Queue (${data.action_queue?.total ?? 0})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveSection(tab.id)}
                className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                  activeSection === tab.id
                    ? 'bg-white text-brand-700 shadow-sm dark:bg-slate-800 dark:text-brand-300'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeSection === 'attendance' && (
            <>
              <div className="grid gap-4 lg:grid-cols-2">
                <div className="card p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-slate-900 dark:text-white">
                        Attendance health — {health?.month_label || `${MONTHS[selectedMonth - 1]} ${selectedYear}`}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {health?.working_slots ? `Out of ${health.working_slots} scheduled employee workdays` : 'No scheduled workdays yet'}
                      </p>
                    </div>
                    {health && (
                      <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">
                        {health.late_days ?? 0} late check-in{health.late_days === 1 ? '' : 's'} ({health.late_pct ?? 0}%)
                      </span>
                    )}
                  </div>

                  <div className="mt-4 flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div className="bg-emerald-500 transition-all" style={{ width: `${presentPct}%` }} title={`Present ${presentPct}%`} />
                    <div className="bg-sky-500 transition-all" style={{ width: `${leavePct}%` }} title={`On leave ${leavePct}%`} />
                    <div className="bg-rose-400 transition-all" style={{ width: `${absentPct}%` }} title={`Absent ${absentPct}%`} />
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-3">
                    <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/60 p-3 text-center dark:border-emerald-900/50 dark:bg-emerald-950/20">
                      <p className="text-lg font-bold text-emerald-700 dark:text-emerald-300">{presentPct}%</p>
                      <p className="text-xs font-medium text-slate-700 dark:text-slate-300">Present</p>
                      <p className="text-[11px] text-slate-500">{health?.present_days ?? 0} workdays</p>
                    </div>
                    <div className="rounded-xl border border-sky-200/70 bg-sky-50/60 p-3 text-center dark:border-sky-900/50 dark:bg-sky-950/20">
                      <p className="text-lg font-bold text-sky-700 dark:text-sky-300">{leavePct}%</p>
                      <p className="text-xs font-medium text-slate-700 dark:text-slate-300">On leave</p>
                      <p className="text-[11px] text-slate-500">{health?.on_leave_days ?? 0} workdays</p>
                    </div>
                    <div className="rounded-xl border border-rose-200/70 bg-rose-50/60 p-3 text-center dark:border-rose-900/50 dark:bg-rose-950/20">
                      <p className="text-lg font-bold text-rose-700 dark:text-rose-300">{absentPct}%</p>
                      <p className="text-xs font-medium text-slate-700 dark:text-slate-300">Absent</p>
                      <p className="text-[11px] text-slate-500">{health?.absent_days ?? 0} workdays</p>
                    </div>
                  </div>
                </div>

                <div className="card p-5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-semibold text-slate-900 dark:text-white">Leave pipeline — {leaves?.month_label}</h3>
                    <Link to="/leaves" className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline print:hidden">
                      Manage leaves <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                  <div className="mt-4 space-y-3">
                    {(leaves?.stages || []).map((s) => {
                      const pct = leaveTotal > 0 ? Math.round((s.count / leaveTotal) * 100) : 0
                      const barColor =
                        s.key === 'approved'
                          ? 'bg-emerald-500'
                          : s.key === 'pending'
                            ? 'bg-amber-500'
                            : 'bg-rose-400'
                      return (
                        <div key={s.key} className="space-y-1">
                          <div className="flex items-center justify-between text-sm">
                            <span className="font-medium capitalize text-slate-700 dark:text-slate-300">{s.label}</span>
                            <span className="font-semibold text-slate-900 dark:text-white">{s.count}</span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                            <div className={`h-full rounded-full transition-all ${barColor}`} style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                  <p className="mt-4 text-xs text-slate-500">{leaves?.pending_now ?? 0} awaiting approval right now</p>
                </div>
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                <div className="card h-72 p-5">
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="font-semibold text-slate-900 dark:text-white">
                      Daily attendance — {MONTHS[selectedMonth - 1]} {selectedYear}
                    </h3>
                    <Link to="/attendance" className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline print:hidden">
                      Details <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                  {attendanceChart.length > 0 ? (
                    <ResponsiveContainer width="100%" height="84%">
                      <BarChart data={attendanceChart}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                        <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                        <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748b' }} width={28} />
                        <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
                        <Bar dataKey="present" fill="#0d9488" name="Present" radius={[6, 6, 0, 0]} maxBarSize={32} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex h-[84%] items-center justify-center text-sm text-slate-400">
                      No attendance logs for {MONTHS[selectedMonth - 1]} {selectedYear}.
                    </div>
                  )}
                </div>

                <div className="card h-72 p-5">
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="font-semibold text-slate-900 dark:text-white">7-day presence trend</h3>
                    <span className="text-xs text-slate-400">Last 7 days</span>
                  </div>
                  <ResponsiveContainer width="100%" height="84%">
                    <AreaChart data={data.attendance_weekly_trend || []}>
                      <defs>
                        <linearGradient id="reportsPresenceGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#2563eb" stopOpacity={0.22} />
                          <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                      <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                      <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748b' }} width={28} />
                      <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
                      <Area type="monotone" dataKey="present" stroke="#2563eb" strokeWidth={2.5} fill="url(#reportsPresenceGrad)" name="Present" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </>
          )}

          {activeSection === 'finance' && (
            <div className="grid gap-4 lg:grid-cols-3">
              <div className="card flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
                      <IndianRupee className="h-4 w-4 text-violet-600" />
                      Payroll
                    </h3>
                    <div className="flex items-center gap-2.5 print:hidden">
                      <Link to="/payroll?section=run&sub=reports" className="text-xs font-semibold text-slate-500 hover:text-brand-600 dark:text-slate-300">
                        Exports
                      </Link>
                      <Link to="/payroll" className="inline-flex items-center gap-0.5 text-xs font-semibold text-brand-600 hover:underline">
                        Open <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">{payroll?.period_label || `${MONTHS[selectedMonth - 1]} ${selectedYear}`}</p>
                  {payroll?.has_run ? (
                    <div className="mt-4 divide-y divide-slate-100 text-sm dark:divide-slate-800">
                      <div className="flex items-center justify-between py-2">
                        <span className="text-slate-500">Gross payout</span>
                        <span className="font-semibold text-slate-900 dark:text-white">{fmtInrFull(payroll.gross_payout)}</span>
                      </div>
                      <div className="flex items-center justify-between py-2">
                        <span className="text-slate-500">Net payout</span>
                        <span className="font-semibold text-emerald-600">{fmtInrFull(payroll.net_payout)}</span>
                      </div>
                      <div className="flex items-center justify-between py-2">
                        <span className="text-slate-500">Employees in run</span>
                        <span className="font-semibold text-slate-900 dark:text-white">{payroll.employees_in_run}</span>
                      </div>
                      <div className="flex items-center justify-between py-2">
                        <span className="text-slate-500">Missing comp setup</span>
                        <span className="font-semibold text-slate-900 dark:text-white">{payroll.missing_compensation ?? 0}</span>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-4 dark:border-slate-700 dark:bg-slate-800/30">
                      <p className="text-sm font-medium text-slate-700 dark:text-slate-200">No pay run yet</p>
                      <p className="mt-0.5 text-xs text-slate-500">Create a pay run for {MONTHS[selectedMonth - 1]} {selectedYear}.</p>
                      <Link to="/payroll" className="btn-secondary mt-3 inline-flex !py-1.5 text-xs print:hidden">
                        Run payroll
                      </Link>
                    </div>
                  )}
                </div>
                {payroll?.draft_runs_count > 0 && (
                  <Link
                    to="/payroll?tab=runs"
                    className="mt-4 flex items-center justify-between rounded-xl bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700 transition hover:bg-amber-100 dark:bg-amber-950/30 dark:text-amber-300"
                  >
                    <span>{payroll.draft_runs_count} draft run(s) need review</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>

              <div className="card p-5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
                    <Receipt className="h-4 w-4 text-emerald-600" />
                    Expenses
                  </h3>
                  <Link to="/expenses/approvals" className="inline-flex items-center gap-0.5 text-xs font-semibold text-brand-600 hover:underline print:hidden">
                    Approvals <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
                <p className="mt-0.5 text-xs text-slate-500">{expenses?.month_label || `${MONTHS[selectedMonth - 1]} ${selectedYear}`}</p>
                <div className="mt-4 space-y-2.5">
                  <div className="flex items-center justify-between rounded-xl border border-amber-200/60 bg-amber-50/50 px-3.5 py-2.5 dark:border-amber-900/40 dark:bg-amber-950/20">
                    <div>
                      <p className="text-xs font-medium text-slate-600 dark:text-slate-300">Pending</p>
                      <p className="text-[11px] text-slate-500">{expenses?.pending_count ?? 0} claim(s)</p>
                    </div>
                    <p className="text-sm font-bold text-amber-600">{fmtInrFull(expenses?.pending_amount ?? 0)}</p>
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-emerald-200/60 bg-emerald-50/50 px-3.5 py-2.5 dark:border-emerald-900/40 dark:bg-emerald-950/20">
                    <div>
                      <p className="text-xs font-medium text-slate-600 dark:text-slate-300">Approved</p>
                      <p className="text-[11px] text-slate-500">{expenses?.approved_count ?? 0} claim(s)</p>
                    </div>
                    <p className="text-sm font-bold text-emerald-600">{fmtInrFull(expenses?.approved_amount ?? 0)}</p>
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-slate-200/70 bg-slate-50 px-3.5 py-2.5 dark:border-slate-700 dark:bg-slate-800/50">
                    <div>
                      <p className="text-xs font-medium text-slate-600 dark:text-slate-300">Reimbursed</p>
                      <p className="text-[11px] text-slate-500">{expenses?.total_claims ?? 0} total claims</p>
                    </div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">{expenses?.reimbursed_count ?? 0}</p>
                  </div>
                </div>
              </div>

              <div className="card p-5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
                    <Laptop className="h-4 w-4 text-indigo-600" />
                    Assets
                  </h3>
                  <Link to="/assets" className="inline-flex items-center gap-0.5 text-xs font-semibold text-brand-600 hover:underline print:hidden">
                    Manage <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
                <p className="mt-0.5 text-xs text-slate-500">
                  {assets?.total ? `${assets.assigned ?? 0} of ${assets.total} assets in use (${Math.round(((assets.assigned || 0) / assets.total) * 100)}%)` : 'No assets tracked'}
                </p>

                {assets?.total > 0 && (
                  <div className="mt-3 flex h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div className="bg-indigo-500" style={{ width: `${(assets.assigned / assets.total) * 100}%` }} title={`Assigned ${assets.assigned}`} />
                    <div className="bg-emerald-500" style={{ width: `${(assets.available / assets.total) * 100}%` }} title={`Available ${assets.available}`} />
                    <div className="bg-amber-500" style={{ width: `${(assets.under_repair / assets.total) * 100}%` }} title={`Under repair ${assets.under_repair}`} />
                  </div>
                )}

                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl border border-slate-200/70 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/50">
                    <p className="text-xs text-slate-500">Total</p>
                    <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">{assets?.total ?? 0}</p>
                  </div>
                  <div className="rounded-xl border border-indigo-200/60 bg-indigo-50/50 p-3 dark:border-indigo-900/40 dark:bg-indigo-950/20">
                    <p className="text-xs text-slate-500">Assigned</p>
                    <p className="mt-1 text-lg font-bold text-indigo-600">{assets?.assigned ?? 0}</p>
                  </div>
                  <div className="rounded-xl border border-emerald-200/60 bg-emerald-50/50 p-3 dark:border-emerald-900/40 dark:bg-emerald-950/20">
                    <p className="text-xs text-slate-500">Available</p>
                    <p className="mt-1 text-lg font-bold text-emerald-600">{assets?.available ?? 0}</p>
                  </div>
                  <div className="rounded-xl border border-amber-200/60 bg-amber-50/50 p-3 dark:border-amber-900/40 dark:bg-amber-950/20">
                    <p className="text-xs text-slate-500">Under repair</p>
                    <p className="mt-1 text-lg font-bold text-amber-600">{assets?.under_repair ?? 0}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'team' && (
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="space-y-4">
                {deptChart.length > 0 && (
                  <div className="card p-5">
                    <div className="mb-3 flex items-center justify-between">
                      <h3 className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
                        <Building2 className="h-4 w-4 text-violet-600" />
                        Headcount by department
                      </h3>
                      <span className="text-xs text-slate-500">{deptChart.length} {deptChart.length === 1 ? 'department' : 'departments'}</span>
                    </div>
                    {deptChart.length <= 3 ? (
                      <div className="space-y-2.5">
                        {deptChart.map((d) => {
                          const totalDept = deptChart.reduce((acc, x) => acc + x.count, 0) || 1
                          const pct = Math.round((d.count / totalDept) * 100)
                          return (
                            <div key={d.name} className="rounded-xl border border-slate-200/70 bg-slate-50/70 p-3 dark:border-slate-700 dark:bg-slate-800/40">
                              <div className="flex items-center justify-between text-sm">
                                <span className="font-semibold text-slate-800 dark:text-slate-100">{d.name}</span>
                                <span className="font-bold text-violet-600">{d.count} <span className="text-xs font-normal text-slate-500">({pct}%)</span></span>
                              </div>
                              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200/70 dark:bg-slate-700">
                                <div className="h-full rounded-full bg-violet-600" style={{ width: `${pct}%` }} />
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    ) : (
                      <div style={{ height: Math.max(180, deptChart.length * 38) }}>
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={deptChart} layout="vertical" margin={{ left: 4, right: 28, top: 4, bottom: 4 }}>
                            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                            <XAxis type="number" allowDecimals={false} axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                            <YAxis type="category" dataKey="name" width={110} interval={0} axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#334155' }} />
                            <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
                            <Bar dataKey="count" fill="#7c3aed" name="Employees" radius={[0, 6, 6, 0]} barSize={20}>
                              <LabelList dataKey="count" position="right" className="fill-slate-700 text-xs font-semibold dark:fill-slate-300" />
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    )}
                  </div>
                )}

                <div className="card p-5">
                  <h3 className="font-semibold text-slate-900 dark:text-white">People highlights</h3>
                  <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <Cake className="h-3.5 w-3.5 text-rose-500" /> Upcoming birthdays
                  </p>
                  <ul className="mt-2 space-y-1.5 text-sm">
                    {(data.upcoming_birthdays || []).slice(0, 4).map((b) => (
                      <li key={b.employee_code} className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-800/50">
                        <span className="flex items-center gap-2.5">
                          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-rose-100 text-[11px] font-bold text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
                            {b.name?.charAt(0)?.toUpperCase() || 'E'}
                          </span>
                          <span className="font-medium text-slate-800 dark:text-slate-200">{b.name}</span>
                        </span>
                        <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-brand-600 shadow-sm dark:bg-slate-900">
                          {b.days_until === 0 ? 'Today' : `in ${b.days_until}d`}
                        </span>
                      </li>
                    ))}
                    {(data.upcoming_birthdays || []).length === 0 && <li className="text-xs text-slate-500">None in the next weeks</li>}
                  </ul>
                  <p className="mt-4 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <Sparkles className="h-3.5 w-3.5 text-indigo-500" /> Work anniversaries
                  </p>
                  <ul className="mt-2 space-y-1.5 text-sm">
                    {(data.work_anniversaries || []).slice(0, 4).map((a) => (
                      <li key={a.employee_code} className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-800/50">
                        <span className="flex items-center gap-2.5">
                          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-100 text-[11px] font-bold text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300">
                            {a.name?.charAt(0)?.toUpperCase() || 'E'}
                          </span>
                          <span className="font-medium text-slate-800 dark:text-slate-200">
                            {a.name} <span className="text-xs font-normal text-slate-500">({a.years_completed} yr{a.years_completed === 1 ? '' : 's'})</span>
                          </span>
                        </span>
                        <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-indigo-600 shadow-sm dark:bg-slate-900">
                          in {a.days_until}d
                        </span>
                      </li>
                    ))}
                    {(data.work_anniversaries || []).length === 0 && <li className="text-xs text-slate-500">None upcoming</li>}
                  </ul>
                </div>
              </div>

              <div className="card p-5">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-slate-900 dark:text-white">
                    Action queue ({data.action_queue?.total ?? 0})
                  </h3>
                  <span className="text-xs text-slate-400">Needs attention</span>
                </div>
                {(data.action_queue?.items || []).length > 0 ? (
                  <ul className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
                    {data.action_queue.items.map((item) => (
                      <li key={item.key} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${ACTION_BADGE_STYLES[item.type] || 'bg-slate-100 text-slate-600 border-slate-200'}`}>
                            {item.type}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-medium text-slate-900 dark:text-white">{item.title}</p>
                            <p className="truncate text-xs text-slate-500">{item.subtitle}</p>
                          </div>
                        </div>
                        <Link to={item.href} className="shrink-0 text-xs font-semibold text-brand-600 hover:underline print:hidden">
                          Open
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-4 text-sm text-slate-500">All caught up — no pending items.</p>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
