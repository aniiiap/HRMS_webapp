import React, { useRef } from 'react';
import { ShieldCheck, BarChart3, Users, Clock, Calendar, Mail, FileText, Headphones, Calculator, IndianRupee, CheckCircle2, Send, ArrowRight, Building2, Sparkles, Briefcase, MessageSquare } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';

export default function ProductsPage() {
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const timelineRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ["start center", "end center"]
  });

  const progressHeight = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  const modules = [
    {
      title: 'Core HR & Employee Directory', link: '/products/core-hr-database',
      desc: 'Maintain a single source of truth for all employee data. Track personal details, job history, and documents securely.',
      icon: <Users className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />,
      color: 'bg-indigo-50 dark:bg-indigo-900/30',
      iconAnim: { hover: { scale: [1, 1.1, 1] } }
    },
    {
      title: 'Time & Attendance', link: '/products/attendance',
      desc: 'Track hours worked with precision. Support for web clock-in, biometric integration, and flexible shift scheduling.',
      icon: <Clock className="h-6 w-6 text-blue-600 dark:text-blue-400" />,
      color: 'bg-blue-50 dark:bg-blue-900/30',
      iconAnim: { hover: { rotate: [0, -15, 15, -5, 0] } }
    },
    {
      title: 'Automated Payroll', link: '/products/payroll-management',
      desc: 'Run payroll in minutes not days. Automatically calculates deductions, taxes, and generates compliant payslips.',
      icon: <BarChart3 className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />,
      color: 'bg-emerald-50 dark:bg-emerald-900/30',
      iconAnim: { hover: { y: [0, -4, 0] } }
    },
    {
      title: 'Leave & Time-off', link: '/products/leave-management',
      desc: 'Customizable leave policies, automated accruals, and a multi-level approval workflow that managers love.',
      icon: <Calendar className="h-6 w-6 text-amber-600 dark:text-amber-400" />,
      color: 'bg-amber-50 dark:bg-amber-900/30',
      iconAnim: { hover: { rotate: [0, -10, 10, 0] } }
    },
    {
      title: 'Helpdesk & Ticketing', link: '/products/employee-self-service',
      desc: 'Internal support made easy. Let employees raise HR or IT requests and track them to resolution.',
      icon: <Headphones className="h-6 w-6 text-rose-600 dark:text-rose-400" />,
      color: 'bg-rose-50 dark:bg-rose-900/30',
      iconAnim: { hover: { y: [0, -6, 0, -3, 0] } },
      isFeatured: true
    },
    {
      title: 'Letter & Document Generation', link: '/products/document-center',
      desc: 'Create beautiful templates for offer letters, relieving letters, and more, instantly populated with employee data.',
      icon: <FileText className="h-6 w-6 text-cyan-600 dark:text-cyan-400" />,
      color: 'bg-cyan-50 dark:bg-cyan-900/30',
      iconAnim: { hover: { scale: [1, 1.15, 1], opacity: [1, 0.8, 1] } }
    },
    {
      title: 'Enterprise Security', link: '/products/statutory-compliance',
      desc: 'Multi-tenant architecture ensuring complete data isolation, role-based access control, and comprehensive audit trails.',
      icon: <ShieldCheck className="h-6 w-6 text-purple-600 dark:text-purple-400" />,
      color: 'bg-purple-50 dark:bg-purple-900/30',
      iconAnim: { hover: { scale: [1, 1.1, 1] } }
    },
    {
      title: 'Automated Communications', link: '/products/performance-growth',
      desc: 'Built-in email notifications for approvals, announcements, and payroll updates to keep everyone in the loop.',
      icon: <Mail className="h-6 w-6 text-orange-600 dark:text-orange-400" />,
      color: 'bg-orange-50 dark:bg-orange-900/30',
      iconAnim: { hover: { x: [0, 5, 0], y: [0, -5, 0] } }
    },
  ];

  const gridVariants = {
    hidden: {},
    show: {
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } }
  };

  return (
    <div className="bg-white dark:bg-slate-900">
      
      {/* Hero Section - Recruvo-Style Modern Connected Ecosystem */}
      <div className="relative overflow-hidden bg-gradient-to-b from-slate-50/90 via-white to-slate-50/60 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 border-b border-slate-200/80 dark:border-slate-800 pt-28 sm:pt-32 lg:pt-36 pb-20 lg:pb-28">
        
        {/* Soft Ambient Radiance & Subtle Grid */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f015_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f015_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#33415515_1px,transparent_1px),linear-gradient(to_bottom,#33415515_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[450px] rounded-full bg-gradient-to-tr from-purple-500/10 via-indigo-500/10 to-blue-500/10 dark:from-purple-500/15 dark:via-indigo-500/15 dark:to-blue-500/15 blur-[120px] pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 z-10">
          
          {/* Main Visual Arena with Desktop Connected Network */}
          <div className="relative lg:min-h-[500px] flex flex-col items-center justify-center text-center">
            
            {/* Desktop SVG Curved Connection Lines with Animated Pulses */}
            <svg 
              className="absolute inset-0 w-full h-full pointer-events-none hidden lg:block overflow-visible" 
              viewBox="0 0 1200 500" 
              fill="none"
            >
              {/* Curve from Central Core to Left Chat Badge */}
              <motion.path 
                d="M 600 65 C 500 65, 410 90, 360 115" 
                stroke="currentColor" 
                strokeDasharray="6 6" 
                className="text-slate-300 dark:text-slate-700" 
                strokeWidth="1.5"
                animate={!prefersReducedMotion ? { strokeDashoffset: [0, -24] } : {}}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              />
              {/* Curve from Left Chat Badge to Left Photo Card */}
              <motion.path 
                d="M 360 115 C 300 135, 230 150, 160 170" 
                stroke="currentColor" 
                strokeDasharray="6 6" 
                className="text-slate-300 dark:text-slate-700" 
                strokeWidth="1.5"
                animate={!prefersReducedMotion ? { strokeDashoffset: [0, -24] } : {}}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              />
              {/* Curve from Left Photo Card down to Orange Briefcase */}
              <motion.path 
                d="M 160 270 C 150 310, 155 350, 180 380" 
                stroke="currentColor" 
                strokeDasharray="6 6" 
                className="text-slate-300 dark:text-slate-700" 
                strokeWidth="1.5"
                animate={!prefersReducedMotion ? { strokeDashoffset: [0, -24] } : {}}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              />
              {/* Curve from Central Core to Right User Badge */}
              <motion.path 
                d="M 600 65 C 700 65, 790 90, 840 115" 
                stroke="currentColor" 
                strokeDasharray="6 6" 
                className="text-slate-300 dark:text-slate-700" 
                strokeWidth="1.5"
                animate={!prefersReducedMotion ? { strokeDashoffset: [0, -24] } : {}}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              />
              {/* Curve from Right User Badge to Right Photo Card */}
              <motion.path 
                d="M 840 115 C 900 135, 970 150, 1040 170" 
                stroke="currentColor" 
                strokeDasharray="6 6" 
                className="text-slate-300 dark:text-slate-700" 
                strokeWidth="1.5"
                animate={!prefersReducedMotion ? { strokeDashoffset: [0, -24] } : {}}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              />
              {/* Curve from Right Photo Card down to Security Badge */}
              <motion.path 
                d="M 1040 270 C 1050 310, 1045 350, 1020 380" 
                stroke="currentColor" 
                strokeDasharray="6 6" 
                className="text-slate-300 dark:text-slate-700" 
                strokeWidth="1.5"
                animate={!prefersReducedMotion ? { strokeDashoffset: [0, -24] } : {}}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              />
            </svg>

            {/* Central Glowing Core Icon with Pulse Animation (Desktop Connected Hub - Hidden on Mobile) */}
            <motion.div 
              className="hidden lg:block relative z-20 mb-6 group cursor-pointer"
              initial={!prefersReducedMotion ? { scale: 0.8, opacity: 0 } : {}}
              animate={!prefersReducedMotion ? { scale: 1, opacity: 1, y: [0, -6, 0] } : {}}
              transition={{ 
                scale: { duration: 0.6, ease: "easeOut" },
                opacity: { duration: 0.6 },
                y: { duration: 4, repeat: Infinity, ease: "easeInOut" }
              }}
              whileHover={!prefersReducedMotion ? { scale: 1.08 } : {}}
            >
              <motion.div 
                className="absolute -inset-2 bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 rounded-3xl blur-md opacity-40 group-hover:opacity-75 transition-opacity duration-500"
                animate={!prefersReducedMotion ? { opacity: [0.35, 0.7, 0.35] } : {}}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              />
              <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-indigo-600 via-purple-600 to-blue-600 shadow-xl shadow-indigo-500/30 flex items-center justify-center text-white ring-4 sm:ring-8 ring-white dark:ring-slate-900 transition-transform duration-300">
                <motion.div
                  animate={!prefersReducedMotion ? { rotate: [0, 8, -8, 0] } : {}}
                  transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                >
                  <Sparkles className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
                </motion.div>
              </div>
            </motion.div>

            {/* Left Floating Elements (Desktop) with Bobbing Motion */}
            <motion.div 
              className="hidden lg:block absolute left-2 xl:left-8 top-12 z-20"
              initial={!prefersReducedMotion ? { x: -35, opacity: 0 } : {}}
              animate={!prefersReducedMotion ? { x: 0, opacity: 1, y: [0, -9, 0] } : {}}
              transition={{ 
                x: { duration: 0.7, ease: "easeOut" },
                opacity: { duration: 0.7 },
                y: { duration: 5, repeat: Infinity, ease: "easeInOut" }
              }}
            >
              {/* Left Photo Card */}
              <motion.div 
                className="relative group p-2.5 bg-white dark:bg-slate-800 rounded-2xl shadow-xl shadow-slate-200/70 dark:shadow-slate-950/70 border border-slate-200/90 dark:border-slate-700 -rotate-3 w-48 xl:w-56 text-left cursor-pointer"
                whileHover={!prefersReducedMotion ? { scale: 1.05, rotate: 0, transition: { duration: 0.3 } } : {}}
              >
                {/* Floating Notification Dot with Pulse */}
                <div className="absolute -top-2.5 -left-2.5 w-6 h-6 rounded-full bg-blue-600 ring-4 ring-white dark:ring-slate-900 shadow-md flex items-center justify-center">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                  <span className="relative w-2 h-2 rounded-full bg-white"></span>
                </div>
                <div className="overflow-hidden rounded-xl h-36 xl:h-44 bg-slate-100 dark:bg-slate-700">
                  <motion.img 
                    src="/hero-card-2.jpg" 
                    alt="Workforce Collaboration" 
                    className="w-full h-full object-cover object-top"
                    whileHover={!prefersReducedMotion ? { scale: 1.08 } : {}}
                    transition={{ duration: 0.5 }}
                  />
                </div>
                <div className="pt-2 px-1 flex items-center justify-between text-[11px] font-bold text-slate-700 dark:text-slate-200">
                  <span>Cross-Functional Team</span>
                  <span className="text-blue-600 dark:text-blue-400 font-semibold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></span>
                    Active
                  </span>
                </div>
              </motion.div>
            </motion.div>

            {/* Floating Left Nodes with Physics */}
            <motion.div 
              className="hidden lg:flex absolute left-[26%] top-12 z-20 w-11 h-11 rounded-2xl bg-emerald-500 text-white items-center justify-center shadow-lg shadow-emerald-500/25 ring-4 ring-white dark:ring-slate-900 cursor-pointer"
              animate={!prefersReducedMotion ? { y: [0, -7, 0], x: [0, 2, 0] } : {}}
              transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut" }}
              whileHover={!prefersReducedMotion ? { scale: 1.25, rotate: 10 } : {}}
            >
              <MessageSquare className="w-5 h-5" />
            </motion.div>

            <motion.div 
              className="hidden lg:flex absolute left-[10%] top-[340px] z-20 w-11 h-11 rounded-2xl bg-orange-500 text-white items-center justify-center shadow-lg shadow-orange-500/25 ring-4 ring-white dark:ring-slate-900 cursor-pointer"
              animate={!prefersReducedMotion ? { y: [0, -8, 0] } : {}}
              transition={{ duration: 4.6, repeat: Infinity, ease: "easeInOut", delay: 1 }}
              whileHover={!prefersReducedMotion ? { scale: 1.25, rotate: 12 } : {}}
            >
              <Briefcase className="w-5 h-5" />
            </motion.div>

            {/* Right Floating Elements (Desktop) with Offset Bobbing */}
            <motion.div 
              className="hidden lg:block absolute right-2 xl:right-8 top-12 z-20"
              initial={!prefersReducedMotion ? { x: 35, opacity: 0 } : {}}
              animate={!prefersReducedMotion ? { x: 0, opacity: 1, y: [0, 9, 0] } : {}}
              transition={{ 
                x: { duration: 0.7, ease: "easeOut", delay: 0.1 },
                opacity: { duration: 0.7, delay: 0.1 },
                y: { duration: 5.5, repeat: Infinity, ease: "easeInOut", delay: 0.4 }
              }}
            >
              {/* Right Photo Card - Featuring Pinterest Reference */}
              <motion.div 
                className="relative group p-2.5 bg-white dark:bg-slate-800 rounded-2xl shadow-xl shadow-slate-200/70 dark:shadow-slate-950/70 border border-slate-200/90 dark:border-slate-700 rotate-3 w-48 xl:w-56 text-left cursor-pointer"
                whileHover={!prefersReducedMotion ? { scale: 1.05, rotate: 0, transition: { duration: 0.3 } } : {}}
              >
                {/* Floating Notification Dot with Pulse */}
                <div className="absolute -top-2.5 -right-2.5 w-6 h-6 rounded-full bg-orange-500 ring-4 ring-white dark:ring-slate-900 shadow-md flex items-center justify-center">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                  <span className="relative w-2 h-2 rounded-full bg-white"></span>
                </div>
                <div className="overflow-hidden rounded-xl h-36 xl:h-44 bg-slate-100 dark:bg-slate-700">
                  <motion.img 
                    src="/hero-card-1.jpg" 
                    alt="Employee Experience" 
                    className="w-full h-full object-cover object-top"
                    whileHover={!prefersReducedMotion ? { scale: 1.08 } : {}}
                    transition={{ duration: 0.5 }}
                  />
                </div>
                <div className="pt-2 px-1 flex items-center justify-between text-[11px] font-bold text-slate-700 dark:text-slate-200">
                  <span>Employee Self-Service</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    100% Synced
                  </span>
                </div>
              </motion.div>
            </motion.div>

            {/* Floating Right Nodes with Physics */}
            <motion.div 
              className="hidden lg:flex absolute right-[26%] top-12 z-20 w-11 h-11 rounded-2xl bg-blue-600 text-white items-center justify-center shadow-lg shadow-blue-500/25 ring-4 ring-white dark:ring-slate-900 cursor-pointer"
              animate={!prefersReducedMotion ? { y: [0, 7, 0], x: [0, -2, 0] } : {}}
              transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
              whileHover={!prefersReducedMotion ? { scale: 1.25, rotate: -10 } : {}}
            >
              <Users className="w-5 h-5" />
            </motion.div>

            <motion.div 
              className="hidden lg:flex absolute right-[10%] top-[340px] z-20 w-11 h-11 rounded-2xl bg-indigo-600 text-white items-center justify-center shadow-lg shadow-indigo-500/25 ring-4 ring-white dark:ring-slate-900 cursor-pointer"
              animate={!prefersReducedMotion ? { y: [0, 8, 0] } : {}}
              transition={{ duration: 4.4, repeat: Infinity, ease: "easeInOut", delay: 0.7 }}
              whileHover={!prefersReducedMotion ? { scale: 1.25, rotate: -12 } : {}}
            >
              <ShieldCheck className="w-5 h-5" />
            </motion.div>

            {/* Center Content: Exact Brand Copy & Clean Action Buttons */}
            <motion.div 
              className="relative z-10 max-w-3xl mx-auto px-4"
              initial={!prefersReducedMotion ? { opacity: 0, y: 25 } : {}}
              animate={!prefersReducedMotion ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.7, ease: "easeOut" }}
            >
              
              {/* Eyebrow Tag */}
              <motion.div 
                className="text-brand-600 dark:text-brand-400 font-bold tracking-wider text-xs sm:text-sm uppercase mb-4"
                initial={!prefersReducedMotion ? { opacity: 0, y: 10 } : {}}
                animate={!prefersReducedMotion ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.5, delay: 0.1 }}
              >
                HR & Payroll Software
              </motion.div>

              {/* Headline */}
              <motion.h1 
                className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-[1.12] mb-6"
                initial={!prefersReducedMotion ? { opacity: 0, y: 15 } : {}}
                animate={!prefersReducedMotion ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, delay: 0.2 }}
              >
                Everything you need <span className="text-brand-500">in one platform</span>
              </motion.h1>

              {/* Subheadline */}
              <motion.p 
                className="text-base sm:text-lg lg:text-xl text-slate-600 dark:text-slate-300 mb-8 sm:mb-10 leading-relaxed max-w-2xl mx-auto"
                initial={!prefersReducedMotion ? { opacity: 0, y: 15 } : {}}
                animate={!prefersReducedMotion ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, delay: 0.3 }}
              >
                GlobalWorkSphere eliminates the need for fragmented tools. Compute salaries, sync attendance, and manage your entire workforce — <span className="italic text-brand-600 dark:text-brand-400 font-medium">all from a single, unified dashboard.</span>
              </motion.p>

              {/* CTA Action Buttons with Micro-Interactions */}
              <motion.div 
                className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8"
                initial={!prefersReducedMotion ? { opacity: 0, y: 15 } : {}}
                animate={!prefersReducedMotion ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, delay: 0.4 }}
              >
                <motion.div
                  whileHover={!prefersReducedMotion ? { scale: 1.04, y: -2 } : {}}
                  whileTap={!prefersReducedMotion ? { scale: 0.98 } : {}}
                  transition={{ duration: 0.2 }}
                >
                  <Link 
                    to="/demo" 
                    className="inline-flex items-center justify-center px-8 py-4 text-base font-bold rounded-full text-white bg-brand-600 hover:bg-brand-700 shadow-lg shadow-brand-500/30 transition-shadow"
                  >
                    Start Your Free Trial <span className="ml-2">→</span>
                  </Link>
                </motion.div>

                <motion.div
                  whileHover={!prefersReducedMotion ? { scale: 1.04, y: -2 } : {}}
                  whileTap={!prefersReducedMotion ? { scale: 0.98 } : {}}
                  transition={{ duration: 0.2 }}
                >
                  <Link 
                    to="/demo" 
                    className="inline-flex items-center justify-center px-8 py-4 text-base font-semibold rounded-full text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 hover:border-brand-300 dark:hover:border-brand-600 transition-colors shadow-sm"
                  >
                    Book a Demo
                  </Link>
                </motion.div>
              </motion.div>

              {/* 3 Feature Verification Badges with Stagger & Hover */}
              <motion.div 
                className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-400"
                initial={!prefersReducedMotion ? { opacity: 0, y: 10 } : {}}
                animate={!prefersReducedMotion ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, delay: 0.5 }}
              >
                <motion.div 
                  className="flex items-center gap-2 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm px-4 py-2 rounded-full border border-slate-200/80 dark:border-slate-700 shadow-sm cursor-default"
                  whileHover={!prefersReducedMotion ? { scale: 1.05, y: -1 } : {}}
                >
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  <span>Automated Tax Filing</span>
                </motion.div>

                <motion.div 
                  className="flex items-center gap-2 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm px-4 py-2 rounded-full border border-slate-200/80 dark:border-slate-700 shadow-sm cursor-default"
                  whileHover={!prefersReducedMotion ? { scale: 1.05, y: -1 } : {}}
                >
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  <span>One-click Bank Payouts</span>
                </motion.div>

                <motion.div 
                  className="flex items-center gap-2 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm px-4 py-2 rounded-full border border-slate-200/80 dark:border-slate-700 shadow-sm cursor-default"
                  whileHover={!prefersReducedMotion ? { scale: 1.05, y: -1 } : {}}
                >
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  <span>100% Data Security</span>
                </motion.div>
              </motion.div>

            </motion.div>

          </div>

        </div>
      </div>

      {/* Cards Section */}
      <div className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20">
        <motion.div 
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-20"
          variants={!prefersReducedMotion ? gridVariants : {}}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-50px" }}
        >
          {modules.map((m, i) => (
            <motion.div 
              key={i} 
              variants={!prefersReducedMotion ? cardVariants : {}}
              whileHover={!prefersReducedMotion ? "hover" : {}}
              onClick={() => m.link ? navigate(m.link) : null}
              className="group relative p-8 rounded-[2rem] bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-brand-300 dark:hover:border-brand-700 transition-colors overflow-hidden cursor-pointer"
            >
              {/* Card Hover Lift & Shadow */}
              <motion.div 
                className="absolute inset-0 bg-white dark:bg-slate-800 rounded-[2rem] shadow-sm pointer-events-none"
                variants={{
                  hover: { 
                    y: -4, 
                    boxShadow: "0 20px 40px -10px rgba(15, 122, 108, 0.15)",
                    transition: { duration: 0.3 }
                  }
                }}
              />

              {/* Glow reveal on hover */}
              <div className="absolute inset-0 bg-gradient-to-br from-brand-50/50 via-transparent to-transparent dark:from-brand-900/20 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none rounded-[2rem]"></div>
              
              {/* Featured Indicator */}
              {m.isFeatured && (
                <div className="absolute top-6 right-6 flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-brand-500"></span>
                </div>
              )}

              <div className="relative z-10 flex flex-col items-start">
                <motion.div 
                  variants={!prefersReducedMotion ? m.iconAnim : {}}
                  transition={{ duration: 0.4 }}
                  className={`h-16 w-16 rounded-2xl flex items-center justify-center mb-8 shadow-sm ${m.color}`}
                >
                  {m.icon}
                </motion.div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">{m.title}</h3>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{m.desc}</p>
              </div>
              
              {/* Decorative circle that expands on hover */}
              <div className="absolute -bottom-16 -right-16 w-32 h-32 rounded-full bg-brand-50 dark:bg-brand-900/10 opacity-0 group-hover:opacity-100 group-hover:scale-[2.5] transition-all duration-700 ease-out pointer-events-none"></div>
            </motion.div>
          ))}
        </motion.div>

        {/* Six Checkpoints Section */}
        <div className="mt-32 mb-24 relative" ref={timelineRef}>
          <div className="text-center max-w-3xl mx-auto mb-16 relative z-10">
            <h2 className="text-3xl md:text-5xl font-extrabold text-slate-900 dark:text-white mb-6">
              Six checkpoints from inputs to money in accounts
            </h2>
            <p className="text-xl text-slate-600 dark:text-slate-400">
              Every stage is explicit, reviewable and reversible — until you press disburse.
            </p>
          </div>

          {/* Vertical Progress Line (Desktop) */}
          <div className="hidden lg:block absolute left-[50%] top-[250px] bottom-[100px] w-1 bg-slate-200 dark:bg-slate-700 -translate-x-1/2 z-0 rounded-full overflow-hidden">
            <motion.div 
              className="w-full bg-brand-500 origin-top" 
              style={{ height: prefersReducedMotion ? '100%' : progressHeight }}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-24 gap-y-12 relative z-10">
            
            {/* Step 1 */}
            <motion.div 
              className="relative p-8 rounded-[2rem] bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 lg:justify-self-end lg:w-full max-w-lg group hover:border-brand-300 transition-colors"
              whileInView={!prefersReducedMotion ? "active" : "active"}
              initial={!prefersReducedMotion ? "inactive" : "active"}
              viewport={{ margin: "-20% 0px -20% 0px" }}
              variants={{
                inactive: { opacity: 0.8 },
                active: { opacity: 1 }
              }}
            >
              <motion.div 
                className="absolute top-8 right-8 text-6xl font-black text-slate-200/50 dark:text-slate-700/30 transition-colors"
                variants={{
                  inactive: { opacity: 0.1, scale: 0.9 },
                  active: { opacity: 1, scale: 1, color: "rgba(203, 213, 225, 1)" } // subtle highlight
                }}
              >
                01
              </motion.div>
              <div className="h-12 w-12 rounded-full bg-brand-100 dark:bg-brand-900/50 flex items-center justify-center mb-6 text-brand-600 dark:text-brand-400 overflow-hidden">
                <motion.div
                  variants={{ active: { rotate: [0, -15, 15, 0], transition: { duration: 0.5, repeat: Infinity, repeatDelay: 3 } } }}
                >
                  <Clock className="h-6 w-6" />
                </motion.div>
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3 relative z-10">Sync Attendance & Leave</h3>
              <p className="text-slate-600 dark:text-slate-400 relative z-10">Inputs are gathered automatically from biometrics and self-service portals to calculate payable days.</p>
            </motion.div>
            
            {/* Step 2 */}
            <motion.div 
              className="relative p-8 rounded-[2rem] bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 lg:justify-self-start lg:w-full max-w-lg  group hover:border-indigo-300 transition-colors"
              whileInView={!prefersReducedMotion ? "active" : "active"}
              initial={!prefersReducedMotion ? "inactive" : "active"}
              viewport={{ margin: "-20% 0px -20% 0px" }}
            >
              <motion.div 
                className="absolute top-8 right-8 text-6xl font-black text-slate-200/50 dark:text-slate-700/30 transition-colors"
                variants={{
                  inactive: { opacity: 0.1, scale: 0.9 },
                  active: { opacity: 1, scale: 1 }
                }}
              >02</motion.div>
              <div className="h-12 w-12 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center mb-6 text-indigo-600 dark:text-indigo-400">
                <motion.div variants={{ active: { y: [0, 2, 0], scale: [1, 0.9, 1], transition: { duration: 0.4, repeat: Infinity, repeatDelay: 2 } } }}>
                  <Calculator className="h-6 w-6" />
                </motion.div>
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3 relative z-10">Handle Deductions</h3>
              <p className="text-slate-600 dark:text-slate-400 relative z-10">Statutory compliances like PF, ESI, PT, and TDS are calculated precisely with built-in formulas.</p>
            </motion.div>

            {/* Step 3 */}
            <motion.div 
              className="relative p-8 rounded-[2rem] bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 lg:justify-self-end lg:w-full max-w-lg  group hover:border-blue-300 transition-colors"
              whileInView={!prefersReducedMotion ? "active" : "active"}
              initial={!prefersReducedMotion ? "inactive" : "active"}
              viewport={{ margin: "-20% 0px -20% 0px" }}
            >
              <motion.div 
                className="absolute top-8 right-8 text-6xl font-black text-slate-200/50 dark:text-slate-700/30 transition-colors"
                variants={{
                  inactive: { opacity: 0.1, scale: 0.9 },
                  active: { opacity: 1, scale: 1 }
                }}
              >03</motion.div>
              <div className="h-12 w-12 rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center mb-6 text-blue-600 dark:text-blue-400">
                <motion.div variants={{ active: { scale: [1, 1.1, 1], rotateY: [0, 15, 0], transition: { duration: 0.5, repeat: Infinity, repeatDelay: 2.5 } } }}>
                  <FileText className="h-6 w-6" />
                </motion.div>
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3 relative z-10">Review Salary Register</h3>
              <p className="text-slate-600 dark:text-slate-400 relative z-10">A detailed, reviewable draft is generated. Check every number before moving forward.</p>
            </motion.div>

            {/* Step 4 */}
            <motion.div 
              className="relative p-8 rounded-[2rem] bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 lg:justify-self-start lg:w-full max-w-lg  group hover:border-emerald-300 transition-colors"
              whileInView={!prefersReducedMotion ? "active" : "active"}
              initial={!prefersReducedMotion ? "inactive" : "active"}
              viewport={{ margin: "-20% 0px -20% 0px" }}
            >
              <motion.div 
                className="absolute top-8 right-8 text-6xl font-black text-slate-200/50 dark:text-slate-700/30 transition-colors"
                variants={{
                  inactive: { opacity: 0.1, scale: 0.9 },
                  active: { opacity: 1, scale: 1 }
                }}
              >04</motion.div>
              <div className="h-12 w-12 rounded-full bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center mb-6 text-emerald-600 dark:text-emerald-400">
                <motion.div variants={{ active: { scale: [0.8, 1.2, 1], transition: { duration: 0.4, repeat: Infinity, repeatDelay: 3 } } }}>
                  <CheckCircle2 className="h-6 w-6" />
                </motion.div>
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3 relative z-10">One-Tap Approvals</h3>
              <p className="text-slate-600 dark:text-slate-400 relative z-10">Route the finalized payroll batch to managers and finance heads for a final sign-off.</p>
            </motion.div>

            {/* Step 5 - Highlighted */}
            <motion.div 
              className="relative p-8 rounded-[2rem] bg-white dark:bg-slate-800 border-2 border-brand-500 shadow-xl shadow-brand-500/15 z-10 lg:justify-self-end lg:w-full max-w-lg "
              whileInView={!prefersReducedMotion ? "active" : "active"}
              initial={!prefersReducedMotion ? "inactive" : "active"}
              viewport={{ margin: "-20% 0px -20% 0px" }}
              animate={!prefersReducedMotion ? { boxShadow: ["0 0 0px 0px rgba(15, 122, 108, 0)", "0 0 25px 2px rgba(15, 122, 108, 0.4)", "0 0 0px 0px rgba(15, 122, 108, 0)"] } : {}}
              transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
            >
              <motion.div 
                className="absolute top-8 right-8 text-6xl font-black text-brand-100/60 dark:text-brand-900/40"
                variants={{
                  inactive: { opacity: 0.3, scale: 0.95 },
                  active: { opacity: 1, scale: 1.05 }
                }}
              >05</motion.div>
              <div className="h-12 w-12 rounded-full bg-gradient-to-r from-brand-600 to-indigo-600 flex items-center justify-center mb-6 text-white shadow-md">
                <motion.div variants={{ active: { rotateY: [0, 180, 360], scale: [1, 1.1, 1], transition: { duration: 1, repeat: Infinity, repeatDelay: 2 } } }}>
                  <IndianRupee className="h-6 w-6" />
                </motion.div>
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3 relative z-10">Disburse Salaries</h3>
              <p className="text-slate-600 dark:text-slate-400 relative z-10">Press disburse to securely route money directly into your employees' bank accounts in one click.</p>
            </motion.div>

            {/* Step 6 */}
            <motion.div 
              className="relative p-8 rounded-[2rem] bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 lg:justify-self-start lg:w-full max-w-lg  group hover:border-purple-300 transition-colors"
              whileInView={!prefersReducedMotion ? "active" : "active"}
              initial={!prefersReducedMotion ? "inactive" : "active"}
              viewport={{ margin: "-20% 0px -20% 0px" }}
            >
              <motion.div 
                className="absolute top-8 right-8 text-6xl font-black text-slate-200/50 dark:text-slate-700/30 transition-colors"
                variants={{
                  inactive: { opacity: 0.1, scale: 0.9 },
                  active: { opacity: 1, scale: 1 }
                }}
              >06</motion.div>
              <div className="h-12 w-12 rounded-full bg-purple-100 dark:bg-purple-900/50 flex items-center justify-center mb-6 text-purple-600 dark:text-purple-400">
                <motion.div variants={{ active: { x: [0, 10, 0], y: [0, -10, 0], opacity: [1, 0, 1], transition: { duration: 1.2, repeat: Infinity, repeatDelay: 2 } } }}>
                  <Send className="h-6 w-6" />
                </motion.div>
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3 relative z-10">Distribute Payslips</h3>
              <p className="text-slate-600 dark:text-slate-400 relative z-10">Payslips and tax forms are automatically generated and delivered to employees instantly.</p>
            </motion.div>
          </div>
        </div>

        <div className="bg-amber-50 dark:bg-amber-900/20 rounded-2xl sm:rounded-3xl p-6 sm:p-10 md:p-14 border border-amber-100 dark:border-amber-800/50 mt-12 flex flex-col md:flex-row items-center justify-between gap-6 md:gap-8 text-center md:text-left overflow-hidden">
          <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 w-full md:w-auto">
            <div className="bg-purple-600 rounded-2xl sm:rounded-full p-3 sm:p-4 shrink-0 shadow-lg shadow-purple-500/30 flex items-center justify-center">
              <ShieldCheck className="h-7 w-7 sm:h-9 sm:w-9 text-white" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-slate-900 dark:text-white mb-1.5 sm:mb-2 break-words">
                Want to explore GlobalWorkSphere?
              </h2>
              <p className="text-sm sm:text-base md:text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
                Experience the platform with no commitments and no upfront cost.
              </p>
            </div>
          </div>
          <Link 
            to="/demo" 
            className="w-full sm:w-auto shrink-0 px-6 sm:px-8 py-3.5 sm:py-4 text-base sm:text-lg font-semibold rounded-full text-slate-900 dark:text-white border-2 border-slate-300 dark:border-slate-600 hover:border-brand-600 hover:text-brand-600 dark:hover:border-brand-400 dark:hover:text-brand-400 transition-colors bg-white dark:bg-slate-800 text-center shadow-xs"
          >
            Request a Live Demo
          </Link>
        </div>
      </div>
    </div>
  );
}
