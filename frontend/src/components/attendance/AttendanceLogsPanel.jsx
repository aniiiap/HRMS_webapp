import dayjs from 'dayjs'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronLeft, ChevronRight, Download, Eye, Pencil, Save, Search, X } from 'lucide-react'
import toast from 'react-hot-toast'
import { api, messageFromError } from '../../api/client'
import Pagination from '../Pagination'

function TimePicker12h({ value, onChange, disabled }) {
  const hasValue = Boolean(value)
  const [h, m] = hasValue ? value.split(':') : ['', '']
  const hour = hasValue ? parseInt(h, 10) : 0
  const isPM = hasValue && hour >= 12
  const displayHour = hasValue ? (hour % 12 || 12) : ''
  
  return (
    <div className="flex items-center gap-1.5">
      <select 
        disabled={disabled}
        className="w-16 rounded-xl border border-slate-200 bg-white px-2 py-2.5 text-sm font-semibold text-slate-700 shadow-sm outline-none transition-all hover:border-slate-300 hover:bg-slate-50 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 disabled:opacity-50 disabled:bg-slate-50 disabled:cursor-not-allowed dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        value={displayHour}
        onChange={e => {
          const val = e.target.value
          if (!val) { onChange(''); return }
          const newH = (parseInt(val) % 12) + (isPM ? 12 : 0)
          onChange(`${String(newH).padStart(2, '0')}:${m || '00'}`)
        }}
      >
        <option value="">--</option>
        {[1,2,3,4,5,6,7,8,9,10,11,12].map(num => <option key={num} value={num}>{num}</option>)}
      </select>
      <span className="text-slate-400 font-bold">:</span>
      <select 
        disabled={disabled}
        className="w-16 rounded-xl border border-slate-200 bg-white px-2 py-2.5 text-sm font-semibold text-slate-700 shadow-sm outline-none transition-all hover:border-slate-300 hover:bg-slate-50 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 disabled:opacity-50 disabled:bg-slate-50 disabled:cursor-not-allowed dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        value={m}
        onChange={e => {
          const val = e.target.value
          if (!val || !displayHour) return
          onChange(`${String(hour).padStart(2, '0')}:${val}`)
        }}
      >
        <option value="">--</option>
        {Array.from({length: 60}, (_, i) => String(i).padStart(2, '0')).map(num => <option key={num} value={num}>{num}</option>)}
      </select>
      <select 
        disabled={disabled || !hasValue}
        className="w-20 rounded-xl border border-slate-200 bg-white px-2 py-2.5 text-sm font-semibold text-slate-700 shadow-sm outline-none transition-all hover:border-slate-300 hover:bg-slate-50 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 disabled:opacity-50 disabled:bg-slate-50 disabled:cursor-not-allowed dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        value={hasValue ? (isPM ? 'PM' : 'AM') : ''}
        onChange={e => {
          if (!hasValue) return
          const newIsPM = e.target.value === 'PM'
          const newH = (displayHour % 12) + (newIsPM ? 12 : 0)
          onChange(`${String(newH).padStart(2, '0')}:${m}`)
        }}
      >
        <option value="" className="hidden">--</option>
        <option value="AM">AM</option>
        <option value="PM">PM</option>
      </select>
    </div>
  )
}

function EditLogModal({ editing, onClose, onSave }) {
  const [status, setStatus] = useState(editing.check_in ? 'Present' : 'Absent')
  const [inTime, setInTime] = useState(editing.check_in ? dayjs(editing.check_in).format('HH:mm') : '')
  const [outTime, setOutTime] = useState(editing.check_out ? dayjs(editing.check_out).format('HH:mm') : '')
  const [notes, setNotes] = useState(editing.notes || '')

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleSave = () => {
    let finalCheckIn = null;
    let finalCheckOut = null;
    if (status === 'Present') {
      if (inTime) finalCheckIn = dayjs(`${editing.date}T${inTime}`).format();
      if (outTime) finalCheckOut = dayjs(`${editing.date}T${outTime}`).format();
    }
    onSave({
      ...editing,
      check_in: finalCheckIn,
      check_out: finalCheckOut,
      notes,
    })
  }

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-md transition-opacity">
      <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl shadow-[0_20px_50px_-12px_rgba(0,0,0,0.3)] overflow-hidden flex flex-col border border-slate-200/60 dark:border-slate-700/50">
        
        {/* Header - Premium gradient styling */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 dark:border-slate-800 bg-gradient-to-r from-slate-50 to-white dark:from-slate-800/40 dark:to-slate-900/40">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
              <Pencil size={18} strokeWidth={2.5} />
            </div>
            <div>
              <h3 className="text-[17px] font-bold tracking-tight text-slate-800 dark:text-white">Edit Attendance Log</h3>
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Update in/out times manually</p>
            </div>
          </div>
          <button onClick={onClose} className="rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-all">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-6 bg-white dark:bg-slate-900">
          <div>
            <label className="block text-xs font-bold tracking-wide text-slate-600 dark:text-slate-400 mb-2 uppercase">Status</label>
            <select 
              className="w-full sm:w-1/2 rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm font-medium text-slate-800 outline-none transition-all hover:border-slate-300 focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-500/10 dark:border-slate-700/80 dark:bg-slate-800/50 dark:text-slate-100 dark:hover:border-slate-600 dark:focus:border-brand-500/80 dark:focus:bg-slate-800"
              value={status} 
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="Present">Present</option>
              <option value="Absent">Absent</option>
            </select>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
            <div>
              <label className="block text-xs font-bold tracking-wide text-slate-600 dark:text-slate-400 mb-2 uppercase flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                Check In Time
              </label>
              <TimePicker12h 
                disabled={status === 'Absent'}
                value={inTime}
                onChange={setInTime}
              />
            </div>
            <div>
              <label className="block text-xs font-bold tracking-wide text-slate-600 dark:text-slate-400 mb-2 uppercase flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-rose-500"></div>
                Check Out Time
              </label>
              <TimePicker12h 
                disabled={status === 'Absent'}
                value={outTime}
                onChange={setOutTime}
              />
            </div>
          </div>
          
          <div className="pt-2">
            <label className="block text-xs font-bold tracking-wide text-slate-600 dark:text-slate-400 mb-2 uppercase">Comment</label>
            <textarea 
              rows={3}
              placeholder="Add an optional note about this edit..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm font-medium text-slate-800 outline-none transition-all hover:border-slate-300 focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-500/10 placeholder:text-slate-400 dark:border-slate-700/80 dark:bg-slate-800/50 dark:text-slate-100 dark:placeholder:text-slate-500 dark:hover:border-slate-600 dark:focus:border-brand-500/80 dark:focus:bg-slate-800 resize-none"
              value={notes} 
              onChange={(e) => setNotes(e.target.value)} 
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-5 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/80 dark:bg-slate-900">
          <button onClick={onClose} className="px-5 py-2.5 text-sm font-bold tracking-wide text-slate-500 hover:text-slate-800 hover:bg-slate-200/50 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800 rounded-xl transition-all">
            CANCEL
          </button>
          <button onClick={handleSave} className="group relative inline-flex items-center gap-2 overflow-hidden rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-bold tracking-wide text-white shadow-lg shadow-brand-500/30 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-brand-500/40 active:translate-y-0">
            <div className="absolute inset-0 bg-gradient-to-r from-brand-600 to-brand-500 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
            <Save size={16} className="relative z-10" /> 
            <span className="relative z-10">SAVE CHANGES</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

const STATUS_LEGEND = [
  { code: 'P', label: 'Present', color: 'bg-emerald-500' },
  { code: 'A', label: 'Absent', color: 'bg-rose-500' },
  { code: 'UP', label: 'Upcoming', color: 'bg-slate-500 dark:bg-slate-700' },
  { code: 'IP', label: 'In Progress', color: 'bg-purple-500 dark:bg-purple-400' },
  { code: 'L', label: 'Leave', color: 'bg-blue-500' },
  { code: 'WO', label: 'Weekly off', color: 'bg-slate-500' },
  { code: 'WFH', label: 'Work from home', color: 'bg-lime-400' },
  { code: 'AN', label: 'Anomaly', color: 'bg-amber-500' },
  { code: 'NA', label: 'No data', color: 'bg-slate-200 dark:bg-slate-700' },
]

function filterSelectClass(extra = '') {
  return `h-9 shrink-0 rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-700 shadow-sm outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-500/20 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 ${extra}`
}

function ToolbarSelect({ className = 'w-[120px]', ...props }) {
  return (
    <select
      className={filterSelectClass(className)}
      {...props}
    />
  )
}

function employeeInitials(name) {
  return (name || '?').split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()
}

function formatTime(value) {
  return value ? dayjs(value).format('hh:mm A') : '--'
}

function cellClass(status) {
  if (status === 'present') return 'bg-emerald-500 text-white'
  if (status === 'absent') return 'bg-rose-500 text-white'
  if (status === 'upcoming') return 'bg-slate-500 text-white dark:bg-slate-700'
  if (status === 'leave') return 'bg-blue-500 text-white'
  if (status === 'wfh') return 'bg-lime-500 text-white'
  if (status === 'anomaly') return 'bg-amber-500 text-white'
  if (status === 'weekend') return 'bg-slate-400 text-white dark:bg-slate-600'
  return 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
}

function cellCode(status, days, day) {
  const code = days?.[`${day}_code`]
  if (code) return code
  if (status === 'present') return 'P'
  if (status === 'absent') return 'A'
  if (status === 'upcoming') return 'UP'
  if (status === 'leave') return 'L'
  if (status === 'wfh') return 'WFH'
  if (status === 'in_progress') return 'IP'
  if (status === 'anomaly') return 'AN'
  if (status === 'weekend') return 'WO'
  return 'NA'
}

function StatusBadge({ code }) {
  const map = {
    P: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300',
    A: 'bg-rose-100 text-rose-800 dark:bg-rose-950/50 dark:text-rose-300',
    UP: 'bg-slate-500 text-white dark:bg-slate-700',
    IP: 'bg-purple-100 text-purple-800 dark:bg-purple-950/50 dark:text-purple-300',
    L: 'bg-blue-100 text-blue-800 dark:bg-blue-950/50 dark:text-blue-300',
    WFH: 'bg-lime-100 text-lime-800 dark:bg-lime-950/50 dark:text-lime-300',
    WO: 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200',
    AN: 'bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300',
    NA: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400',
  }
  return (
    <span className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold ${map[code] || map.NA}`}>
      {code}
    </span>
  )
}

function LegendBar() {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-slate-200 px-4 py-3 text-[11px] text-slate-600 dark:border-slate-700 dark:text-slate-400">
      {STATUS_LEGEND.map((item) => (
        <span key={item.code} className="inline-flex items-center gap-1.5">
          <span className={`h-2.5 w-2.5 rounded-sm ${item.color}`} />
          <span className="font-semibold text-slate-700 dark:text-slate-300">{item.code}</span>
          <span>: {item.label}</span>
        </span>
      ))}
    </div>
  )
}

function SummaryCards({ summary }) {
  if (!summary) return null
  const cards = [
    { label: 'Present', value: summary.present || 0, className: 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300' },
    { label: 'Absent', value: summary.absent || 0, className: 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300' },
    { label: 'Upcoming', value: summary.upcoming || 0, className: 'border-slate-300 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-300' },
    { label: 'Leave', value: (summary.leave || 0) + (summary.wfh || 0), className: 'border-orange-200 bg-orange-50 text-orange-800 dark:border-orange-900 dark:bg-orange-950/40 dark:text-orange-300' },
    { label: 'Anomaly', value: summary.anomaly || 0, className: 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300' },
  ]
  return (
    <div className="flex flex-wrap gap-3 border-t border-slate-200 px-4 py-3 dark:border-slate-700">
      {cards.map((c) => (
        <div key={c.label} className={`rounded-lg border px-4 py-2 text-sm font-semibold ${c.className}`}>
          {c.label}: {c.value}
        </div>
      ))}
    </div>
  )
}


export default function AttendanceLogsPanel({
  heatmap,
  year,
  month,
  setYear,
  setMonth,
  onExport,
  brokenProfiles,
  setBrokenProfiles,
}) {
  const [logsView, setLogsView] = useState('table')
  const [logDate, setLogDate] = useState(dayjs().format('YYYY-MM-DD'))
  const [tableSearch, setTableSearch] = useState('')
  const [tableDepartment, setTableDepartment] = useState('')
  const [tableStatus, setTableStatus] = useState('all')
  const [tablePage, setTablePage] = useState(1)
  const [tablePageSize, setTablePageSize] = useState(10)
  const [tableSort, setTableSort] = useState('name')
  const [dailyData, setDailyData] = useState(null)
  const [tableLoading, setTableLoading] = useState(false)
  const [editing, setEditing] = useState(null)
  const [detailRow, setDetailRow] = useState(null)
  const [calendarSearch, setCalendarSearch] = useState('')
  const [calendarPage, setCalendarPage] = useState(1)
  const [calendarPageSize, setCalendarPageSize] = useState(10)

  const loadDailyLogs = useCallback(async () => {
    setTableLoading(true)
    try {
      const { data } = await api.get('/api/attendance/daily_logs/', {
        params: {
          date: logDate,
          search: tableSearch.trim(),
          department: tableDepartment,
          status: tableStatus,
          sort_by: tableSort,
          page: tablePage,
          page_size: tablePageSize,
        },
      })
      setDailyData(data)
    } catch (err) {
      toast.error(messageFromError(err))
    } finally {
      setTableLoading(false)
    }
  }, [logDate, tableSearch, tableDepartment, tableStatus, tableSort, tablePage, tablePageSize])

  useEffect(() => {
    if (logsView === 'table') void loadDailyLogs()
  }, [logsView, loadDailyLogs])

  useEffect(() => {
    setTablePage(1)
  }, [logDate, tableSearch, tableDepartment, tableStatus, tablePageSize])

  useEffect(() => {
    setCalendarPage(1)
  }, [calendarSearch, year, month, calendarPageSize])

  async function saveEdit(payload) {
    if (!payload) return
    try {
      const payload_check_in = payload.check_in ? dayjs(payload.check_in).toISOString() : null
      const payload_check_out = payload.check_out ? dayjs(payload.check_out).toISOString() : null

      if (payload.attendance_id) {
        await api.patch(`/api/attendance/${payload.attendance_id}/`, {
          check_in: payload_check_in,
          check_out: payload_check_out,
          notes: payload.notes || '',
        })
      } else {
        await api.post(`/api/attendance/`, {
          employee: payload.employee_id,
          date: payload.date,
          check_in: payload_check_in,
          check_out: payload_check_out,
          notes: payload.notes || '',
        })
      }
      toast.success('Attendance updated.')
      setEditing(null)
      await loadDailyLogs()
    } catch (err) {
      toast.error(messageFromError(err))
    }
  }

  const calendarRows = useMemo(() => {
    let rows = heatmap?.rows || []
    const term = calendarSearch.trim().toLowerCase()
    if (term) {
      rows = rows.filter((r) => `${r.employee_code} ${r.name} ${r.department}`.toLowerCase().includes(term))
    }
    return rows
  }, [heatmap, calendarSearch])

  const calendarTotalPages = Math.max(Math.ceil(calendarRows.length / calendarPageSize), 1)
  const visibleCalendarRows = useMemo(
    () => calendarRows.slice((calendarPage - 1) * calendarPageSize, calendarPage * calendarPageSize),
    [calendarRows, calendarPage, calendarPageSize],
  )

  const daysInMonth = heatmap?.days_in_month || dayjs(`${year}-${month}-01`).daysInMonth()

  return (
    <div className="flex flex-col">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-700">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">Attendance Logs</h3>
        <div className="inline-flex overflow-hidden rounded-lg border border-slate-200 text-xs font-semibold dark:border-slate-600">
          {[
            { id: 'table', label: 'Table View' },
            { id: 'calendar', label: 'Calendar View' },
          ].map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => setLogsView(v.id)}
              className={`px-4 py-2 transition ${
                logsView === v.id
                  ? 'bg-brand-600 text-white'
                  : 'bg-white text-slate-600 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>
      </div>

      {logsView === 'table' && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-slate-100 px-4 py-3 dark:border-slate-800">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <div className="search-input w-44 shrink-0 sm:w-52">
                <Search aria-hidden />
                <input type="search" placeholder="Search..." value={tableSearch} onChange={(e) => setTableSearch(e.target.value)} />
              </div>
              <button type="button" className="inline-flex h-9 shrink-0 items-center gap-1 rounded-lg border border-brand-200 bg-brand-50 px-3 text-xs font-semibold text-brand-700 dark:border-brand-800 dark:bg-brand-950/40 dark:text-brand-300" onClick={onExport}>
                <Download size={14} />
                Export
              </button>
              <ToolbarSelect className="w-[130px]" value={tableDepartment} onChange={(e) => setTableDepartment(e.target.value)}>
                <option value="">Department</option>
                {(dailyData?.departments || []).map((d) => <option key={d} value={d}>{d}</option>)}
              </ToolbarSelect>
              <ToolbarSelect className="w-[110px]" value={tableStatus} onChange={(e) => setTableStatus(e.target.value)}>
                <option value="all">Status</option>
                <option value="present">Present</option>
                <option value="absent">Absent</option>
                <option value="upcoming">Upcoming</option>
                <option value="in_progress">In Progress</option>
                <option value="leave">Leave</option>
                <option value="wfh">Work from home</option>
                <option value="anomaly">Anomaly</option>
                <option value="weekend">Weekly off</option>
              </ToolbarSelect>
              <ToolbarSelect className="w-[130px]" value={tableSort} onChange={(e) => setTableSort(e.target.value)}>
                <option value="name">Sort by name</option>
                <option value="id">Sort by ID</option>
                <option value="status">Sort by status</option>
              </ToolbarSelect>
            </div>
            <div className="flex shrink-0 items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              <button type="button" className="text-brand-600 hover:underline" onClick={() => setLogDate(dayjs(logDate).subtract(1, 'day').format('YYYY-MM-DD'))}>
                <ChevronLeft className="inline h-3.5 w-3.5" /> Previous
              </button>
              <input
                type="date"
                className="h-9 w-[132px] rounded-lg border border-slate-300 px-2 text-xs dark:border-slate-600 dark:bg-slate-900"
                value={logDate}
                onChange={(e) => setLogDate(e.target.value)}
              />
              <button type="button" className="text-brand-600 hover:underline" onClick={() => setLogDate(dayjs(logDate).add(1, 'day').format('YYYY-MM-DD'))}>
                Next <ChevronRight className="inline h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Employee name</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">In time</th>
                  <th className="px-4 py-3">Out time</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {tableLoading && (
                  <tr><td colSpan={6} className="px-4 py-10 text-center text-slate-500">Loading…</td></tr>
                )}
                {!tableLoading && (dailyData?.rows || []).map((r) => (
                  <tr key={r.employee_id} className="border-t border-slate-100 dark:border-slate-800">
                    <td className="px-4 py-3 font-medium text-slate-700 dark:text-slate-200">{r.employee_code}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {r.profile_image && !brokenProfiles?.[r.employee_id] ? (
                          <img src={r.profile_image} alt="" className="h-8 w-8 rounded-full object-cover" onError={() => setBrokenProfiles((p) => ({ ...p, [r.employee_id]: true }))} />
                        ) : (
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-[10px] font-bold text-brand-800">{employeeInitials(r.employee_name)}</div>
                        )}
                        <span className="font-medium text-slate-900 dark:text-white">{r.employee_name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3"><StatusBadge code={r.status_code} /></td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {r.check_in && r.check_in_photo && (
                          <button
                            type="button"
                            onClick={() => setDetailRow(r)}
                            title="Clock-in face photo"
                            className="shrink-0 rounded-full ring-2 ring-emerald-500/60 transition hover:scale-105"
                          >
                            <img src={r.check_in_photo} alt="In face" className="h-7 w-7 rounded-full object-cover" />
                          </button>
                        )}
                        <span>{formatTime(r.check_in)}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {r.check_out && r.check_out_photo && (
                          <button
                            type="button"
                            onClick={() => setDetailRow(r)}
                            title="Clock-out face photo"
                            className="shrink-0 rounded-full ring-2 ring-sky-500/60 transition hover:scale-105"
                          >
                            <img src={r.check_out_photo} alt="Out face" className="h-7 w-7 rounded-full object-cover" />
                          </button>
                        )}
                        <span>{formatTime(r.check_out)}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-1">
                          <button type="button" className="btn-secondary !px-2 !py-1" title="Edit" onClick={() => setEditing({
                            attendance_id: r.attendance_id,
                            employee_id: r.employee_id,
                            date: logDate,
                            check_in: r.check_in,
                            check_out: r.check_out,
                            notes: r.notes || '',
                          })}
                          >
                            <Pencil size={14} />
                          </button>
                          <button type="button" className="btn-secondary !px-2 !py-1" title="View" onClick={() => setDetailRow(r)}><Eye size={14} /></button>
                        </div>
                    </td>
                  </tr>
                ))}
                {!tableLoading && !(dailyData?.rows || []).length && (
                  <tr><td colSpan={6} className="px-4 py-10 text-center text-slate-500">No records for this date.</td></tr>
                )}
              </tbody>
            </table>
          </div>

          <Pagination
            page={dailyData?.page || 1}
            totalPages={dailyData?.total_pages || 1}
            total={dailyData?.total || 0}
            pageSize={tablePageSize}
            onPageChange={setTablePage}
            onPageSizeChange={(size) => { setTablePageSize(size); setTablePage(1) }}
          />
          <SummaryCards summary={dailyData?.summary} />
          <LegendBar />
        </>
      )}

      {logsView === 'calendar' && (
        <>
          <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 px-4 py-3 dark:border-slate-800">
            <div className="search-input w-44 shrink-0 sm:w-52">
              <Search aria-hidden />
              <input type="search" placeholder="Name, ID" value={calendarSearch} onChange={(e) => setCalendarSearch(e.target.value)} />
            </div>
            <button type="button" className="inline-flex h-9 shrink-0 items-center gap-1 rounded-lg border border-brand-200 bg-brand-50 px-3 text-xs font-semibold text-brand-700" onClick={onExport}>
              <Download size={14} />
              Export
            </button>
            <ToolbarSelect className="w-[88px]" value={year} onChange={(e) => setYear(Number(e.target.value))}>
              {Array.from({ length: 5 }).map((_, i) => {
                const y = dayjs().year() - 2 + i
                return <option key={y} value={y}>{y}</option>
              })}
            </ToolbarSelect>
            <ToolbarSelect className="w-[120px]" value={month} onChange={(e) => setMonth(Number(e.target.value))}>
              {Array.from({ length: 12 }).map((_, i) => <option key={i + 1} value={i + 1}>{dayjs().month(i).format('MMMM')}</option>)}
            </ToolbarSelect>
          </div>

          <div className="overflow-x-auto p-4">
            <div className="min-w-[900px] space-y-1">
              <div className="grid gap-px text-center text-[10px] font-semibold text-slate-500" style={{ gridTemplateColumns: `56px 180px repeat(${daysInMonth}, minmax(28px, 1fr))` }}>
                <div className="text-left">ID</div>
                <div className="text-left">Employee name</div>
                {Array.from({ length: daysInMonth }).map((_, i) => (
                  <div key={i + 1} className="py-1 leading-tight">
                    <div>{i + 1}</div>
                    <div className="text-[9px] font-normal uppercase text-slate-400">{dayjs(`${year}-${month}-${i + 1}`).format('ddd')}</div>
                  </div>
                ))}
              </div>
              {visibleCalendarRows.map((r) => (
                <div
                  key={r.employee_id}
                  className="grid items-center gap-px"
                  style={{ gridTemplateColumns: `56px 180px repeat(${daysInMonth}, minmax(28px, 1fr))` }}
                >
                  <div className="truncate text-xs font-medium text-slate-700 dark:text-slate-300">{r.employee_code}</div>
                  <div className="flex min-w-0 items-center gap-1.5 pr-2">
                    {r.profile_image && !brokenProfiles?.[r.employee_id] ? (
                      <img src={r.profile_image} alt="" className="h-7 w-7 shrink-0 rounded-full object-cover" onError={() => setBrokenProfiles((p) => ({ ...p, [r.employee_id]: true }))} />
                    ) : (
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-100 text-[9px] font-bold text-brand-800">{employeeInitials(r.name)}</div>
                    )}
                    <span className="truncate text-xs font-medium text-slate-900 dark:text-white">{r.name}</span>
                  </div>
                  {Array.from({ length: daysInMonth }).map((_, idx) => {
                    const day = String(idx + 1)
                    const status = r.days?.[day] || 'no_record'
                    return (
                      <div
                        key={day}
                        className={`flex h-7 items-center justify-center rounded text-[9px] font-bold ${cellClass(status)}`}
                        title={`${r.name} · ${dayjs(`${year}-${month}-${day}`).format('D MMM')}: ${cellCode(status, r.days, day)}`}
                      >
                        {cellCode(status, r.days, day)}
                      </div>
                    )
                  })}
                </div>
              ))}
              {visibleCalendarRows.length === 0 && (
                <p className="py-10 text-center text-sm text-slate-500">No employees found.</p>
              )}
            </div>
          </div>

          <Pagination
            page={calendarPage}
            totalPages={calendarTotalPages}
            total={calendarRows.length}
            pageSize={calendarPageSize}
            onPageChange={setCalendarPage}
            onPageSizeChange={(size) => { setCalendarPageSize(size); setCalendarPage(1) }}
          />
          <LegendBar />
        </>
      )}

      {detailRow && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-stone-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-700 dark:bg-slate-900">
            <div className="mb-3 flex items-center justify-between">
              <h4 className="font-semibold text-slate-900 dark:text-white">{detailRow.employee_name}</h4>
              <button type="button" onClick={() => setDetailRow(null)}><X className="h-5 w-5 text-slate-500" /></button>
            </div>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-slate-500">Date</dt><dd>{logDate ? dayjs(logDate).format('DD-MM-YYYY') : '-'}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Status</dt><dd><StatusBadge code={detailRow.status_code} /></dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">In time</dt><dd>{formatTime(detailRow.check_in)}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Out time</dt><dd>{formatTime(detailRow.check_out)}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Department</dt><dd>{detailRow.department || '—'}</dd></div>
              {detailRow.anomaly && detailRow.anomaly !== 'none' && (
                <div className="flex justify-between"><dt className="text-slate-500">Anomaly</dt><dd className="capitalize">{detailRow.anomaly.replace(/_/g, ' ')}</dd></div>
              )}
            </dl>
            {((detailRow.check_in && detailRow.check_in_photo) || (detailRow.check_out && detailRow.check_out_photo)) && (
              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                {detailRow.check_in && detailRow.check_in_photo && (
                  <div className="text-center">
                    <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">Clock-In Face</p>
                    <img
                      src={detailRow.check_in_photo}
                      alt="Clock-in face"
                      className="mx-auto h-24 w-24 rounded-full border-2 border-emerald-500/60 object-cover shadow-sm"
                    />
                  </div>
                )}
                {detailRow.check_out && detailRow.check_out_photo && (
                  <div className="text-center">
                    <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">Clock-Out Face</p>
                    <img
                      src={detailRow.check_out_photo}
                      alt="Clock-out face"
                      className="mx-auto h-24 w-24 rounded-full border-2 border-sky-500/60 object-cover shadow-sm"
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {editing && (
        <EditLogModal 
          editing={editing} 
          onClose={() => setEditing(null)} 
          onSave={saveEdit} 
        />
      )}
    </div>
  )
}
