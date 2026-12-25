import {
  Bell,
  Briefcase,
  Calendar,
  Building2,
  CalendarDays,
  FileBarChart2,
  IndianRupee,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  Moon,
  Settings,
  Sun,
  Users,
  FileText,
  Receipt,
  Laptop,
  X,
  Inbox,
  LifeBuoy
} from 'lucide-react'
import dayjs from 'dayjs'
import { Suspense, useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { api } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { isPageAllowed } from '../constants/pages'
import useAnnouncementPopup from '../hooks/useAnnouncementPopup'
import AnnouncementPopup from './AnnouncementPopup'
import GlobalSearch from './GlobalSearch'
import RoutePageFallback from './RoutePageFallback'

const allGeneral = [
  { pageKey: 'dashboard', to: '/dashboard', label: 'Overview', icon: LayoutDashboard, iconFx: 'icon-fx-bounce' },
  { pageKey: 'payroll', to: '/payroll', label: 'Payroll', employeeLabel: 'Payslips', icon: IndianRupee, iconFx: 'icon-fx-swing' },
  { pageKey: 'employees', to: '/employees', label: 'Employees', icon: Users, iconFx: 'icon-fx-pop' },
  { pageKey: 'attendance', to: '/attendance', label: 'Attendance', icon: CalendarDays, iconFx: 'icon-fx-nudge' },
  { pageKey: 'announcements', to: '/announcements', label: 'Announcements', icon: Megaphone, iconFx: 'icon-fx-rise' },
  { pageKey: 'leaves', to: '/leaves', label: 'Leaves', icon: Briefcase, iconFx: 'icon-fx-tilt' },
  { pageKey: 'letters', to: '/letters', label: 'Document Center', icon: FileText, iconFx: 'icon-fx-tilt' },
]

const allMore = [
  { pageKey: 'holidays', to: '/holidays', label: 'Holiday Calendar', icon: Calendar, iconFx: 'icon-fx-pop' },
  { pageKey: 'expenses', to: '/expenses', label: 'Expenses', icon: Receipt, iconFx: 'icon-fx-rise' },
  { pageKey: 'resignation', to: '/resignation', label: 'Resignation', icon: FileText, iconFx: 'icon-fx-rise' },
  { pageKey: 'helpdesk', to: '/helpdesk', label: 'Helpdesk', icon: LifeBuoy, iconFx: 'icon-fx-pop' },
  { pageKey: 'platform-support', to: '/platform-support', label: 'Platform Support', icon: LifeBuoy, iconFx: 'icon-fx-pop' },
  { pageKey: 'expenses-approvals', to: '/expenses/approvals', label: 'Expense Approvals', icon: Receipt, iconFx: 'icon-fx-rise' },
  { pageKey: 'organizations', to: '/organizations', label: 'Organizations', icon: Building2, iconFx: 'icon-fx-pop' },
  { pageKey: 'reports', to: '/reports', label: 'Reports', icon: FileBarChart2, iconFx: 'icon-fx-rise' },
  { pageKey: 'assets', to: '/assets', label: 'Assets', icon: Laptop, iconFx: 'icon-fx-nudge' },

]

export default function Layout() {
  const { user, logout } = useAuth()
  const { theme, toggle } = useTheme()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [notifications, setNotifications] = useState([])
  const [notifLoading, setNotifLoading] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)
  const { announcement: announcementModal, dismiss: dismissAnnouncementModal } = useAnnouncementPopup(user?.id)
  const notifRef = useRef(null)

  const initials =
    `${user?.first_name?.[0] ?? ''}${user?.last_name?.[0] ?? ''}`.trim() ||
    user?.email?.[0]?.toUpperCase() ||
    '?'
  const displayName =
    `${user?.first_name || ''} ${user?.last_name || ''}`.trim() ||
    user?.email?.split('@')?.[0] ||
    (user?.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : 'Account')
  const canViewPayrollAdmin = ['admin', 'hr'].includes(user?.role)
  const canViewReports = ['admin', 'hr'].includes(user?.role)
  const general = allGeneral.map((item) => {
    if (item.to === '/letters' && !['admin', 'hr'].includes(user?.role)) {
      return { ...item, to: `/profile?tab=documents`, label: 'My Documents' }
    }
    return item
  }).filter((item) => {
    if (!isPageAllowed(user, item.pageKey)) return false
    if (item.to === '/employees') return ['admin', 'hr'].includes(user?.role)
    if (item.to === '/letters') return ['admin', 'hr'].includes(user?.role)
    if (item.to === '/announcements') return ['admin', 'hr', 'employee'].includes(user?.role)
    if (item.to === '/payroll') return ['admin', 'hr', 'employee', 'manager'].includes(user?.role)
    return true
  })
  const more = allMore.filter((item) => {
    if (!isPageAllowed(user, item.pageKey)) return false
    if (item.to === '/organizations') return canViewPayrollAdmin && !user?.is_superuser
    if (item.to === '/reports') return canViewReports
    if (item.to === '/expenses/approvals') return ['admin', 'hr'].includes(user?.role)
    if (item.to === '/platform-support') return user?.is_superuser || ['admin', 'hr', 'owner'].includes(user?.role)
    if (item.to === '/expenses') return ['admin', 'hr', 'employee', 'manager'].includes(user?.role)
    if (item.to === '/assets') return ['admin', 'hr'].includes(user?.role)

    return true
  })

  async function loadNotifications({ silent = false } = {}) {
    if (!silent) setNotifLoading(true)
    try {
      const { data } = await api.get('/api/notifications/')
      const rows = Array.isArray(data) ? data : data.results || []
      setUnreadCount(rows.length)
      setNotifications(
        rows.slice(0, 12).map((n) => ({
          id: n.id,
          title: n.title,
          subtitle: n.message,
          type: n.type,
          created_at: n.created_at,
        })),
      )
      return rows
    } catch {
      setUnreadCount(0)
      setNotifications([])
      return []
    } finally {
      if (!silent) setNotifLoading(false)
    }
  }

  useEffect(() => {
    if (!notifOpen) return
    const onDocClick = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false)
      }
    }
    document.addEventListener('mousedown', onDocClick)
    return () => document.removeEventListener('mousedown', onDocClick)
  }, [notifOpen])

  useEffect(() => {
    if (!user?.id) {
      setUnreadCount(0)
      return
    }
    void loadNotifications()
  }, [user?.id])

  const linkClass = ({ isActive }) =>
    `group flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[12.5px] transition-all duration-150 ${
      isActive
        ? 'bg-brand-600 font-semibold text-white shadow-sm shadow-brand-600/20 dark:bg-brand-500 dark:text-white'
        : 'font-medium text-slate-600 hover:bg-slate-100/90 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
    }`

  const Sidebar = (
    <div className="flex h-full min-h-0 flex-col border-r border-slate-200/80 bg-white dark:border-slate-800/80 dark:bg-slate-950">
      {/* Brand Header (Matches Top Navbar 64px height) */}
      <div className="flex h-16 shrink-0 items-center border-b border-slate-200/80 px-3.5 pr-11 dark:border-slate-800/80 md:pr-3.5">
        <NavLink to="/dashboard" onClick={() => setMobileOpen(false)} className="flex min-w-0 items-center">
          <img
            src="/Sw%20logo/globalworkspherelogo.png"
            alt="GlobalWorkSphere"
            className="block h-8 w-auto max-w-full object-contain dark:brightness-0 dark:invert sm:h-9 md:h-10"
          />
        </NavLink>
      </div>

      {/* Navigation (Compact so items fit cleanly; ultra-thin scrollbar only if viewport is short) */}
      <nav className="min-h-0 flex-1 space-y-3.5 overflow-y-auto overscroll-contain px-2.5 py-3 [scrollbar-width:thin] [scrollbar-color:rgba(148,163,184,0.3)_transparent] [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-200/80 dark:[&::-webkit-scrollbar-thumb]:bg-slate-800">
        {general.length > 0 && (
          <div>
            <p className="mb-1 px-2.5 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">
              General
            </p>
            <div className="space-y-0.5">
              {general.map((item) => (
                <NavLink key={item.to} to={item.to} className={linkClass} onClick={() => setMobileOpen(false)}>
                  {({ isActive }) => (
                    <>
                      <span
                        className={`inline-flex shrink-0 ${item.iconFx} ${
                          isActive
                            ? 'text-white'
                            : 'text-slate-400 group-hover:text-slate-700 dark:text-slate-500 dark:group-hover:text-slate-200'
                        }`}
                      >
                        <item.icon size={16} strokeWidth={2} />
                      </span>
                      <span className="truncate">
                        {['employee', 'manager'].includes(user?.role) && item.employeeLabel ? item.employeeLabel : item.label}
                      </span>
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        )}
        {more.length > 0 && (
          <div>
            <p className="mb-1 px-2.5 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">
              Management
            </p>
            <div className="space-y-0.5">
              {more.map((item) => (
                <NavLink key={item.to} to={item.to} className={linkClass} onClick={() => setMobileOpen(false)}>
                  {({ isActive }) => (
                    <>
                      <span
                        className={`inline-flex shrink-0 ${item.iconFx} ${
                          isActive
                            ? 'text-white'
                            : 'text-slate-400 group-hover:text-slate-700 dark:text-slate-500 dark:group-hover:text-slate-200'
                        }`}
                      >
                        <item.icon size={16} strokeWidth={2} />
                      </span>
                      <span className="truncate">
                        {['employee', 'manager'].includes(user?.role) && item.employeeLabel ? item.employeeLabel : item.label}
                      </span>
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        )}
      </nav>

      {/* Compact Footer: Mobile Theme Toggle + User Strip & Sign Out */}
      <div className="shrink-0 space-y-2 border-t border-slate-100 bg-slate-50/70 p-2.5 dark:border-slate-800/80 dark:bg-slate-900/50">
        <button
          type="button"
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 md:hidden"
          onClick={toggle}
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
          {theme === 'dark' ? 'Light mode' : 'Dark mode'}
        </button>

        <div className="flex items-center justify-between gap-2 rounded-xl bg-white p-1.5 pl-2 ring-1 ring-slate-200/80 dark:bg-slate-900 dark:ring-slate-800">
          <div className="flex min-w-0 items-center gap-2">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-[11px] font-bold text-brand-700 dark:bg-brand-950/70 dark:text-brand-300">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">{displayName}</p>
              <p className="truncate text-[10px] font-medium capitalize text-slate-500 dark:text-slate-400">
                {user?.role || 'Member'}
              </p>
            </div>
          </div>
          <button
            type="button"
            title="Sign out"
            aria-label="Sign out"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:text-slate-500 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
            onClick={async () => {
              await logout()
              navigate('/', { replace: true })
            }}
          >
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="flex h-[100dvh] max-h-[100dvh] flex-col overflow-hidden bg-surface text-stone-800 dark:bg-stone-950 dark:text-stone-100">
      <AnnouncementPopup
        announcement={announcementModal}
        onDismiss={async (item) => {
          await dismissAnnouncementModal(item)
          await loadNotifications({ silent: true })
        }}
      />

      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-[90] bg-slate-900/60 backdrop-blur-sm transition-opacity md:hidden dark:bg-black/60"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <div className="flex min-h-0 flex-1">
        {/* Sidebar */}
        <aside
          className={`
            fixed inset-y-0 left-0 z-[100] flex w-64 flex-col bg-white shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] dark:bg-slate-950 md:static md:z-auto md:w-[220px] md:translate-x-0 md:shadow-none
            ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
          `}
        >
          {Sidebar}
          <button
            type="button"
            className="absolute right-3 top-4 rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 md:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <X size={22} />
          </button>
        </aside>

        <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          <header className="relative z-[80] flex h-16 shrink-0 items-center gap-3 border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-xl dark:border-slate-800/80 dark:bg-slate-950/90 md:gap-4 md:px-6 lg:px-8">
            <button
              type="button"
              className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 md:hidden"
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={22} />
            </button>

            <GlobalSearch />

            <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-1.5">
              <button
                type="button"
                className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/80 dark:hover:text-slate-100"
                onClick={toggle}
                aria-label="Toggle theme"
              >
                {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
              </button>
              <div className="relative" ref={notifRef}>
              <button
                type="button"
                className="relative rounded-xl p-2.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                onClick={async () => {
                  const next = !notifOpen
                  setNotifOpen(next)
                  if (next) await loadNotifications()
                }}
              >
                <Bell size={20} className={unreadCount > 0 ? "animate-ring text-brand-600 dark:text-brand-400" : ""} />
                {unreadCount > 0 && (
                  <>
                    <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-brand-500 animate-ping opacity-75" />
                    <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-brand-500 ring-2 ring-white dark:ring-slate-950" />
                  </>
                )}
              </button>
              {notifOpen && (
                <div className="fixed inset-x-4 top-[70px] sm:inset-x-auto sm:absolute sm:right-0 sm:top-full z-[120] mt-2 sm:w-[330px] rounded-2xl border border-slate-200 bg-white p-3 shadow-2xl dark:border-slate-700 dark:bg-slate-900">
                  <div className="mb-2 flex items-center justify-between">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">Notifications</p>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        className="text-xs text-slate-500 hover:text-slate-700 dark:text-slate-400"
                        onClick={async () => {
                          await api.post('/api/notifications/mark-all-read/')
                          setUnreadCount(0)
                          setNotifications([])
                        }}
                      >
                        Clear
                      </button>
                      <button
                        type="button"
                        className="text-xs text-slate-500 hover:text-slate-700 dark:text-slate-400"
                        onClick={() => setNotifOpen(false)}
                      >
                        Close
                      </button>
                    </div>
                  </div>
                  {notifLoading && <p className="p-2 text-xs text-slate-500 dark:text-slate-400">Loading...</p>}
                  {!notifLoading && notifications.length === 0 && (
                    <p className="p-2 text-xs text-slate-500 dark:text-slate-400">No new notifications.</p>
                  )}
                  <ul className="max-h-72 space-y-2 overflow-y-auto">
                    {notifications.map((n) => (
                      <li
                        key={n.id}
                        className="cursor-pointer rounded-xl border border-slate-100 bg-slate-50 p-2.5 transition hover:border-brand-200 hover:bg-brand-50/40 dark:border-slate-700 dark:bg-slate-800/60"
                        onClick={() => {
                          const t = String(n.type || '').toLowerCase()
                          if (t.startsWith('helpdesk_')) {
                            navigate(`/helpdesk/${t.split('_')[1]}`)
                          } else if (t.startsWith('platform_')) {
                            navigate(`/platform-support/${t.split('_')[1]}`)
                          } else if (t.includes('announcement')) {
                            navigate('/announcements')
                          } else if (t.includes('attendance')) {
                            navigate('/attendance')
                          } else if (t.includes('leave')) {
                            navigate('/leaves')
                          } else if (t.includes('payroll')) {
                            navigate('/payroll')
                          } else if (t.includes('report')) {
                            navigate('/reports')
                          } else if (t.includes('audit')) {

                          } else if (t === 'helpdesk') {
                            navigate('/helpdesk')
                          } else {
                            navigate('/announcements')
                          }
                          setNotifOpen(false)
                        }}
                      >
                        <p className="text-xs font-semibold text-slate-900 dark:text-white">{n.title}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{n.subtitle}</p>
                        {n.created_at && <p className="mt-1 text-[10px] text-slate-400 dark:text-slate-500">{dayjs(n.created_at).format('DD-MM-YYYY, HH:mm')}</p>}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              </div>
              <button
                type="button"
                className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/80 dark:hover:text-slate-100"
                onClick={() => {
                  navigate('/profile')
                }}
                aria-label="Profile settings"
              >
                <Settings size={18} />
              </button>
              <div className="mx-1 hidden h-5 w-px bg-slate-200 dark:bg-slate-800 sm:block" />
              <button
                type="button"
                onClick={() => navigate('/profile')}
                className="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 py-1 pl-1 pr-2.5 text-left transition-colors hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800"
              >
                {user?.profile_image ? (
                  <img
                    src={user.profile_image}
                    alt="Profile"
                    className="h-7 w-7 shrink-0 rounded-lg border border-slate-200/70 bg-white object-cover dark:border-slate-700"
                  />
                ) : (
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 text-[11px] font-bold text-white shadow-sm">
                    {initials}
                  </div>
                )}
                <div className="hidden min-w-0 sm:block">
                  <p className="max-w-[140px] truncate text-xs font-semibold leading-tight text-slate-900 dark:text-white">{displayName}</p>
                  <p className="text-[10px] capitalize leading-tight text-slate-500 dark:text-slate-400">{user?.role}</p>
                </div>
              </button>
            </div>
          </header>

          <section className="relative z-0 min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-y-contain bg-mesh-light scrollbar-thin dark:bg-mesh-dark">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-brand-500/[0.04] to-transparent dark:from-brand-400/[0.06]" aria-hidden />
            <div className="relative mx-auto w-full max-w-[1600px] motion-safe:animate-fade-up px-4 py-5 md:px-6 md:py-6 lg:px-8 lg:py-7">
              {!user?.is_superuser && user?.organization_plan === 'trial' && user?.trial_ends_at && (() => {
                const msLeft = new Date(user.trial_ends_at).getTime() - Date.now()
                if (msLeft <= 0) return null
                const hrsTotal = Math.floor(msLeft / (1000 * 60 * 60))
                const daysLeft = Math.floor(hrsTotal / 24)
                const hrsLeft = hrsTotal % 24
                return (
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50/90 px-4 py-2.5 text-xs font-medium text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200">
                    <span>
                      <strong>Free Trial Active:</strong> {daysLeft > 0 ? `${daysLeft}d ` : ''}{hrsLeft}h remaining (expires {new Date(user.trial_ends_at).toLocaleString()})
                    </span>
                    <NavLink
                      to="/pricing"
                      className="font-bold text-amber-800 underline hover:text-amber-950 dark:text-amber-300"
                    >
                      Upgrade Plan →
                    </NavLink>
                  </div>
                )
              })()}
              <Suspense fallback={<RoutePageFallback />}>
                <Outlet />
              </Suspense>
            </div>
          </section>
        </main>
      </div>
    </div>
  )
}
