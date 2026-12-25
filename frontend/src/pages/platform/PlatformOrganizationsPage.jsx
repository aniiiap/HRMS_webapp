import { useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  Building2,
  Mail,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { api, messageFromError } from '../../api/client'
import StatusBadge from '../../components/ui/StatusBadge'
import { ALL_PAGE_KEYS, COMPANY_PAGES } from '../../constants/pages'
import { useConfirm } from '../../context/ConfirmContext'

const PLANS = [
  { value: 'trial', label: 'Trial' },
  { value: 'starter', label: 'Starter' },
  { value: 'growth', label: 'Growth' },
  { value: 'enterprise', label: 'Custom (Enterprise)' },
]

const PAGE_GROUPS = ['General', 'Management']

function planLabel(plan) {
  const found = PLANS.find((p) => p.value === plan)
  return found ? found.label : plan
}

function PageAccessChecklist({ selectedPages, onChange }) {
  const selectedSet = new Set(selectedPages)

  function togglePage(key) {
    if (selectedSet.has(key)) {
      onChange(selectedPages.filter((k) => k !== key))
    } else {
      onChange([...selectedPages, key])
    }
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-700 dark:bg-slate-900/50">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="text-brand-600" size={18} />
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            Page Access ({selectedPages.length}/{ALL_PAGE_KEYS.length} enabled)
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs font-semibold">
          <button
            type="button"
            className="text-brand-600 hover:underline dark:text-brand-400"
            onClick={() => onChange(ALL_PAGE_KEYS)}
          >
            Select all
          </button>
          <button
            type="button"
            className="text-slate-500 hover:underline dark:text-slate-400"
            onClick={() => onChange([])}
          >
            Deselect all
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {PAGE_GROUPS.map((group) => {
          const items = COMPANY_PAGES.filter((p) => p.group === group)
          return (
            <div key={group}>
              <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                {group}
              </p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
                {items.map((page) => (
                  <label
                    key={page.key}
                    className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 transition hover:border-brand-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    <input
                      type="checkbox"
                      className="rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                      checked={selectedSet.has(page.key)}
                      onChange={() => togglePage(page.key)}
                    />
                    <span className="truncate">{page.label}</span>
                  </label>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

const emptyForm = {
  name: '',
  legal_name: '',
  contact_email: '',
  admin_email: '',
  admin_first_name: '',
  admin_last_name: '',
  plan: 'trial',
  allowed_pages: ALL_PAGE_KEYS,
  biometric_integration_enabled: false,
  is_active: true,
  send_invite: true,
}

export default function PlatformOrganizationsPage() {
  const confirm = useConfirm()
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [search, setSearch] = useState('')
  const [planFilter, setPlanFilter] = useState('all')

  const [form, setForm] = useState(emptyForm)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [confirmName, setConfirmName] = useState('')
  const [resendingId, setResendingId] = useState(null)

  const [editTarget, setEditTarget] = useState(null)
  const [editForm, setEditForm] = useState({
    name: '',
    legal_name: '',
    contact_email: '',
    plan: 'trial',
    allowed_pages: ALL_PAGE_KEYS,
    biometric_integration_enabled: false,
  })
  const [savingEdit, setSavingEdit] = useState(false)

  async function load() {
    setLoading(true)
    setLoadError('')
    try {
      const { data } = await api.get('/api/platform/organizations/')
      setRows(Array.isArray(data) ? data : data.results || [])
    } catch (err) {
      const msg = messageFromError(err)
      setLoadError(msg)
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase()
    return rows.filter((o) => {
      if (planFilter !== 'all' && o.plan !== planFilter) return false
      if (!q) return true
      return (
        (o.name || '').toLowerCase().includes(q) ||
        (o.slug || '').toLowerCase().includes(q) ||
        (o.legal_name || '').toLowerCase().includes(q) ||
        (o.contact_email || '').toLowerCase().includes(q)
      )
    })
  }, [rows, search, planFilter])

  async function createOrg(e) {
    e.preventDefault()
    const adminEmail = form.admin_email.trim() || form.contact_email.trim()
    if (form.send_invite && !adminEmail) {
      toast.error('Enter admin email or contact email to send the signup invite.')
      return
    }
    try {
      const payload = {
        name: form.name,
        legal_name: form.legal_name,
        contact_email: form.contact_email,
        plan: form.plan,
        biometric_integration_enabled: !!form.biometric_integration_enabled,
        is_active: form.is_active,
        send_invite: form.send_invite,
      }
      if (['enterprise', 'trial'].includes(form.plan)) {
        payload.allowed_pages = form.allowed_pages
      }
      if (form.admin_email.trim()) payload.admin_email = form.admin_email.trim()
      if (form.admin_first_name.trim()) payload.admin_first_name = form.admin_first_name.trim()
      if (form.admin_last_name.trim()) payload.admin_last_name = form.admin_last_name.trim()

      const { data } = await api.post('/api/platform/organizations/', payload)
      const invite = data.admin_invite
      if (invite?.invite_sent) {
        toast.success(`Company created. Signup invite sent to ${invite.email}.`)
      } else if (invite) {
        toast.success(`Company created. Admin account created but email failed: ${invite.detail || 'check Resend config'}.`)
      } else {
        toast.success('Organization created.')
      }
      setForm(emptyForm)
      await load()
    } catch (err) {
      toast.error(messageFromError(err))
    }
  }

  function openEditModal(org) {
    setEditTarget(org)
    setEditForm({
      name: org.name || '',
      legal_name: org.legal_name || '',
      contact_email: org.contact_email || '',
      plan: org.plan || 'trial',
      trial_ends_at: org.trial_ends_at ? new Date(org.trial_ends_at).toISOString().slice(0, 16) : '',
      allowed_pages: Array.isArray(org.allowed_pages) ? org.allowed_pages : ALL_PAGE_KEYS,
      biometric_integration_enabled: !!org.biometric_integration_enabled,
    })
  }

  async function saveEditOrg(e) {
    e.preventDefault()
    if (!editTarget) return
    if (!editForm.name.trim()) {
      toast.error('Company name is required.')
      return
    }
    setSavingEdit(true)
    try {
      const payload = {
        name: editForm.name.trim(),
        legal_name: editForm.legal_name.trim(),
        contact_email: editForm.contact_email.trim(),
        plan: editForm.plan,
        biometric_integration_enabled: !!editForm.biometric_integration_enabled,
      }
      if (editForm.plan === 'trial') {
        payload.trial_ends_at = editForm.trial_ends_at ? new Date(editForm.trial_ends_at).toISOString() : null
      } else {
        payload.trial_ends_at = null
      }
      if (['enterprise', 'trial'].includes(editForm.plan)) {
        const hadLegacyAllPages = editTarget.plan === editForm.plan && editTarget.allowed_pages == null
        const allSelected =
          editForm.allowed_pages.length === ALL_PAGE_KEYS.length &&
          ALL_PAGE_KEYS.every((k) => editForm.allowed_pages.includes(k))
        // Preserve null for legacy companies unless pages were explicitly restricted
        payload.allowed_pages = hadLegacyAllPages && allSelected ? null : editForm.allowed_pages
      } else {
        payload.allowed_pages = null
      }

      await api.patch(`/api/platform/organizations/${editTarget.id}/`, payload)
      toast.success(`Updated ${editForm.name.trim()}.`)
      setEditTarget(null)
      await load()
    } catch (err) {
      toast.error(messageFromError(err))
    } finally {
      setSavingEdit(false)
    }
  }

  async function toggleSelfService(org) {
    try {
      const val = org.profile_self_service_enabled === false
      await api.patch(`/api/platform/organizations/${org.id}/`, { profile_self_service_enabled: val })
      setRows(rows.map((r) => (r.id === org.id ? { ...r, profile_self_service_enabled: val } : r)))
      toast.success(`${org.name} self-service ${val ? 'enabled' : 'disabled'}`)
    } catch {
      toast.error('Failed to update setting')
    }
  }

  async function toggleActive(org) {
    try {
      await api.post(`/api/platform/organizations/${org.id}/set-active/`, { is_active: !org.is_active })
      toast.success(org.is_active ? 'Organization deactivated.' : 'Organization activated.')
      await load()
    } catch (err) {
      toast.error(messageFromError(err))
    }
  }

  async function resendInvite(org) {
    setResendingId(org.id)
    try {
      const { data } = await api.post(`/api/platform/organizations/${org.id}/resend-admin-invite/`, {})
      toast.success(data.invite_sent ? `Invite resent to ${data.email}.` : data.message || 'Invite created; email may have failed.')
    } catch (err) {
      toast.error(messageFromError(err))
    } finally {
      setResendingId(null)
    }
  }

  async function deleteOrg() {
    if (!deleteTarget) return
    const hasEmployees = (deleteTarget.employee_count ?? 0) > 0
    if (hasEmployees && confirmName.trim() !== deleteTarget.name) {
      toast.error('Type the exact company name to confirm permanent deletion.')
      return
    }
    if (!hasEmployees) {
      const ok = await confirm({
        title: 'Delete organization?',
        message: `Delete "${deleteTarget.name}" permanently? This cannot be undone.`,
        confirmLabel: 'Delete',
        destructive: true,
      })
      if (!ok) return
    }

    try {
      const params = hasEmployees ? { force: 'true' } : {}
      await api.delete(`/api/platform/organizations/${deleteTarget.id}/`, {
        params,
        data: hasEmployees ? { confirm_name: confirmName.trim() } : {},
      })
      toast.success('Organization deleted.')
      setDeleteTarget(null)
      setConfirmName('')
      await load()
    } catch (err) {
      toast.error(messageFromError(err))
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Organizations</h2>
        <p className="mt-1 text-sm text-slate-500">
          Create a company and email its admin a signup link, or edit existing companies, plans, and page access.
        </p>
      </div>

      <form onSubmit={createOrg} className="card space-y-4 p-5">
        <div className="flex items-center gap-2">
          <Building2 className="text-brand-600" size={20} />
          <h3 className="font-semibold">New organization + admin invite</h3>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            required
            className="rounded-lg border px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900"
            placeholder="Company name *"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <input
            className="rounded-lg border px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900"
            placeholder="Legal name"
            value={form.legal_name}
            onChange={(e) => setForm({ ...form, legal_name: e.target.value })}
          />
          <input
            type="email"
            className="rounded-lg border px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900"
            placeholder="Contact email"
            value={form.contact_email}
            onChange={(e) => setForm({ ...form, contact_email: e.target.value })}
          />
          <select
            className="rounded-lg border px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900"
            value={form.plan}
            onChange={(e) => {
              const nextPlan = e.target.value
              setForm({
                ...form,
                plan: nextPlan,
                allowed_pages: ['enterprise', 'trial'].includes(nextPlan) ? (form.allowed_pages || ALL_PAGE_KEYS) : ALL_PAGE_KEYS,
              })
            }}
          >
            {PLANS.map((p) => (
              <option key={p.value} value={p.value}>{p.label}</option>
            ))}
          </select>
        </div>

        {['enterprise', 'trial'].includes(form.plan) && (
          <PageAccessChecklist
            selectedPages={form.allowed_pages || ALL_PAGE_KEYS}
            onChange={(nextPages) => setForm({ ...form, allowed_pages: nextPages })}
          />
        )}

        <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900/50">
          <input
            type="checkbox"
            checked={!!form.biometric_integration_enabled}
            onChange={(e) => setForm({ ...form, biometric_integration_enabled: e.target.checked })}
            className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
          />
          <div>
            <span className="font-medium text-slate-800 dark:text-slate-100">Enable Biometric Hardware Integration</span>
            <p className="text-xs text-slate-500 dark:text-slate-400">Allows this organization to connect Realtime T-60 / ADMS biometric devices and assign device PINs.</p>
          </div>
        </label>

        <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-700 dark:bg-slate-900/50">
          <div className="mb-3 flex items-center gap-2">
            <UserPlus className="text-brand-600" size={18} />
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">Organization admin (signup email)</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="email"
              className="rounded-lg border px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900"
              placeholder="Admin email (or uses contact email)"
              value={form.admin_email}
              onChange={(e) => setForm({ ...form, admin_email: e.target.value })}
            />
            <input
              className="rounded-lg border px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900"
              placeholder="Admin first name"
              value={form.admin_first_name}
              onChange={(e) => setForm({ ...form, admin_first_name: e.target.value })}
            />
            <input
              className="rounded-lg border px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900"
              placeholder="Admin last name"
              value={form.admin_last_name}
              onChange={(e) => setForm({ ...form, admin_last_name: e.target.value })}
            />
          </div>
          <label className="mt-3 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
            <input
              type="checkbox"
              checked={form.send_invite}
              onChange={(e) => setForm({ ...form, send_invite: e.target.checked })}
            />
            Send signup link by email (activate account → login to admin dashboard)
          </label>
        </div>

        <button type="submit" className="btn-primary inline-flex items-center gap-2">
          <Plus size={16} />
          Create company & send invite
        </button>
      </form>

      <div className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">All Companies</h3>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {filteredRows.length}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search company, slug, email…"
                className="w-56 rounded-lg border border-slate-200 py-1.5 pl-8 pr-3 text-sm dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
            <select
              value={planFilter}
              onChange={(e) => setPlanFilter(e.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="all">All Plans</option>
              {PLANS.map((p) => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => void load()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
              Refresh
            </button>
          </div>
        </div>

        {loadError && (
          <div className="flex items-center justify-between gap-3 border-b border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-900/20 dark:text-red-300">
            <div className="flex items-center gap-2">
              <AlertCircle size={16} />
              <span>Failed to load organizations: {loadError}</span>
            </div>
            <button type="button" onClick={() => void load()} className="font-semibold underline">
              Retry
            </button>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-left dark:bg-slate-800">
              <tr>
                <th className="px-4 py-3 font-semibold text-slate-600 dark:text-slate-300">Company</th>
                <th className="px-4 py-3 font-semibold text-slate-600 dark:text-slate-300">Plan</th>
                <th className="px-4 py-3 font-semibold text-slate-600 dark:text-slate-300">Employees</th>
                <th className="px-4 py-3 font-semibold text-slate-600 dark:text-slate-300">Admins</th>
                <th className="px-4 py-3 font-semibold text-slate-600 dark:text-slate-300">Status</th>
                <th className="px-4 py-3 font-semibold text-slate-600 dark:text-slate-300">Self-Service</th>
                <th className="px-4 py-3 text-right font-semibold text-slate-600 dark:text-slate-300">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && rows.length === 0 && (
                <tr>
                  <td colSpan="7" className="px-4 py-10 text-center text-sm text-slate-500">
                    Loading organizations…
                  </td>
                </tr>
              )}
              {!loading && filteredRows.length === 0 && (
                <tr>
                  <td colSpan="7" className="px-4 py-10 text-center text-sm text-slate-500">
                    {rows.length === 0 ? 'No organizations found.' : 'No organizations match your search filter.'}
                  </td>
                </tr>
              )}
              {filteredRows.map((o) => (
                <tr key={o.id} className="border-t border-slate-100 hover:bg-slate-50/70 dark:border-slate-800 dark:hover:bg-slate-800/30">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900 dark:text-white">{o.name}</p>
                    <p className="font-mono text-xs text-slate-500">{o.slug}</p>
                    {o.contact_email && <p className="text-xs text-slate-500">{o.contact_email}</p>}
                    {o.contact_phone && <p className="text-xs text-slate-400">{o.contact_phone}</p>}
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center rounded-full border border-indigo-100 bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 dark:border-indigo-800/50 dark:bg-indigo-900/30 dark:text-indigo-300">
                      {planLabel(o.plan)}
                    </span>
                    {['enterprise', 'trial'].includes(o.plan) && Array.isArray(o.allowed_pages) && (
                      <p className="mt-1 text-xs text-slate-500">
                        {o.allowed_pages.length}/{ALL_PAGE_KEYS.length} pages
                      </p>
                    )}
                    {o.plan === 'trial' && o.trial_ends_at && (
                      <p className={`mt-1 text-xs font-medium ${o.is_trial_expired ? 'text-red-600 dark:text-red-400' : 'text-amber-600 dark:text-amber-400'}`}>
                        {o.is_trial_expired ? 'Expired: ' : 'Ends: '}
                        {new Date(o.trial_ends_at).toLocaleDateString()}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3">{o.employee_count ?? 0}</td>
                  <td className="px-4 py-3">
                    {o.admin_count ?? 0}
                    {(o.pending_admin_count ?? 0) > 0 && (
                      <span className="ml-1 text-xs text-amber-600">({o.pending_admin_count} pending)</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={o.is_active ? 'approved' : 'rejected'} label={o.is_active ? 'Active' : 'Inactive'} />
                  </td>
                  <td className="px-4 py-3">
                    <label className="relative inline-flex cursor-pointer items-center">
                      <input type="checkbox" className="peer sr-only" checked={o.profile_self_service_enabled !== false} onChange={() => toggleSelfService(o)} />
                      <div className="peer h-5 w-9 rounded-full bg-slate-200 after:absolute after:left-[2px] after:top-[2px] after:h-4 after:w-4 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:bg-brand-600 peer-checked:after:translate-x-full peer-checked:after:border-white peer-focus:outline-none dark:border-gray-600 dark:bg-slate-700"></div>
                    </label>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center justify-end gap-2">
                      <button
                        type="button"
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-brand-300 hover:text-brand-600 dark:border-slate-700 dark:text-slate-200 dark:hover:text-brand-400"
                        onClick={() => openEditModal(o)}
                      >
                        <Pencil size={13} />
                        Edit
                      </button>
                      <button
                        type="button"
                        className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-brand-600 hover:bg-brand-50 dark:border-slate-700 dark:hover:bg-brand-900/20"
                        onClick={() => toggleActive(o)}
                      >
                        {o.is_active ? 'Deactivate' : 'Activate'}
                      </button>
                      {(o.pending_admin_count ?? 0) > 0 && (
                        <button
                          type="button"
                          disabled={resendingId === o.id}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-brand-600 disabled:opacity-50 dark:border-slate-700 dark:text-brand-400"
                          onClick={() => void resendInvite(o)}
                        >
                          <Mail size={13} />
                          {resendingId === o.id ? 'Sending…' : 'Resend invite'}
                        </button>
                      )}
                      <button
                        type="button"
                        className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50 dark:border-red-900/50 dark:hover:bg-red-900/20"
                        onClick={() => {
                          setDeleteTarget(o)
                          setConfirmName('')
                        }}
                      >
                        <Trash2 size={13} />
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {editTarget && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
          <form onSubmit={saveEditOrg} className="card max-h-[90vh] w-full max-w-2xl space-y-4 overflow-y-auto p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Edit organization — {editTarget.name}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Update company details, subscription plan, or custom page access.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditTarget(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
              >
                <X size={18} />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Company name *
                <input
                  required
                  className="mt-1 w-full rounded-lg border px-3 py-2 text-sm font-normal dark:border-slate-600 dark:bg-slate-900"
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                />
              </label>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Legal name
                <input
                  className="mt-1 w-full rounded-lg border px-3 py-2 text-sm font-normal dark:border-slate-600 dark:bg-slate-900"
                  value={editForm.legal_name}
                  onChange={(e) => setEditForm({ ...editForm, legal_name: e.target.value })}
                />
              </label>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Contact email
                <input
                  type="email"
                  className="mt-1 w-full rounded-lg border px-3 py-2 text-sm font-normal dark:border-slate-600 dark:bg-slate-900"
                  value={editForm.contact_email}
                  onChange={(e) => setEditForm({ ...editForm, contact_email: e.target.value })}
                />
              </label>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Subscription plan
                <select
                  className="mt-1 w-full rounded-lg border px-3 py-2 text-sm font-normal dark:border-slate-600 dark:bg-slate-900"
                  value={editForm.plan}
                  onChange={(e) => {
                    const nextPlan = e.target.value
                    setEditForm({
                      ...editForm,
                      plan: nextPlan,
                      allowed_pages: ['enterprise', 'trial'].includes(nextPlan) ? (editForm.allowed_pages || ALL_PAGE_KEYS) : ALL_PAGE_KEYS,
                    })
                  }}
                >
                  {PLANS.map((p) => (
                    <option key={p.value} value={p.value}>{p.label}</option>
                  ))}
                </select>
              </label>
            </div>

            {editForm.plan === 'trial' && (
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Trial expires at
                <input
                  type="datetime-local"
                  className="mt-1 w-full rounded-lg border px-3 py-2 text-sm font-normal dark:border-slate-600 dark:bg-slate-900"
                  value={editForm.trial_ends_at || ''}
                  onChange={(e) => setEditForm({ ...editForm, trial_ends_at: e.target.value })}
                />
              </label>
            )}

            {['enterprise', 'trial'].includes(editForm.plan) && (
              <PageAccessChecklist
                selectedPages={editForm.allowed_pages}
                onChange={(nextPages) => setEditForm({ ...editForm, allowed_pages: nextPages })}
              />
            )}

            <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900/50">
              <input
                type="checkbox"
                checked={!!editForm.biometric_integration_enabled}
                onChange={(e) => setEditForm({ ...editForm, biometric_integration_enabled: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              />
              <div>
                <span className="font-medium text-slate-800 dark:text-slate-100">Enable Biometric Hardware Integration</span>
                <p className="text-xs text-slate-500 dark:text-slate-400">Allows this organization to connect Realtime T-60 / ADMS biometric devices and assign device PINs.</p>
              </div>
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                className="btn-secondary"
                disabled={savingEdit}
                onClick={() => setEditTarget(null)}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-primary"
                disabled={savingEdit}
              >
                {savingEdit ? 'Saving…' : 'Save changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
          <div className="card w-full max-w-md space-y-4 p-5">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Delete organization</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Permanently remove <strong>{deleteTarget.name}</strong>
              {(deleteTarget.employee_count ?? 0) > 0 && (
                <> and all <strong>{deleteTarget.employee_count}</strong> employee record(s), payroll data, and linked users</>
              )}
              . This cannot be undone.
            </p>
            {(deleteTarget.employee_count ?? 0) > 0 && (
              <label className="block text-xs text-slate-500">
                Type <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">{deleteTarget.name}</span> to confirm
                <input
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900"
                  value={confirmName}
                  onChange={(e) => setConfirmName(e.target.value)}
                  placeholder={deleteTarget.name}
                />
              </label>
            )}
            <div className="flex justify-end gap-2">
              <button type="button" className="btn-secondary" onClick={() => { setDeleteTarget(null); setConfirmName('') }}>
                Cancel
              </button>
              <button type="button" className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700" onClick={() => void deleteOrg()}>
                <Trash2 size={16} />
                Delete permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
