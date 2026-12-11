import { useEffect, useMemo, useState } from 'react'
import dayjs from 'dayjs'
import { Link } from 'react-router-dom'
import { Check, LocateFixed, MailPlus, MapPin, Pencil, Power, Trash2, X, Download, ChevronRight, Link as LinkIcon, Info } from 'lucide-react'
import { createPortal } from 'react-dom'
import FieldHint from '../components/leaves/FieldHint'
import toast from 'react-hot-toast'
import { api, messageFromError } from '../api/client'
import PageHeader from '../components/ui/PageHeader'
import { useAuth } from '../context/AuthContext'
import { useConfirm } from '../context/ConfirmContext'
import { useSearchParams } from 'react-router-dom'
import Pagination from '../components/Pagination'

function ImageModal({ employee, onClose }) {
  if (!employee || !employee.profile_image) return null;

  const handleDownload = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(employee.profile_image);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = `profile_${employee.employee_code}.jpg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(blobUrl);
    } catch (err) {
      console.error("Failed to download image", err);
      // Fallback
      window.open(employee.profile_image, '_blank');
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm" onClick={onClose}>
      <div className="relative max-w-2xl w-full max-h-[90vh] flex flex-col items-center justify-center" onClick={(e) => e.stopPropagation()}>
        <button className="absolute -top-12 right-0 text-white hover:text-slate-300 transition-colors" onClick={onClose}>
          <X size={28} />
        </button>
        <img 
          src={employee.profile_image} 
          alt={`${employee.first_name} ${employee.last_name}`} 
          className="max-w-full max-h-[70vh] rounded-xl shadow-2xl object-contain bg-slate-900" 
        />
        <div className="mt-6 flex flex-col items-center gap-3 text-white">
          <p className="text-xl font-bold tracking-tight">{employee.first_name} {employee.last_name}</p>
          <button
            onClick={handleDownload}
            className="inline-flex items-center gap-2 rounded-xl bg-white/20 hover:bg-white/30 px-6 py-2.5 text-sm font-semibold tracking-wide backdrop-blur-sm transition-all"
          >
            <Download size={16} />
            Download
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

export default function EmployeesPage() {
  const { user } = useAuth();
  const { isPrivileged } = useAuth()
  const confirm = useConfirm()
  const [searchParams, setSearchParams] = useSearchParams()
  const [rows, setRows] = useState([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalItems, setTotalItems] = useState(0)
  const [pageSize, setPageSize] = useState(20)
  const [templates, setTemplates] = useState([])
  const [activeTab, setActiveTab] = useState('employees')
  const [error, setError] = useState('')
  const [viewingImage, setViewingImage] = useState(null)
  const [allEmployees, setAllEmployees] = useState([])
  const [isCustomDept, setIsCustomDept] = useState(false)
  const [isCustomDesig, setIsCustomDesig] = useState(false)
  const [addedDepartments, setAddedDepartments] = useState([])
  const [addedDesignations, setAddedDesignations] = useState([])
  const [form, setForm] = useState({
    email: '',
    first_name: '',
    last_name: '',
    role: 'employee',
    department: '',
    designation: '',
    phone: '',
    date_of_joining: '',
    shift_template: '',
    manager: '',
    location_restriction_enabled: true,
    is_attendance_tracked: true,
    custom_fields_data: {},
  })
  const [editingId, setEditingId] = useState(null)
  const [editForm, setEditForm] = useState({
    department: '',
    designation: '',
    phone: '',
    date_of_birth: '',
    shift_template: '',
    role: 'employee',
    location_restriction_enabled: true,
    is_attendance_tracked: true,
    custom_fields_data: {},
  })
  const [busyId, setBusyId] = useState(null)
  const [brokenProfileIds, setBrokenProfileIds] = useState({})
  const [locationForm, setLocationForm] = useState({
    name: 'Main Office',
    address: '',
    latitude: '',
    longitude: '',
    radius_meters: 200,
    geofencing_enabled: true,
  })
  const [locationBusy, setLocationBusy] = useState(false)
  const [orgId, setOrgId] = useState(null)
  const [orgSelfService, setOrgSelfService] = useState(true)
  const [orgBiometricEnabled, setOrgBiometricEnabled] = useState(false)
  const [customFields, setCustomFields] = useState([])
  const [newCustomFieldName, setNewCustomFieldName] = useState('')
  const [newCustomFieldRequired, setNewCustomFieldRequired] = useState(false)
  const [newCustomFieldAskUser, setNewCustomFieldAskUser] = useState(true)

  async function loadMetadata() {
    if (!isPrivileged) return
    try {
      const [tplRes, allEmpRes, locRes, orgRes] = await Promise.all([
        api.get('/api/employees/shift-templates/'),
        api.get('/api/employees/', { params: { nopaginate: 'true' } }),
        api.get('/api/employees/location-settings/'),
        api.get('/api/organizations/'),
      ])
      setTemplates(Array.isArray(tplRes.data) ? tplRes.data : tplRes.data.results || [])
      setAllEmployees(Array.isArray(allEmpRes.data) ? allEmpRes.data : allEmpRes.data.results || [])
      const loc = locRes.data
      const orgs = orgRes.data
      const orgList = Array.isArray(orgs) ? orgs : (orgs.results || [])
      if (orgList.length > 0) {
        setOrgId(orgList[0].id)
        setCustomFields(orgList[0].custom_employee_fields || [])
        setOrgSelfService(orgList[0].profile_self_service_enabled !== false)
        setOrgBiometricEnabled(!!orgList[0].biometric_integration_enabled)
      }
      setLocationForm({
        name: loc?.name || 'Main Office',
        address: loc?.address || '',
        latitude: loc?.latitude ?? '',
        longitude: loc?.longitude ?? '',
        radius_meters: loc?.radius_meters ?? 200,
        geofencing_enabled: loc?.geofencing_enabled !== false,
      })
    } catch (err) {
      // Non-fatal metadata load
    }
  }

  async function loadEmployees() {
    try {
      const q = searchParams.get('q') || ''
      const isActiveParam = activeTab === 'deactivated' ? 'false' : (activeTab === 'employees' ? 'true' : '')
      const params = { page, page_size: pageSize, search: q }
      if (isActiveParam) params.is_active = isActiveParam

      const { data } = await api.get('/api/employees/', { params })
      setRows(Array.isArray(data) ? data : data.results || [])
      setTotalPages(Array.isArray(data) ? 1 : Math.max(Math.ceil((data.count || 0) / pageSize), 1))
      setTotalItems(Array.isArray(data) ? data.length : (data.count || 0))
    } catch (err) {
      setError(messageFromError(err))
    }
  }

  async function load() {
    await Promise.all([loadEmployees(), loadMetadata()])
  }

  useEffect(() => {
    void loadMetadata()
  }, [isPrivileged])

  useEffect(() => {
    void loadEmployees()
  }, [page, pageSize, searchParams, activeTab])

  const uniqueDepartments = useMemo(() => Array.from(new Set([...allEmployees.map(e => e.department).filter(Boolean), ...addedDepartments])), [allEmployees, addedDepartments])
  const uniqueDesignations = useMemo(() => Array.from(new Set([...allEmployees.map(e => e.designation).filter(Boolean), ...addedDesignations])), [allEmployees, addedDesignations])


  // Removed client-side search since we now do server-side pagination and search
  const employeeRows = rows || []
  
  async function addCustomField() {
    if (!newCustomFieldName.trim()) {
      toast.error('Field name cannot be empty');
      return;
    }
    if (!orgId) {
      toast.error('Organization not loaded yet');
      return;
    }
    const newField = { name: newCustomFieldName.trim(), required: newCustomFieldRequired, ask_from_user: newCustomFieldAskUser };
    const updatedFields = [...customFields, newField];
    try {
      await api.patch('/api/organizations/' + orgId + '/', { custom_employee_fields: updatedFields });
      setCustomFields(updatedFields);
      setNewCustomFieldName('');
      setNewCustomFieldRequired(false);
        setNewCustomFieldAskUser(true);
      toast.success('Custom field added');
    } catch (err) {
      toast.error('Error adding field');
    }
  }

  async function removeCustomField(index) {
    if (!orgId) return;
    const updatedFields = customFields.filter((_, i) => i !== index);
    try {
      await api.patch('/api/organizations/' + orgId + '/', { custom_employee_fields: updatedFields });
      setCustomFields(updatedFields);
      toast.success('Custom field removed');
    } catch (err) {
      toast.error('Error removing field');
    }
  }

  async function onboard(e) {
    e.preventDefault()
    setError('')
    try {
      const payload = {
        ...form,
        shift_template: form.shift_template ? Number(form.shift_template) : null,
        manager: form.manager ? Number(form.manager) : null,
      }
      if (!payload.date_of_joining) delete payload.date_of_joining;
      if (!payload.date_of_birth) delete payload.date_of_birth;
      const { data } = await api.post('/api/employees/onboard/', payload)
      setForm({
        email: '',
        first_name: '',
        last_name: '',
        role: 'employee',
        department: '',
        designation: '',
        phone: '',
        date_of_joining: '',
        shift_template: '',
        location_restriction_enabled: true,
    is_attendance_tracked: true,
    custom_fields_data: {},
      })
      setIsCustomDept(false)
      setIsCustomDesig(false)
      let msg = `Created ${data.employee_code} (${data.email}).`
      if (data.invite_sent) msg += ' Invite email sent for password setup.'
      else msg += ` Invite email failed: ${data.email_status || 'unknown error'}`
      toast.success(msg)
      await load()
    } catch (err) {
      const m = messageFromError(err)
      setError(m)
      toast.error(m)
    }
  }

  function startEdit(row) {
    setEditingId(row.id)
    setEditForm({
      department: row.department || '',
      designation: row.designation || '',
      phone: row.phone || '',
      date_of_birth: row.date_of_birth || '',
      shift_template: row.shift_template || '',
      role: row.role || 'employee',
      location_restriction_enabled: row.location_restriction_enabled !== false,
      is_attendance_tracked: row.is_attendance_tracked !== false,
    })
    setError('')
  }

  async function saveEdit(rowId) {
    setError('')
    setBusyId(rowId)
    try {
      const payload = {
        ...editForm,
        shift_template: editForm.shift_template ? Number(editForm.shift_template) : null,
      }
      if (!payload.date_of_joining) payload.date_of_joining = null;
      if (!payload.date_of_birth) payload.date_of_birth = null;
      await api.patch(`/api/employees/${rowId}/`, payload)
      toast.success('Employee updated successfully.')
      setEditingId(null)
      await load()
    } catch (err) {
      const m = messageFromError(err)
      setError(m)
      toast.error(m)
    } finally {
      setBusyId(null)
    }
  }

  async function toggleActive(row) {
    setError('')
    setBusyId(row.id)
    try {
      const next = !(row.is_active !== false)
      await api.post(`/api/employees/${row.id}/set-active/`, { is_active: next })
      toast.success(next ? 'Employee activated.' : 'Employee deactivated.')
      await load()
    } catch (err) {
      const m = messageFromError(err)
      setError(m)
      toast.error(m)
    } finally {
      setBusyId(null)
    }
  }

  async function deleteEmployee(row) {
    const ok = await confirm({
      title: 'Delete employee permanently?',
      message: `Delete ${row.first_name || ''} ${row.last_name || ''} (${row.employee_code})?\n\nThis will remove both the employee profile and login account.`,
      confirmLabel: 'Delete',
      destructive: true,
    })
    if (!ok) return
    setError('')
    setBusyId(row.id)
    try {
      await api.delete(`/api/employees/${row.id}/`)
      toast.success('Employee deleted permanently.')
      if (editingId === row.id) setEditingId(null)
      await load()
    } catch (err) {
      const m = messageFromError(err)
      setError(m)
      toast.error(m)
    } finally {
      setBusyId(null)
    }
  }

  async function resendInvite(row) {
    setError('')
    setBusyId(row.id)
    try {
      const { data } = await api.post('/api/auth/invite/resend/', { employee_id: row.id })
      toast.success(data?.message || 'Invite resent.')
      await load()
    } catch (err) {
      const m = messageFromError(err)
      setError(m)
      toast.error(m)
    } finally {
      setBusyId(null)
    }
  }

  async function copyInviteLink(row) {
    setError('')
    setBusyId(row.id)
    try {
      const { data } = await api.post('/api/auth/invite/resend/', { employee_id: row.id })
      if (data.invite_url) {
        await navigator.clipboard.writeText(data.invite_url)
        toast.success('Invite link copied to clipboard.')
      } else {
        toast.error('Invite link could not be generated.')
      }
      await load()
    } catch (err) {
      const m = messageFromError(err)
      setError(m)
      toast.error(m)
    } finally {
      setBusyId(null)
    }
  }

  async function toggleLocationRestriction(row) {
    setBusyId(row.id)
    try {
      const next = !(row.location_restriction_enabled !== false)
      await api.patch(`/api/employees/${row.id}/`, { location_restriction_enabled: next })
      toast.success(next ? 'Location restriction enabled.' : 'Location restriction disabled.')
      await load()
    } catch (err) {
      toast.error(messageFromError(err))
    } finally {
      setBusyId(null)
    }
  }
  async function toggleAttendanceTracking(row) {
    setBusyId(row.id)
    try {
      const next = !(row.is_attendance_tracked !== false)
      await api.patch(`/api/employees/${row.id}/`, { is_attendance_tracked: next })
      toast.success(next ? 'Attendance tracking enabled.' : 'Attendance tracking disabled.')
      await load()
    } catch (err) {
      toast.error(messageFromError(err))
    } finally {
      setBusyId(null)
    }
  }

  async function saveLocationPolicy() {
    setLocationBusy(true)
    try {
      await api.patch('/api/employees/location-settings/', {
        name: locationForm.name || 'Main Office',
        address: locationForm.address || '',
        latitude: locationForm.latitude === '' ? null : Number(locationForm.latitude),
        longitude: locationForm.longitude === '' ? null : Number(locationForm.longitude),
        radius_meters: Number(locationForm.radius_meters || 200),
        geofencing_enabled: !!locationForm.geofencing_enabled,
      })
      toast.success('Location policy updated.')
      await load()
    } catch (err) {
      toast.error(messageFromError(err))
    } finally {
      setLocationBusy(false)
    }
  }

  function captureCurrentLocation() {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported on this browser.')
      return
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocationForm((prev) => ({
          ...prev,
          latitude: position.coords.latitude.toFixed(6),
          longitude: position.coords.longitude.toFixed(6),
        }))
        toast.success('Current location captured.')
      },
      () => toast.error('Unable to read current location. Please allow location permission.'),
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 },
    )
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Employees"
        subtitle="Manage your team, onboarding, and office location. Configure shift rules under Attendance → Rules."
        badge="People"
        action={
          <div className="rounded-2xl border border-brand-200/80 bg-brand-50 px-5 py-3 text-center dark:border-brand-800 dark:bg-brand-950/40">
            <p className="text-3xl font-bold tabular-nums text-brand-700 dark:text-brand-300">{totalItems}</p>
            <p className="text-xs font-semibold uppercase tracking-wide text-stone-500 dark:text-stone-400">
              {totalItems === 1 ? 'Employee' : 'Employees'}
            </p>
          </div>
        }
      />
      {error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-200">{error}</div>}
      {isPrivileged && (
        <div className="card overflow-hidden">
          <div className="flex flex-wrap items-center gap-1 border-b border-warm-200 bg-warm-50/90 px-3 py-2 dark:border-stone-700 dark:bg-stone-900/70">
            {[
              { id: 'employees', label: 'Employees' },
              { id: 'deactivated', label: 'Deactivated' },
              { id: 'onboard', label: 'Onboard' },
              { id: 'location', label: 'Location setup' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => { setActiveTab(tab.id); setPage(1); }}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                  activeTab === tab.id
                    ? 'bg-white text-brand-700 shadow-sm dark:bg-slate-800 dark:text-brand-300'
                    : 'text-slate-600 hover:bg-white/70 dark:text-slate-300 dark:hover:bg-slate-800/70'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {isPrivileged && activeTab === 'onboard' && (
        <form onSubmit={onboard} className="card grid gap-3 p-4 md:grid-cols-4 motion-safe:animate-fade-up">
          <p className="col-span-full text-sm text-slate-600">
            Add employee details and send a secure invite. The employee will fill out their own personal details upon first login.
          </p>
          
        {user?.is_superuser && (
          <div className="col-span-full mb-4 flex items-center justify-between rounded-xl border border-brand-200 bg-brand-50/50 p-4 dark:border-brand-900/50 dark:bg-brand-950/20">
            <div>
              <h4 className="text-sm font-semibold text-slate-900 dark:text-white">Profile Self-Service (Super Admin Only)</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">If enabled, new employees will complete their own profile setup.</p>
            </div>
            <label className="relative inline-flex cursor-pointer items-center">
              <input type="checkbox" className="peer sr-only" checked={orgSelfService} onChange={async (e) => {
                const val = e.target.checked;
                setOrgSelfService(val);
                if (orgId) {
                  try {
                    await api.patch(`/api/organizations/${orgId}/`, { profile_self_service_enabled: val });
                    toast.success('Self-service setting updated');
                  } catch(err) {}
                }
              }} />
              <div className="peer h-6 w-11 rounded-full bg-slate-200 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:bg-brand-600 peer-checked:after:translate-x-full peer-checked:after:border-white peer-focus:outline-none dark:bg-slate-700 dark:border-gray-600"></div>
            </label>
          </div>
        )}

            {[
            'email',
            'first_name',
            'last_name',
            'phone',
            'date_of_joining',
          ].map((k) => (
            <input
              key={k}
              className="rounded-xl border border-slate-300 px-3 py-2"
              placeholder={
                (k === 'date_of_joining' ? 'Date of joining' : k.replace('_', ' ')) + (k !== 'email' && orgSelfService ? ' (Optional)' : (!orgSelfService && k !== 'email' ? ' *' : ''))
              }
              type={k === 'date_of_joining' ? (form[k] ? 'date' : 'text') : 'text'}
              onFocus={k === 'date_of_joining' ? (e) => (e.target.type = 'date') : undefined}
              onBlur={k === 'date_of_joining' ? (e) => { if (!form[k]) e.target.type = 'text' } : undefined}
              value={form[k]}
              onChange={(e) => setForm({ ...form, [k]: e.target.value })}
              required={k === 'email' || (!orgSelfService && ['first_name', 'last_name', 'phone', 'date_of_joining'].includes(k))}
            />
          ))}

          {/* Department Selection */}
          <div className="flex gap-2 w-full min-w-0">
            {isCustomDept ? (
              <div className="flex w-full gap-2 min-w-0">
                <input
                  autoFocus
                  className="rounded-xl border border-slate-300 px-3 py-2 flex-1 min-w-0 text-sm"
                  placeholder="Enter new Department"
                  value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                />
                <button
                    type="button"
                    onClick={() => {
                      if (form.department.trim()) {
                        setAddedDepartments(prev => [...prev, form.department.trim()])
                        setIsCustomDept(false)
                      }
                    }}
                    className="flex-shrink-0 rounded-xl border border-brand-200 bg-brand-50 px-3 py-2 text-sm font-medium text-brand-700 transition-colors hover:bg-brand-100 dark:border-brand-800 dark:bg-brand-900/30 dark:text-brand-300 dark:hover:bg-brand-900/50"
                    title="Save new department"
                  >
                    <Check className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsCustomDept(false)
                      setForm({ ...form, department: '' })
                    }}
                    className="px-3 py-2 flex-shrink-0 rounded-xl border border-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-medium transition-colors"
                    title="Cancel"
                  >
                    <X className="h-4 w-4" />
                  </button>
              </div>
            ) : (
              <select
                className="rounded-xl border border-slate-300 px-3 py-2 flex-1 min-w-0 text-sm"
                value={form.department}
                onChange={(e) => {
                  if (e.target.value === '__add_new__') {
                    setIsCustomDept(true)
                    setForm({ ...form, department: '' })
                  } else {
                    setForm({ ...form, department: e.target.value })
                  }
                }}
                required={!orgSelfService}
              >
                <option value="">Select Department {orgSelfService ? '(Optional)' : '*'}</option>
                {uniqueDepartments.map(d => <option key={d} value={d}>{d}</option>)}
                <option value="__add_new__" className="font-semibold text-brand-600">+ Add New Department...</option>
              </select>
            )}
          </div>

          {/* Designation Selection */}
          <div className="flex gap-2 w-full min-w-0">
            {isCustomDesig ? (
              <div className="flex w-full gap-2 min-w-0">
                <input
                  autoFocus
                  className="rounded-xl border border-slate-300 px-3 py-2 flex-1 min-w-0 text-sm"
                  placeholder="Enter new Designation"
                  value={form.designation}
                  onChange={(e) => setForm({ ...form, designation: e.target.value })}
                />
                <button
                    type="button"
                    onClick={() => {
                      if (form.designation.trim()) {
                        setAddedDesignations(prev => [...prev, form.designation.trim()])
                        setIsCustomDesig(false)
                      }
                    }}
                    className="flex-shrink-0 rounded-xl border border-brand-200 bg-brand-50 px-3 py-2 text-sm font-medium text-brand-700 transition-colors hover:bg-brand-100 dark:border-brand-800 dark:bg-brand-900/30 dark:text-brand-300 dark:hover:bg-brand-900/50"
                    title="Save new designation"
                  >
                    <Check className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsCustomDesig(false)
                      setForm({ ...form, designation: '' })
                    }}
                    className="px-3 py-2 flex-shrink-0 rounded-xl border border-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-medium transition-colors"
                    title="Cancel"
                  >
                    <X className="h-4 w-4" />
                  </button>
              </div>
            ) : (
              <select
                className="rounded-xl border border-slate-300 px-3 py-2 flex-1 min-w-0 text-sm"
                value={form.designation}
                onChange={(e) => {
                  if (e.target.value === '__add_new__') {
                    setIsCustomDesig(true)
                    setForm({ ...form, designation: '' })
                  } else {
                    setForm({ ...form, designation: e.target.value })
                  }
                }}
                required={!orgSelfService}
              >
                <option value="">Select Designation {orgSelfService ? '(Optional)' : '*'}</option>
                {uniqueDesignations.map(d => <option key={d} value={d}>{d}</option>)}
                <option value="__add_new__" className="font-semibold text-brand-600">+ Add New Designation...</option>
              </select>
            )}
          </div>

          <select className="rounded-xl border border-slate-300 px-3 py-2" value={form.shift_template} onChange={(e) => setForm({ ...form, shift_template: e.target.value })}>
            <option value="">Select shift template</option>
            {templates.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
          <select className="rounded-xl border border-slate-300 px-3 py-2" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
            <option value="employee">employee</option><option value="manager">manager</option><option value="hr">hr</option><option value="admin">admin</option>
          </select>
          <select className="rounded-xl border border-slate-300 px-3 py-2" value={form.manager} onChange={(e) => setForm({ ...form, manager: e.target.value })}>
            <option value="">Reporting manager (Optional)</option>
            {allEmployees
              .filter(emp => emp.role === 'manager')
              .map(emp => (
                <option key={emp.id} value={emp.id}>{emp.first_name} {emp.last_name}</option>
              ))
            }
          </select>
          
          {orgBiometricEnabled && (
            <input
              className="rounded-xl border border-slate-300 px-3 py-2 font-mono text-sm"
              placeholder="Biometric PIN (auto if blank)"
              value={form.biometric_pin || ''}
              onChange={(e) => setForm({ ...form, biometric_pin: e.target.value })}
            />
          )}
          <label className="col-span-full inline-flex items-center gap-2 rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-700">
            <input type="checkbox" checked={form.is_attendance_tracked} onChange={(e) => setForm({ ...form, is_attendance_tracked: e.target.checked })} />
            Track daily attendance
          </label>
          <label className="col-span-full inline-flex items-center gap-2 rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-700">
            <input type="checkbox" checked={form.location_restriction_enabled} onChange={(e) => setForm({ ...form, location_restriction_enabled: e.target.checked })} />
            Restrict attendance to office location
          </label>

          {/* Dynamic Custom Fields */}
          {customFields.length > 0 && (
            <div className="col-span-full mt-4 space-y-3">
              <h4 className="text-sm font-semibold text-slate-800">Custom Fields</h4>
              <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
                {customFields.map((cf, idx) => (
                  <div key={idx}>
                    <input
                      type="text"
                      className="w-full rounded-xl border border-slate-300 px-3 py-2"
                      placeholder={`${cf.name} ${cf.required ? '*' : '(Optional)'}`}
                      value={(form.custom_fields_data || {})[cf.name] || ''}
                      onChange={(e) => setForm({
                        ...form,
                        custom_fields_data: {
                          ...(form.custom_fields_data || {}),
                          [cf.name]: e.target.value
                        }
                      })}
                      required={cf.required}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="col-span-full mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800">
            <h4 className="mb-3 text-sm font-semibold text-slate-800 dark:text-slate-200">Manage Custom Fields</h4>
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="text"
                placeholder="New field name"
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                value={newCustomFieldName}
                onChange={(e) => setNewCustomFieldName(e.target.value)}
              />
              <label className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={newCustomFieldRequired}
                  onChange={(e) => setNewCustomFieldRequired(e.target.checked)}
                />
                Required field
              </label>
              
                <label className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={newCustomFieldAskUser}
                    onChange={(e) => setNewCustomFieldAskUser(e.target.checked)}
                    className="rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                  />
                  Ask from user
                </label>

                <button type="button" onClick={addCustomField} className="btn-secondary py-2 text-sm">
                Add Field
              </button>
            </div>
            {customFields.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {customFields.map((cf, idx) => (
                  <div key={idx} className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                    <span className="font-medium">{cf.name}</span>
                    {cf.required && <span className="text-[10px] uppercase text-brand-600">Req</span>}
                    <button type="button" onClick={() => removeCustomField(idx)} className="text-slate-400 hover:text-red-500">
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button className="btn-primary">Onboard</button>
        </form>
      )}

      {isPrivileged && activeTab === 'location' && (
        <div className="card space-y-4 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold text-slate-800">Office geo-fencing setup</p>
            <button type="button" className="btn-secondary inline-flex items-center gap-1" onClick={captureCurrentLocation}>
              <LocateFixed size={14} />
              Use current location
            </button>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <div className="space-y-3">
              <label className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={!!locationForm.geofencing_enabled}
                  onChange={(e) => setLocationForm({ ...locationForm, geofencing_enabled: e.target.checked })}
                />
                Enable geo-fencing globally
              </label>
              <p className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
                Paste latitude and longitude directly (for example: <span className="font-semibold">25.346251</span>, <span className="font-semibold">74.636384</span>).
              </p>
              <input
                className="w-full rounded-xl border border-slate-300 px-3 py-2"
                placeholder="Location name (example: Main Office)"
                value={locationForm.name}
                onChange={(e) => setLocationForm({ ...locationForm, name: e.target.value })}
              />
              <input
                className="w-full rounded-xl border border-slate-300 px-3 py-2"
                placeholder="Selected address"
                value={locationForm.address}
                onChange={(e) => setLocationForm({ ...locationForm, address: e.target.value })}
              />
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <input
                  className="rounded-xl border border-slate-300 px-3 py-2"
                  placeholder="Office latitude"
                  value={locationForm.latitude}
                  onChange={(e) => setLocationForm({ ...locationForm, latitude: e.target.value })}
                />
                <input
                  className="rounded-xl border border-slate-300 px-3 py-2"
                  placeholder="Office longitude"
                  value={locationForm.longitude}
                  onChange={(e) => setLocationForm({ ...locationForm, longitude: e.target.value })}
                />
              </div>
              <div>
                <div className="mb-1 flex items-center justify-between text-xs text-slate-600">
                  <span>Maximum attendance radius</span>
                  <span>{locationForm.radius_meters || 200} m</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="1000"
                  step="10"
                  className="w-full accent-brand-600"
                  value={locationForm.radius_meters}
                  onChange={(e) => setLocationForm({ ...locationForm, radius_meters: Number(e.target.value) })}
                />
              </div>
              <button type="button" className="btn-primary inline-flex items-center gap-1" onClick={() => void saveLocationPolicy()} disabled={locationBusy}>
                <MapPin size={14} />
                {locationBusy ? 'Saving...' : 'Save location policy'}
              </button>
            </div>
            <div className="overflow-hidden rounded-xl border border-slate-200">
              {locationForm.latitude !== '' && locationForm.longitude !== '' ? (
                <iframe
                  title="Office map preview"
                  className="h-[320px] w-full"
                  src={`https://www.openstreetmap.org/export/embed.html?bbox=${Number(locationForm.longitude) - 0.01}%2C${Number(locationForm.latitude) - 0.01}%2C${Number(locationForm.longitude) + 0.01}%2C${Number(locationForm.latitude) + 0.01}&layer=mapnik&marker=${Number(locationForm.latitude)}%2C${Number(locationForm.longitude)}`}
                />
              ) : (
                <iframe
                  title="Office map preview default"
                  className="h-[320px] w-full"
                  src="https://www.openstreetmap.org/export/embed.html?bbox=77.1025%2C28.6047%2C77.3025%2C28.8047&layer=mapnik"
                />
              )}
            </div>
          </div>
        </div>
      )}

      {(!isPrivileged || activeTab === 'employees' || activeTab === 'deactivated') && (
        <div className="card overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-600">
            <tr>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-6 py-3">Email</th>
              <th className="px-4 py-3">Department</th>
              <th className="px-4 py-3">Designation</th>
              <th className="w-[120px] px-4 py-3">DOB</th>
              <th className="w-[120px] min-w-[120px] px-4 py-3">Shift</th>
              <th className="w-[120px] px-4 py-3">Status</th>
              <th className="w-[130px] px-4 py-3">Role</th>
              <th className="w-[130px] px-4 py-3">
                <div className="flex items-center gap-1.5">
                  Track
                  <FieldHint text="Turn off for executives or contractors to exclude them from daily attendance tracking. They will still receive their full salary without absent penalties." />
                </div>
              </th>
              <th className="w-[130px] px-4 py-3">Location</th>
              {isPrivileged && <th className="px-4 py-3">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {employeeRows.map((r) => (
              <tr key={r.id} className="border-t border-slate-100 align-top">
                <td className="px-4 py-3 font-mono text-xs">{r.employee_code}</td>
                <td className="px-4 py-3 pr-8">
                  <div className="flex items-center gap-3">
                    {r.profile_image && !brokenProfileIds[r.id] ? (
                      <button type="button" onClick={() => setViewingImage(r)} className="focus:outline-none focus:ring-2 focus:ring-brand-500 rounded-full transition-transform hover:scale-105">
                        <img
                          src={r.profile_image}
                          alt={`${r.first_name} ${r.last_name}`}
                          className="h-9 w-9 rounded-full object-cover shadow-sm border border-slate-200 dark:border-slate-700"
                          onError={() => setBrokenProfileIds((prev) => ({ ...prev, [r.id]: true }))}
                        />
                      </button>
                    ) : (
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-brand-100 to-brand-200 text-[11px] font-bold text-brand-800">
                        {`${r.first_name || ''} ${r.last_name || ''}`.trim().split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase() || r.email?.[0]?.toUpperCase() || '?'}
                      </div>
                    )}
                    <Link to={`/employees/${r.id}`} className="font-medium text-slate-900 hover:text-brand-600 dark:text-slate-100">
                      {r.first_name} {r.last_name}
                    </Link>
                  </div>
                </td>
                <td className="px-6 py-3">{r.email}</td>
                <td className="px-4 py-3">
                  {editingId === r.id ? (
                    <input
                      className="w-full rounded-lg border border-slate-300 px-2 py-1.5"
                      value={editForm.department}
                      onChange={(e) => setEditForm({ ...editForm, department: e.target.value })}
                    />
                  ) : (r.department || '-')}
                </td>
                <td className="px-4 py-3">
                  {editingId === r.id ? (
                    <input
                      className="w-full rounded-lg border border-slate-300 px-2 py-1.5"
                      value={editForm.designation}
                      onChange={(e) => setEditForm({ ...editForm, designation: e.target.value })}
                    />
                  ) : (r.designation || '-')}
                </td>
                <td className="w-[120px] px-4 py-3">
                  {editingId === r.id ? (
                    <input
                      type="date"
                      className="w-full rounded-lg border border-slate-300 px-2 py-1.5"
                      value={editForm.date_of_birth || ''}
                      onChange={(e) => setEditForm({ ...editForm, date_of_birth: e.target.value })}
                    />
                  ) : (r.date_of_birth ? dayjs(r.date_of_birth).format('DD-MM-YYYY') : '-')}
                </td>
                <td className={`${editingId === r.id ? 'min-w-[150px]' : 'w-[120px]'} px-4 py-3`}>
                  {editingId === r.id ? (
                    <select className="w-full min-w-[130px] rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm" value={editForm.shift_template || ''} onChange={(e) => setEditForm({ ...editForm, shift_template: e.target.value })}>
                      <option value="">Select shift</option>
                      {templates.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                  ) : (
                    <div className="text-xs">
                      <p>{r.shift_template_name || '-'}</p>
                    </div>
                  )}
                </td>
                <td className="w-[120px] px-4 py-3">
                  <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${r.is_active !== false ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                    {r.onboarding_pending ? 'Invite pending' : (r.is_active !== false ? 'Active' : 'Inactive')}
                  </span>
                </td>
                <td className="w-[130px] px-4 py-3">
                  {editingId === r.id ? (
                    <select className="w-full min-w-[110px] rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm capitalize shadow-sm focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-200" value={editForm.role || 'employee'} onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}>
                      <option value="employee">Employee</option>
                      <option value="manager">Manager</option>
                      <option value="hr">HR</option>
                      <option value="admin">Admin</option>
                    </select>
                  ) : (
                    <span className="capitalize">{r.role}</span>
                  )}
                </td>
                <td className="w-[130px] px-4 py-3">
                  {r.role !== 'admin' ? (
                    <button
                      type="button"
                      disabled={busyId === r.id}
                      onClick={() => void toggleAttendanceTracking(r)}
                      className={`inline-flex h-6 w-12 items-center rounded-full px-1 transition ${
                        r.is_attendance_tracked !== false ? 'bg-blue-500 justify-end' : 'bg-slate-300 justify-start'
                      }`}
                      title="Toggle attendance tracking"
                    >
                      <span className="h-4 w-4 rounded-full bg-white shadow" />
                    </button>
                  ) : (
                    <span className="text-xs text-slate-400">N/A</span>
                  )}
                </td>
                <td className="w-[130px] px-4 py-3">
                  {r.role !== 'admin' ? (
                    <button
                      type="button"
                      disabled={busyId === r.id}
                      onClick={() => void toggleLocationRestriction(r)}
                      className={`inline-flex h-6 w-12 items-center rounded-full px-1 transition ${
                        r.location_restriction_enabled !== false ? 'bg-blue-500 justify-end' : 'bg-slate-300 justify-start'
                      }`}
                      title="Toggle location restriction"
                    >
                      <span className="h-4 w-4 rounded-full bg-white shadow" />
                    </button>
                  ) : (
                    <span className="text-xs text-slate-400">N/A</span>
                  )}
                </td>
                {isPrivileged && (
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5 whitespace-nowrap">
                      {editingId === r.id ? (
                        <>
                          <button
                            type="button"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white"
                            disabled={busyId === r.id}
                            onClick={() => saveEdit(r.id)}
                            title="Save"
                          >
                            <Check size={14} />
                          </button>
                          <button
                            type="button"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 text-slate-700"
                            disabled={busyId === r.id}
                            onClick={() => setEditingId(null)}
                            title="Cancel"
                          >
                            <X size={14} />
                          </button>
                        </>
                      ) : (
                        r.role !== 'admin' ? (
                          <button
                            type="button"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 text-slate-700"
                            disabled={busyId === r.id}
                            onClick={() => startEdit(r)}
                            title="Edit"
                          >
                            <Pencil size={14} />
                          </button>
                        ) : (
                          <div className="h-8 w-8" />
                        )
                      )}
                      {editingId !== r.id && (
                        <Link
                          to={`/employees/${r.id}?tab=compensation`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 text-slate-700 hover:border-slate-400"
                          title="Payroll"
                        >
                          ₹
                        </Link>
                      )}
                      {editingId !== r.id && (
                        <Link
                          to={`/employees/${r.id}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 text-slate-700 hover:border-slate-400"
                          title="View Profile"
                        >
                          <ChevronRight size={14} />
                        </Link>
                      )}
                      {r.role !== 'admin' && (
                        <button
                          type="button"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 text-slate-700"
                          disabled={busyId === r.id}
                          onClick={() => toggleActive(r)}
                          title={r.is_active !== false ? 'Deactivate' : 'Activate'}
                        >
                          <Power size={14} className={r.is_active !== false ? 'text-red-600' : 'text-emerald-600'} />
                        </button>
                      )}
                      {r.role !== 'admin' && (r.onboarding_pending || !r.is_active) && (
                        <>
                          <button
                            type="button"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-brand-200 text-brand-700 hover:bg-brand-50"
                            disabled={busyId === r.id}
                            onClick={() => resendInvite(r)}
                            title="Resend invite"
                          >
                            <MailPlus size={14} />
                          </button>
                          <button
                            type="button"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 text-slate-700 hover:border-slate-400"
                            disabled={busyId === r.id}
                            onClick={() => copyInviteLink(r)}
                            title="Copy invite link"
                          >
                            <LinkIcon size={14} />
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 text-red-700"
                        disabled={busyId === r.id}
                        onClick={() => deleteEmployee(r)}
                        title="Delete"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
            {employeeRows.length === 0 && (
              <tr>
                <td className="px-4 py-8 text-center text-slate-500" colSpan={isPrivileged ? 12 : 10}>No employees found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      )}
      {(activeTab === 'employees' || activeTab === 'deactivated') && totalItems > 0 && (
        <div className="mt-4">
          <Pagination page={page} totalPages={totalPages} total={totalItems} pageSize={pageSize} onPageChange={setPage} onPageSizeChange={(s) => { setPageSize(s); setPage(1); }} />
        </div>
      )}
      
      {viewingImage && (
        <ImageModal employee={viewingImage} onClose={() => setViewingImage(null)} />
      )}

    </div>
  )
}



