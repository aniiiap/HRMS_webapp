export const COMPANY_PAGES = [
  { key: 'dashboard', label: 'Overview', group: 'General', to: '/dashboard', roles: null },
  { key: 'payroll', label: 'Payroll', group: 'General', to: '/payroll', roles: ['admin', 'hr', 'employee', 'manager'] },
  { key: 'employees', label: 'Employees', group: 'General', to: '/employees', roles: ['admin', 'hr'] },
  { key: 'attendance', label: 'Attendance', group: 'General', to: '/attendance', roles: null },
  { key: 'announcements', label: 'Announcements', group: 'General', to: '/announcements', roles: ['admin', 'hr', 'employee'] },
  { key: 'leaves', label: 'Leaves', group: 'General', to: '/leaves', roles: null },
  { key: 'letters', label: 'Document Center', group: 'General', to: '/letters', roles: ['admin', 'hr'] },
  { key: 'holidays', label: 'Holiday Calendar', group: 'Management', to: '/holidays', roles: null },
  { key: 'expenses', label: 'Expenses', group: 'Management', to: '/expenses', roles: ['admin', 'hr', 'employee', 'manager'] },
  { key: 'resignation', label: 'Resignation', group: 'Management', to: '/resignation', roles: ['admin', 'hr', 'employee', 'manager'] },
  { key: 'helpdesk', label: 'Helpdesk', group: 'Management', to: '/helpdesk', roles: null },
  { key: 'platform-support', label: 'Platform Support', group: 'Management', to: '/platform-support', roles: ['admin', 'hr', 'owner'] },
  { key: 'expenses-approvals', label: 'Expense Approvals', group: 'Management', to: '/expenses/approvals', roles: ['admin', 'hr'] },
  { key: 'organizations', label: 'Organizations', group: 'Management', to: '/organizations', roles: ['admin', 'hr'] },
  { key: 'reports', label: 'Reports', group: 'Management', to: '/reports', roles: ['admin', 'hr'] },
  { key: 'assets', label: 'Assets', group: 'Management', to: '/assets', roles: ['admin', 'hr'] },
]

export const ALL_PAGE_KEYS = COMPANY_PAGES.map((p) => p.key)

/**
 * Returns true if the user's organization allows access to `pageKey`.
 * When `user.allowed_pages` is null/undefined (e.g. trial/starter/growth or existing
 * companies without custom page restrictions), all pages are allowed.
 */
export function isPageAllowed(user, pageKey) {
  if (!user) return false
  if (user.allowed_pages == null) return true
  if (!Array.isArray(user.allowed_pages)) return true
  return user.allowed_pages.includes(pageKey)
}

/**
 * Returns the first accessible route path for a company user, falling back to /profile.
 */
export function getFirstAllowedRoute(user) {
  if (!user) return '/login'
  for (const page of COMPANY_PAGES) {
    if (page.roles && !page.roles.includes(user.role)) continue
    if (page.key === 'organizations' && user.is_superuser) continue
    if (isPageAllowed(user, page.key)) {
      return page.to
    }
  }
  return '/profile'
}
