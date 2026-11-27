import { 
  Eye, 
  EyeOff, 
  Sun, 
  Moon, 
  Lock, 
  Mail, 
  ArrowRight,
  Sparkles,
  MapPin,
  Zap,
  Users
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { messageFromError, tokenStore } from '../api/client'
import { useAuth } from '../context/AuthContext'
import SmartButton from '../components/ui/SmartButton'
import { useTheme } from '../context/ThemeContext'

export default function LoginPage() {
  const { login, user, loading: authLoading, defaultHome } = useAuth()
  const { theme, toggle } = useTheme()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo = location.state?.from?.pathname || defaultHome

  useEffect(() => {
    if (!authLoading && user) {
      const dest = user.is_superuser && !user.organization_id ? '/platform' : redirectTo
      navigate(dest, { replace: true })
    }
  }, [authLoading, user, navigate, redirectTo])

  const isPasswordError = Boolean(error && /incorrect password/i.test(error))

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const loggedIn = await login(email, password)
      const dest = loggedIn?.is_superuser && !loggedIn?.organization_id ? '/platform' : redirectTo
      navigate(dest, { replace: true })
    } catch (err) {
      setError(messageFromError(err))
    } finally {
      setLoading(false)
    }
  }

  if (authLoading && tokenStore.getAccess()) {
    return (
      <div className="relative grid min-h-screen place-items-center bg-slate-50 dark:bg-slate-950 p-4 font-sans">
        <div className="flex flex-col items-center gap-4 text-slate-600 dark:text-slate-400">
          <div className="h-11 w-11 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
          <p className="text-sm font-medium tracking-wide">Opening your worksphere...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen lg:h-screen w-full font-sans bg-white dark:bg-slate-900 flex flex-col lg:flex-row overflow-x-hidden lg:overflow-hidden selection:bg-brand-500/30">
      
      {/* Dynamic Keyframes for Fluid Moving Ambient HRMS Elements */}
      <style>{`
        @keyframes auraDrift1 {
          0%, 100% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(45px, -35px) scale(1.15); }
          66% { transform: translate(-30px, 30px) scale(0.92); }
        }
        @keyframes auraDrift2 {
          0%, 100% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(-40px, 40px) scale(0.9); }
          66% { transform: translate(35px, -25px) scale(1.12); }
        }
        @keyframes auraDrift3 {
          0%, 100% { transform: translate(0px, 0px) scale(1); }
          50% { transform: translate(30px, 45px) scale(1.18); }
        }
        @keyframes dashStream {
          to { stroke-dashoffset: -100; }
        }
        @keyframes hubBreathe {
          0%, 100% { transform: scale(1); box-shadow: 0 0 35px rgba(20, 184, 166, 0.3); }
          50% { transform: scale(1.05); box-shadow: 0 0 55px rgba(20, 184, 166, 0.55); }
        }
        @keyframes satelliteFloat1 {
          0%, 100% { transform: translate(0px, 0px); }
          50% { transform: translate(-6px, -10px); }
        }
        @keyframes satelliteFloat2 {
          0%, 100% { transform: translate(0px, 0px); }
          50% { transform: translate(6px, -11px); }
        }
        @keyframes satelliteFloat3 {
          0%, 100% { transform: translate(0px, 0px); }
          50% { transform: translate(5px, 8px); }
        }
        @keyframes pulseRing {
          0% { transform: scale(0.85); opacity: 0.45; }
          50% { transform: scale(1.08); opacity: 0.15; }
          100% { transform: scale(0.85); opacity: 0.45; }
        }
        @keyframes twinkle {
          0%, 100% { opacity: 0.2; transform: scale(0.8); }
          50% { opacity: 0.85; transform: scale(1.25); }
        }
      `}</style>

      {/* Left Panel: Deep Midnight Aurora with Moving HRMS Ecosystem (Desktop Only) */}
      <div className="hidden lg:flex lg:w-1/2 h-full relative overflow-hidden p-8 xl:p-14 flex-col justify-between text-white shrink-0 border-r border-slate-200/20 dark:border-slate-800">
        
        {/* Base Midnight Emerald Canvas */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#06181b] via-[#092224] to-[#0a1526]" />
        
        {/* Moving Fluid Ambient Light Orbs */}
        <div 
          className="absolute -top-16 -right-16 w-96 h-96 bg-teal-400/25 rounded-full blur-[90px] mix-blend-screen pointer-events-none"
          style={{ animation: 'auraDrift1 16s ease-in-out infinite' }}
        />
        <div 
          className="absolute top-1/4 -right-12 w-80 h-80 bg-emerald-500/20 rounded-full blur-[95px] mix-blend-screen pointer-events-none"
          style={{ animation: 'auraDrift2 20s ease-in-out infinite' }}
        />
        <div 
          className="absolute top-1/2 -left-12 w-80 h-80 bg-cyan-500/20 rounded-full blur-[100px] mix-blend-screen pointer-events-none"
          style={{ animation: 'auraDrift3 14s ease-in-out infinite' }}
        />
        <div 
          className="absolute -bottom-20 left-1/4 w-96 h-96 bg-indigo-600/25 rounded-full blur-[110px] pointer-events-none"
          style={{ animation: 'auraDrift1 22s ease-in-out infinite reverse' }}
        />

        {/* Floating Starlight Particles */}
        <div 
          className="absolute top-1/5 left-1/3 w-2 h-2 rounded-full bg-teal-200 blur-xs pointer-events-none"
          style={{ animation: 'twinkle 4s ease-in-out infinite' }}
        />
        <div 
          className="absolute top-2/3 right-1/4 w-2.5 h-2.5 rounded-full bg-cyan-200 blur-xs pointer-events-none"
          style={{ animation: 'twinkle 5s ease-in-out infinite 1.5s' }}
        />
        <div 
          className="absolute bottom-1/4 left-1/5 w-1.5 h-1.5 rounded-full bg-emerald-300 blur-xs pointer-events-none"
          style={{ animation: 'twinkle 6s ease-in-out infinite 3s' }}
        />

        {/* Top Header: Official Logo & Platform Tag */}
        <div className="relative z-10 flex items-center justify-between">
          <Link to="/" className="inline-block transition-transform hover:scale-[1.02]" title="GlobalWorkSphere Home">
            <img 
              src="/Sw%20logo/globalworkspherelogo.png" 
              alt="GlobalWorkSphere" 
              className="h-9 xl:h-10 w-auto object-contain brightness-0 invert" 
            />
          </Link>
          
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-semibold text-white/90 shadow-xs">
            <span>Enterprise HR & Payroll</span>
          </div>
        </div>

        {/* Middle Showcase: Dynamic Connected Workforce Ecosystem */}
        <div className="relative z-10 my-auto py-8 max-w-lg w-full mx-auto self-center flex items-center justify-center">
          
          {/* SVG Animated Connection Lines */}
          <svg className="absolute w-[440px] h-[280px] pointer-events-none overflow-visible" viewBox="0 0 440 280" fill="none">
            {/* Connection to Top-Left Satellite */}
            <path 
              d="M 220 140 Q 150 90 90 40" 
              stroke="url(#lineGrad1)" 
              strokeWidth="1.5" 
              strokeDasharray="5 5"
              style={{ animation: 'dashStream 18s linear infinite' }}
            />
            {/* Connection to Top-Right Satellite */}
            <path 
              d="M 220 140 Q 290 85 350 45" 
              stroke="url(#lineGrad2)" 
              strokeWidth="1.5" 
              strokeDasharray="5 5"
              style={{ animation: 'dashStream 22s linear infinite reverse' }}
            />
            {/* Connection to Bottom-Right Satellite */}
            <path 
              d="M 220 140 Q 270 200 310 235" 
              stroke="url(#lineGrad3)" 
              strokeWidth="1.5" 
              strokeDasharray="5 5"
              style={{ animation: 'dashStream 16s linear infinite' }}
            />
            <defs>
              <linearGradient id="lineGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#14b8a6" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#10b981" stopOpacity="0.2" />
              </linearGradient>
              <linearGradient id="lineGrad2" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.2" />
              </linearGradient>
              <linearGradient id="lineGrad3" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#10b981" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#14b8a6" stopOpacity="0.2" />
              </linearGradient>
            </defs>
          </svg>

          {/* Concentric Ambient Radar Pulse Rings */}
          <div 
            className="absolute w-52 h-52 rounded-full border border-teal-500/20 pointer-events-none"
            style={{ animation: 'pulseRing 8s ease-in-out infinite' }}
          />
          <div 
            className="absolute w-72 h-72 rounded-full border border-cyan-500/10 pointer-events-none"
            style={{ animation: 'pulseRing 12s ease-in-out infinite 2s' }}
          />

          {/* Center Glass Core */}
          <div 
            className="relative z-20 w-28 h-28 xl:w-32 xl:h-32 rounded-3xl bg-gradient-to-br from-teal-500/25 via-emerald-500/15 to-white/10 backdrop-blur-2xl border border-white/25 flex flex-col items-center justify-center shadow-[0_0_40px_rgba(20,184,166,0.35)] select-none"
            style={{ animation: 'hubBreathe 5s ease-in-out infinite' }}
          >
            <div className="w-10 h-10 xl:w-11 xl:h-11 rounded-2xl bg-teal-400/20 border border-teal-300/30 flex items-center justify-center mb-1 shadow-inner">
              <Sparkles className="w-5 h-5 text-teal-300 animate-pulse" />
            </div>
            <span className="text-[10px] xl:text-[11px] font-black uppercase tracking-wider text-teal-200">
              HRMS Cloud
            </span>
            <span className="text-[9px] text-white/60 font-mono tracking-tight">Active Sync</span>
          </div>

          {/* Satellite 1 (Top-Left): Live Geofence Attendance */}
          <div 
            className="absolute -top-6 -left-4 xl:-left-8 z-30 p-2.5 sm:p-3 rounded-2xl bg-white/[0.09] hover:bg-white/[0.14] backdrop-blur-xl border border-white/20 text-white shadow-xl flex items-center gap-2.5 transition-all duration-300"
            style={{ animation: 'satelliteFloat1 6s ease-in-out infinite' }}
          >
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-left">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-white">Live Attendance</span>
                <span className="relative flex h-1.5 w-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-400"></span>
                </span>
              </div>
              <div className="text-[10px] text-white/70">
                <span className="text-emerald-300 font-semibold">Biometric Sync</span> • Location Verified
              </div>
            </div>
          </div>

          {/* Satellite 2 (Top-Right): Active Global Workforce */}
          <div 
            className="absolute -top-4 -right-4 xl:-right-8 z-30 p-2.5 sm:p-3 rounded-2xl bg-white/[0.09] hover:bg-white/[0.14] backdrop-blur-xl border border-white/20 text-white shadow-xl flex items-center gap-2.5 transition-all duration-300"
            style={{ animation: 'satelliteFloat2 7s ease-in-out infinite 1s' }}
          >
            <div className="w-8 h-8 rounded-xl bg-cyan-500/20 border border-cyan-400/30 flex items-center justify-center shrink-0">
              <Users className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="text-left">
              <div className="text-xs font-bold text-white">Global Teams</div>
              <div className="text-[10px] text-white/70">
                <span className="text-cyan-300 font-semibold">Cross-Branch Rosters</span> • Org Hierarchy
              </div>
            </div>
          </div>

          {/* Satellite 3 (Bottom-Right): Automated Payroll Execution */}
          <div 
            className="absolute -bottom-8 right-0 xl:-right-4 z-30 p-2.5 sm:p-3 rounded-2xl bg-white/[0.09] hover:bg-white/[0.14] backdrop-blur-xl border border-white/20 text-white shadow-xl flex items-center gap-2.5 transition-all duration-300"
            style={{ animation: 'satelliteFloat3 8s ease-in-out infinite 0.5s' }}
          >
            <div className="w-8 h-8 rounded-xl bg-teal-500/20 border border-teal-400/30 flex items-center justify-center shrink-0">
              <Zap className="w-4 h-4 text-teal-300" />
            </div>
            <div className="text-left">
              <div className="text-xs font-bold text-white">Automated Payroll</div>
              <div className="text-[10px] text-white/70">
                <span className="text-teal-300 font-semibold">Statutory Compliance</span> • Direct Disbursal
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Typography & Brand Reassurance */}
        <div className="relative z-10 max-w-lg">
          <p className="text-teal-300/90 text-xs font-bold uppercase tracking-widest mb-2 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-teal-300" />
            Unified Workforce Management
          </p>
          <h2 className="text-2xl xl:text-3xl font-black tracking-tight leading-snug text-white drop-shadow-sm mb-3">
            Everything you need to manage, pay, and support your team.
          </h2>
          <p className="text-xs sm:text-[13px] text-white/75 font-normal leading-relaxed pt-2 border-t border-white/20">
            Built for modern organizations • Statutory tax compliance • Dedicated enterprise support
          </p>
        </div>
      </div>

      {/* Right Panel: Clean Authentication Area (Zero Scrollbar on Desktop, Fully Responsive on Mobile) */}
      <div className="w-full lg:w-1/2 min-h-screen lg:min-h-0 lg:h-full bg-white dark:bg-slate-900 flex flex-col justify-between p-5 sm:p-8 lg:p-12 xl:p-16 overflow-y-auto lg:overflow-hidden [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden relative transition-all">
        
        {/* Top Header Row with Mobile Logo & Theme Toggle */}
        <div className="flex items-center justify-between w-full shrink-0 mb-4 sm:mb-6 lg:mb-0">
          <Link to="/" className="lg:hidden inline-block" title="GlobalWorkSphere">
            <img 
              src="/Sw%20logo/globalworkspherelogo.png" 
              alt="GlobalWorkSphere" 
              className="h-8 sm:h-9 w-auto object-contain dark:brightness-0 dark:invert" 
            />
          </Link>
          <div className="hidden lg:block" />

          {/* Theme Toggle Button */}
          <button 
            onClick={toggle} 
            className="p-2 sm:p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-all duration-200 hover:scale-105 active:scale-95 shadow-xs ml-auto"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
          </button>
        </div>

        {/* Center: Main Authentication Form Container */}
        <div className="max-w-md w-full mx-auto my-auto py-2 sm:py-6">
          
          {/* Desktop Logo & Headings */}
          <div className="mb-4 sm:mb-7">
            <Link to="/" className="hidden lg:inline-block mb-4" title="GlobalWorkSphere">
              <img 
                src="/Sw%20logo/globalworkspherelogo.png" 
                alt="GlobalWorkSphere" 
                className="h-9 w-auto object-contain dark:brightness-0 dark:invert" 
              />
            </Link>
            
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-black tracking-tight text-slate-900 dark:text-white mb-1.5 sm:mb-2">
              Sign in to your worksphere
            </h1>
            <p className="text-xs sm:text-[13px] font-normal text-slate-500 dark:text-slate-400 leading-relaxed max-w-sm">
              Enter your corporate credentials to access your organization's unified HR, payroll, and attendance portal.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={submit} className="space-y-3.5 sm:space-y-5">
            {error && !isPasswordError && (
              <div className="rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 p-3.5 text-xs sm:text-sm text-rose-800 dark:text-rose-300 flex items-start gap-2.5 shadow-xs">
                <div className="mt-0.5 bg-rose-100 dark:bg-rose-900/50 p-1 rounded-full shrink-0">
                  <EyeOff size={13} className="text-rose-600 dark:text-rose-400" />
                </div>
                <div className="flex-1 leading-snug">
                  <span className="font-semibold block mb-0.5">Authentication Failed</span>
                  {error}
                </div>
              </div>
            )}

            {/* Email Field */}
            <div className="space-y-1.5">
              <label className="text-[12px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 block">
                Work Email
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  className="w-full pl-10 pr-4 py-2.5 sm:py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/60 text-base sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-brand-500 focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-4 focus:ring-brand-500/10 shadow-xs transition-all duration-200"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[12px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  Password
                </label>
                <Link 
                  to="/forgot-password" 
                  tabIndex={1} 
                  className="text-[12px] font-semibold text-brand-600 dark:text-brand-400 hover:underline transition-colors"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  className="w-full pl-10 pr-11 py-2.5 sm:py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/60 text-base sm:text-sm tracking-wide text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 placeholder:tracking-normal focus:border-brand-500 focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-4 focus:ring-brand-500/10 shadow-xs transition-all duration-200"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                  tabIndex={-1}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {isPasswordError && (
                <p className="text-xs text-rose-500 dark:text-rose-400 mt-1 flex items-center gap-1.5 font-medium">
                  <EyeOff size={13} /> Incorrect password. Please try again.
                </p>
              )}
            </div>

            {/* Submit Button */}
            <div className="pt-1.5 sm:pt-2">
              <SmartButton 
                type="submit" 
                loading={loading} 
                className="w-full rounded-xl bg-gradient-to-r from-brand-600 to-brand-700 hover:from-brand-500 hover:to-brand-600 text-white font-bold py-3 sm:py-3.5 text-sm sm:text-[15px] shadow-lg shadow-brand-600/25 hover:shadow-brand-600/35 active:scale-[0.99] transition-all duration-200 border-0 flex items-center justify-center gap-2"
              >
                Sign in to worksphere
                <ArrowRight className="w-4 h-4" />
              </SmartButton>
            </div>
          </form>
        </div>

        {/* Bottom Help Desk Link */}
        <div className="pt-3 sm:pt-4 border-t border-slate-100 dark:border-slate-800/80 text-center text-xs text-slate-500 dark:text-slate-400 shrink-0">
          Need access or account assistance?{' '}
          <Link to="/contact" className="font-semibold text-brand-600 dark:text-brand-400 hover:underline">
            Contact your worksphere admin
          </Link>
        </div>
      </div>
    </div>
  )
}