import { useCallback, useEffect, useState } from 'react'
import dayjs from 'dayjs'
import { ChevronDown, ChevronUp, Cpu, Info, Plus, RefreshCw, Trash2, Wifi, WifiOff } from 'lucide-react'
import toast from 'react-hot-toast'
import { api, messageFromError } from '../../api/client'
import ConfirmDialog from '../ui/ConfirmDialog'

const MODEL_OPTIONS = ['Realtime T-60', 'Bio-Park D01', 'ZKTeco / ADMS Generic']

export default function BiometricDevicesSection() {
  const [devices, setDevices] = useState([])
  const [punches, setPunches] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [showGuide, setShowGuide] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [form, setForm] = useState({
    name: '',
    serial_number: '',
    device_model: 'Realtime T-60',
    location_name: '',
    allowed_ip_addresses: '',
  })

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [devRes, punchRes] = await Promise.all([
        api.get('/api/biometric-devices/'),
        api.get('/api/biometric-devices/recent-punches/').catch(() => ({ data: [] })),
      ])
      setDevices(Array.isArray(devRes.data) ? devRes.data : devRes.data?.results || [])
      setPunches(Array.isArray(punchRes.data) ? punchRes.data : [])
    } catch (err) {
      toast.error(messageFromError(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  async function handleAdd(e) {
    e.preventDefault()
    if (!form.name.trim() || !form.serial_number.trim() || !form.allowed_ip_addresses.trim()) {
      toast.error('Device name, Serial Number, and allowed terminal IP are required.')
      return
    }
    setSaving(true)
    try {
      await api.post('/api/biometric-devices/', {
        name: form.name.trim(),
        serial_number: form.serial_number.trim(),
        device_model: form.device_model.trim() || 'Realtime T-60',
        location_name: form.location_name.trim(),
        allowed_ip_addresses: form.allowed_ip_addresses.trim(),
        is_active: true,
      })
      toast.success('Biometric device registered.')
      setForm({ name: '', serial_number: '', device_model: 'Realtime T-60', location_name: '', allowed_ip_addresses: '' })
      await load()
    } catch (err) {
      toast.error(messageFromError(err))
    } finally {
      setSaving(false)
    }
  }

  async function toggleActive(device) {
    try {
      await api.patch(`/api/biometric-devices/${device.id}/`, { is_active: !device.is_active })
      toast.success(device.is_active ? 'Device paused.' : 'Device activated.')
      await load()
    } catch (err) {
      toast.error(messageFromError(err))
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return
    try {
      await api.delete(`/api/biometric-devices/${deleteTarget.id}/`)
      toast.success('Biometric device removed.')
      setDeleteTarget(null)
      await load()
    } catch (err) {
      toast.error(messageFromError(err))
    }
  }

  const biometricHost = import.meta.env.VITE_BIOMETRIC_HOST || 'bio.globalworksphere.com'

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white">
            <Cpu size={18} className="text-brand-600" />
            Biometric Devices (ADMS / Auto Push)
          </h3>
          <p className="text-sm text-slate-500">
            Register Realtime T-60 or Bio-Park D01 terminals by Serial Number (SN) for automatic real-time punches.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="btn-secondary gap-1.5"
            onClick={() => setShowGuide((prev) => !prev)}
            aria-expanded={showGuide}
          >
            <Info size={14} className="text-sky-600 dark:text-sky-400" />
            How to Connect
            {showGuide ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
          <button type="button" className="btn-secondary gap-1.5" onClick={() => void load()} disabled={loading}>
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {showGuide && (
        <div className="rounded-xl border border-sky-200/80 bg-sky-50/70 p-3.5 text-xs text-sky-900 dark:border-sky-900/50 dark:bg-sky-950/30 dark:text-sky-200 space-y-2.5">
          <div className="flex items-start justify-between gap-2">
            <p>
              <span className="font-semibold">Quick Setup (COMM → Server):</span> Enable <strong>Server Req = Yes</strong>,{' '}
              <strong>Heartbeat = 15</strong>, and choose <strong>Use domainNm = Yes</strong> (direct cloud) or{' '}
              <strong>No</strong> (local relay IP).{' '}
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="font-semibold underline underline-offset-2 hover:text-sky-700 dark:hover:text-sky-100"
              >
                Hide guide
              </button>
            </p>
          </div>

          <div className="space-y-3 border-t border-sky-200/80 pt-3 dark:border-sky-800/60">
            <div>
              <p className="font-semibold">1. Register Device &amp; Find Your Office Public IP</p>
              <ul className="mt-1 list-disc space-y-1 pl-4">
                <li>
                  Open <code className="rounded bg-white/80 px-1 py-0.5 dark:bg-slate-900">https://api.ipify.org</code> from a device on the{' '}
                  <strong>same office Wi-Fi/router</strong> as the biometric terminal to get your office public IPv4.
                </li>
                <li>
                  Enter that IP in <strong>Allowed source</strong> below (e.g.{' '}
                  <code className="rounded bg-white/80 px-1 py-0.5 dark:bg-slate-900">203.0.113.10</code> for static IP, or{' '}
                  <code className="rounded bg-white/80 px-1 py-0.5 dark:bg-slate-900">203.0.113.0/24</code> /{' '}
                  <code className="rounded bg-white/80 px-1 py-0.5 dark:bg-slate-900">203.0.0.0/16</code> if your ISP rotates IPs).
                </li>
                <li>
                  Set each employee&apos;s <strong>Biometric PIN</strong> (in their Employee Work tab) to match their User ID on the machine.
                </li>
              </ul>
            </div>

            <div>
              <p className="font-semibold">2. Connect the Device to Your Office Network</p>
              <ul className="mt-1 list-disc space-y-1 pl-4">
                <li>
                  Connect via Wi-Fi or LAN cable with <strong>DHCP = Yes</strong> so the router assigns a valid IP, Gateway, and DNS.
                </li>
                <li>
                  If using Wi-Fi, leave Ethernet unplugged with <strong>DHCP = Yes</strong> (no static Ethernet IP) so routing stays on Wi-Fi.
                </li>
              </ul>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              <div className="rounded-lg border border-sky-200/80 bg-white/70 p-2.5 dark:border-sky-800/50 dark:bg-slate-900/50">
                <p className="font-semibold">3A. Option 1 — Direct to Cloud (Use domainNm = Yes)</p>
                <p className="mt-0.5 text-[11px] opacity-80">Recommended when terminal firmware supports domain names (no PC needed).</p>
                <ul className="mt-1.5 list-disc space-y-0.5 pl-4">
                  <li><strong>Server Req:</strong> Yes</li>
                  <li><strong>Use domainNm:</strong> Yes</li>
                  <li>
                    <strong>DomainNm:</strong>{' '}
                    <code className="rounded bg-sky-100/80 px-1 py-0.5 dark:bg-slate-800">{biometricHost}</code>
                  </li>
                  <li><strong>SerPortNo:</strong> <code className="rounded bg-sky-100/80 px-1 py-0.5 dark:bg-slate-800">80</code></li>
                  <li><strong>Heartbeat:</strong> <code className="rounded bg-sky-100/80 px-1 py-0.5 dark:bg-slate-800">15</code></li>
                </ul>
              </div>

              <div className="rounded-lg border border-sky-200/80 bg-white/70 p-2.5 dark:border-sky-800/50 dark:bg-slate-900/50">
                <p className="font-semibold">3B. Option 2 — Local PC Relay (Use domainNm = No)</p>
                <p className="mt-0.5 text-[11px] opacity-80">Use if the terminal firmware cannot connect via DomainNm directly.</p>
                <ul className="mt-1.5 list-disc space-y-0.5 pl-4">
                  <li>Run the Biometric Relay app/script on an always-on PC in the same office LAN.</li>
                  <li><strong>Server Req:</strong> Yes</li>
                  <li><strong>Use domainNm:</strong> No</li>
                  <li><strong>Server IP:</strong> Office PC&apos;s local IP (e.g. <code className="rounded bg-sky-100/80 px-1 py-0.5 dark:bg-slate-800">192.168.1.49</code>)</li>
                  <li><strong>SerPortNo:</strong> <code className="rounded bg-sky-100/80 px-1 py-0.5 dark:bg-slate-800">8000</code> | <strong>Heartbeat:</strong> <code className="rounded bg-sky-100/80 px-1 py-0.5 dark:bg-slate-800">15</code></li>
                </ul>
              </div>
            </div>

            <p>
              <span className="font-semibold">4. Reboot &amp; Verify:</span> Reboot the biometric terminal after saving. Within 15–30 seconds its status above changes from <strong>Waiting</strong> to <strong>Online</strong>, and punches appear in <strong>Recent Punches</strong>.
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleAdd} className="card p-4 space-y-3">
        <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">Add Biometric Terminal</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            className="input"
            placeholder="Device Name (e.g. Main Gate T-60)"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <input
            className="input font-mono"
            placeholder="Serial Number (SN from device)"
            value={form.serial_number}
            onChange={(e) => setForm({ ...form, serial_number: e.target.value })}
            required
          />
          <select
            className="input"
            value={form.device_model}
            onChange={(e) => setForm({ ...form, device_model: e.target.value })}
          >
            {MODEL_OPTIONS.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
          <input
            className="input"
            placeholder="Location (optional, e.g. Ground Floor)"
            value={form.location_name}
            onChange={(e) => setForm({ ...form, location_name: e.target.value })}
          />
          <input
            className="input font-mono sm:col-span-2"
            placeholder="Allowed terminal public IP or CIDR (e.g. 203.0.113.10 or 203.0.113.0/24)"
            value={form.allowed_ip_addresses}
            onChange={(e) => setForm({ ...form, allowed_ip_addresses: e.target.value })}
            required
          />
        </div>
        <button type="submit" className="btn-primary gap-1.5" disabled={saving}>
          <Plus size={15} />
          {saving ? 'Adding...' : 'Register Device'}
        </button>
      </form>

      <div className="card overflow-hidden">
        <div className="border-b border-slate-100 px-4 py-3 text-sm font-semibold text-slate-800 dark:border-slate-800 dark:text-slate-200">
          Registered Devices ({devices.length})
        </div>
        {devices.length === 0 ? (
          <p className="p-4 text-sm text-slate-500">No biometric devices registered yet.</p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {devices.map((d) => (
              <div key={d.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-900 dark:text-white">{d.name}</span>
                    <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {d.serial_number}
                    </span>
                    {d.is_online ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                        <Wifi size={11} /> Online
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                        <WifiOff size={11} /> {d.last_seen_at ? `Last seen ${dayjs(d.last_seen_at).format('DD MMM HH:mm')}` : 'Waiting'}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {d.device_model}{d.location_name ? ` · ${d.location_name}` : ''}{d.last_ip ? ` · IP ${d.last_ip}` : ''}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">Allowed source: <span className="font-mono">{d.allowed_ip_addresses || 'Legacy device — update its source restriction before production use.'}</span></p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void toggleActive(d)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                      d.is_active
                        ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-300'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400'
                    }`}
                  >
                    {d.is_active ? 'Active' : 'Paused'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(d)}
                    className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                    title="Remove device"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {punches.length > 0 && (
        <div className="card overflow-hidden">
          <div className="border-b border-slate-100 px-4 py-3 text-sm font-semibold text-slate-800 dark:border-slate-800 dark:text-slate-200">
            Recent Hardware Punches
          </div>
          <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 text-xs dark:divide-slate-800">
            {punches.map((p) => (
              <div key={p.id} className="flex items-center justify-between gap-2 px-4 py-2">
                <div>
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {p.employee_name || `Unmatched PIN: ${p.pin}`}
                  </span>
                  <span className="ml-2 text-slate-500">
                    ({p.device_name} · PIN {p.pin})
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`rounded px-1.5 py-0.5 text-[11px] font-semibold ${
                    p.status === 'processed'
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                      : 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300'
                  }`}>
                    {p.status}
                  </span>
                  <span className="tabular-nums text-slate-500">
                    {dayjs(p.punched_at).format('DD MMM HH:mm:ss')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Remove Biometric Device"
          message={`Remove "${deleteTarget.name}" (${deleteTarget.serial_number})? Punches from this serial number will no longer be accepted.`}
          confirmLabel="Remove"
          destructive
          onConfirm={() => void confirmDelete()}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  )
}
