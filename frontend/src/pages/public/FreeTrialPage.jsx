import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, CheckCircle2, ChevronDown, ShieldCheck, Sparkles, Clock, X } from 'lucide-react'
import toast from 'react-hot-toast'
import { api, messageFromError } from '../../api/client'
import { useAuth } from '../../context/AuthContext'

const TRIAL_PRODUCTS = [
  { key: 'employees', label: 'Core HR & Employees', desc: 'Employee directory, profiles & org chart' },
  { key: 'attendance', label: 'Attendance & Biometrics', desc: 'Clock-in/out, shifts & biometric sync' },
  { key: 'leaves', label: 'Leave Management', desc: 'Leave policies, balances & approvals' },
  { key: 'payroll', label: 'Payroll Management', desc: 'Salary structures, runs & payslips' },
  { key: 'expenses', label: 'Expense Management', desc: 'Claims, receipts & payroll reimbursement' },
  { key: 'letters', label: 'Document Center', desc: 'Offer, appointment & experience letters' },
  { key: 'assets', label: 'Asset Management', desc: 'Track laptops, equipment & assignments' },
  { key: 'reports', label: 'Reports & Analytics', desc: 'Attendance, leave & payroll exports' },
  { key: 'helpdesk', label: 'Helpdesk & Support', desc: 'Employee tickets & equipment requests' },
  { key: 'announcements', label: 'Announcements', desc: 'Company-wide updates & popups' },
  { key: 'holidays', label: 'Holiday Calendar', desc: 'Annual holiday schedules & events' },
  { key: 'resignation', label: 'Resignation & Exit', desc: 'Notice period & offboarding workflow' },
]

export default function FreeTrialPage() {
  const navigate = useNavigate()
  const { loginWithTokens } = useAuth()
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({
    company_name: '',
    full_name: '',
    email: '',
    phone: '',
    password: '',
    confirm_password: '',
  })
  const [selectedPages, setSelectedPages] = useState([])
  const [productsOpen, setProductsOpen] = useState(false)
  const dropdownRef = useRef(null)

  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setProductsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  function toggleProduct(key) {
    setSelectedPages((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    )
  }

  function selectAll() {
    setSelectedPages(TRIAL_PRODUCTS.map((p) => p.key))
  }

  function clearAll() {
    setSelectedPages([])
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.company_name.trim() || !form.full_name.trim() || !form.email.trim() || !form.password) {
      toast.error('Please fill in all required fields.')
      return
    }
    if (form.password.length < 8) {
      toast.error('Password must be at least 8 characters long.')
      return
    }
    if (form.password !== form.confirm_password) {
      toast.error('Passwords do not match.')
      return
    }
    if (selectedPages.length === 0) {
      toast.error('Please select at least one product for your 3-day free trial.')
      return
    }

    setSubmitting(true)
    try {
      const { data } = await api.post('/api/public/free-trial/', {
        company_name: form.company_name.trim(),
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
        selected_pages: selectedPages,
      })
      loginWithTokens(data)
      toast.success('Your 3-day free trial workspace is ready!')
      navigate('/dashboard', { replace: true })
    } catch (err) {
      toast.error(messageFromError(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-28 pb-16 sm:pt-32 sm:pb-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left info column */}
        <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-28">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-xs font-bold text-blue-700 dark:text-blue-300">
            <Sparkles className="w-3.5 h-3.5" />
            3-Day Free Trial — No Credit Card Required
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
            Launch your custom HR workspace in 60 seconds
          </h1>

          <p className="text-slate-600 dark:text-slate-400 text-base leading-relaxed">
            Pick only the products your team wants to evaluate. Your organization gets instant 3-day access with your selected modules enabled.
          </p>

          <div className="space-y-3 pt-2">
            {[
              { icon: Clock, title: 'Instant 3-Day Access', text: 'Full hands-on workspace for 72 hours, automatically expiring after 3 days.' },
              { icon: CheckCircle2, title: 'Custom Product Selection', text: 'Test Payroll, Leaves, Attendance, Expenses, or the full suite.' },
              { icon: ShieldCheck, title: 'Dedicated Tenant Isolation', text: 'Your company data is isolated and ready to upgrade anytime.' },
            ].map((item) => (
              <div key={item.title} className="flex items-start gap-3 p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
                <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center shrink-0">
                  <item.icon className="w-4 h-4 text-[#0875e1] dark:text-blue-400" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">{item.title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{item.text}</p>
                </div>
              </div>
            ))}
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-[#0875e1] hover:underline">
              Sign in here
            </Link>
          </p>
        </div>

        {/* Right signup form */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl p-6 sm:p-8">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-1">Start Your 3-Day Free Trial</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
            Enter your company details and choose the products you want to try.
          </p>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Company Name *
                </label>
                <input
                  required
                  type="text"
                  placeholder="Acme Technologies"
                  value={form.company_name}
                  onChange={(e) => setForm({ ...form, company_name: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-[#0875e1] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Full Name *
                </label>
                <input
                  required
                  type="text"
                  placeholder="Jane Doe"
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-[#0875e1] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Work Email *
                </label>
                <input
                  required
                  type="email"
                  placeholder="you@company.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-[#0875e1] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Phone Number *
                </label>
                <input
                  required
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-[#0875e1] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Password (min 8 chars) *
                </label>
                <input
                  required
                  minLength={8}
                  type="password"
                  placeholder="Create a password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-[#0875e1] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Confirm Password *
                </label>
                <input
                  required
                  minLength={8}
                  type="password"
                  placeholder="Re-enter password"
                  value={form.confirm_password}
                  onChange={(e) => setForm({ ...form, confirm_password: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-[#0875e1] outline-none"
                />
              </div>
            </div>

            {/* Product selection dropdown */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800" ref={dropdownRef}>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Select Products for Your Trial ({selectedPages.length}/{TRIAL_PRODUCTS.length}) *
                </label>
                <div className="flex items-center gap-3 text-xs font-semibold">
                  <button type="button" onClick={selectAll} className="text-[#0875e1] hover:underline">
                    Select all
                  </button>
                  <button type="button" onClick={clearAll} className="text-slate-500 hover:underline">
                    Clear
                  </button>
                </div>
              </div>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setProductsOpen((o) => !o)}
                  className="w-full flex items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-left text-sm text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-[#0875e1] outline-none"
                >
                  <span className="truncate">
                    {selectedPages.length === 0
                      ? 'Choose products...'
                      : selectedPages.length === TRIAL_PRODUCTS.length
                        ? 'All products selected'
                        : `${selectedPages.length} ${selectedPages.length === 1 ? 'product' : 'products'} selected`}
                  </span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${productsOpen ? 'rotate-180' : ''}`} />
                </button>

                {productsOpen && (
                  <div className="mt-1.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl max-h-64 overflow-y-auto p-2 space-y-1">
                    {TRIAL_PRODUCTS.map((prod) => {
                      const checked = selectedPages.includes(prod.key)
                      return (
                        <label
                          key={prod.key}
                          className={`flex items-start gap-2.5 px-3 py-2 rounded-xl cursor-pointer transition-colors ${
                            checked
                              ? 'bg-blue-50/80 dark:bg-blue-950/40'
                              : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleProduct(prod.key)}
                            className="mt-0.5 rounded border-slate-300 text-[#0875e1] focus:ring-[#0875e1]"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-800 dark:text-slate-100">{prod.label}</p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">{prod.desc}</p>
                          </div>
                        </label>
                      )
                    })}
                  </div>
                )}
              </div>

              {selectedPages.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2.5">
                  {TRIAL_PRODUCTS.filter((p) => selectedPages.includes(p.key)).map((prod) => (
                    <span
                      key={prod.key}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-blue-50 text-[#0875e1] dark:bg-blue-950/50 dark:text-blue-300 border border-blue-100 dark:border-blue-800/60"
                    >
                      {prod.label}
                      <button
                        type="button"
                        onClick={() => toggleProduct(prod.key)}
                        className="hover:text-blue-900 dark:hover:text-white"
                        aria-label={`Remove ${prod.label}`}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 rounded-full bg-[#0875e1] hover:bg-[#0663c0] disabled:opacity-60 text-white font-bold py-3.5 px-6 text-sm shadow-lg shadow-blue-500/25 transition-all"
            >
              <span>{submitting ? 'Creating your workspace...' : 'Start 3-Day Free Trial'}</span>
              {!submitting && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
