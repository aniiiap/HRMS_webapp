import React, { useRef, useState, useEffect } from 'react'

import { Link, useNavigate } from 'react-router-dom'

import { ArrowRight, CheckCircle2, ChevronRight, ChevronLeft, Zap, Building, Play, Users, Calendar, ShieldCheck, Smartphone, PieChart, Star, ChevronDown, Lock, Server, Activity, TrendingUp, Workflow, CheckSquare, Clock, Edit3, Briefcase, FileSignature, Globe, Database, Key, Search, LayoutGrid, DollarSign, Ban, Bell, Sparkles, BadgeCheck, FileText, Layers, Check, ArrowUpRight, HelpCircle, MessageCircle, MessageSquare } from 'lucide-react'

import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion'

import CountUp from 'react-countup'

import { useInView } from 'react-intersection-observer'

import { useAuth } from '../../context/AuthContext'



const fadeUpVariant = {

  hidden: { opacity: 0, y: 40 },

  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.21, 0.47, 0.32, 0.98] } }

}



const staggerContainer = {

  hidden: { opacity: 0 },

  visible: {

    opacity: 1,

    transition: { staggerChildren: 0.15 }

  }

}



function FAQItem({ question, answer, index = 1, isOpen: controlledIsOpen, onToggle }) {
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = controlledIsOpen !== undefined;
  const isOpen = isControlled ? controlledIsOpen : internalOpen;

  const handleToggle = () => {
    if (onToggle) {
      onToggle();
    } else {
      setInternalOpen(!internalOpen);
    }
  };

  const indexStr = String(index).padStart(2, '0');

  return (
    <div
      className={`rounded-2xl transition-all duration-300 border overflow-hidden ${
        isOpen
          ? 'bg-white dark:bg-slate-900 border-brand-500/50 dark:border-blue-500/40 shadow-lg shadow-brand-500/5 dark:shadow-blue-500/5 ring-1 ring-brand-500/10 dark:ring-blue-500/10'
          : 'bg-white/80 dark:bg-slate-900/60 border-slate-200/90 dark:border-slate-800/90 hover:border-slate-300 dark:hover:border-slate-700 shadow-sm'
      }`}
    >
      <button
        type="button"
        onClick={handleToggle}
        className="w-full p-5 sm:p-6 flex items-center justify-between text-left gap-4 focus:outline-none cursor-pointer group"
      >
        <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
          <span
            className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center text-xs font-bold font-mono shrink-0 transition-colors ${
              isOpen
                ? 'bg-brand-600 text-white dark:bg-blue-600 shadow-sm'
                : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400 group-hover:bg-slate-200 dark:group-hover:bg-slate-700'
            }`}
          >
            {indexStr}
          </span>
          <span
            className={`text-base sm:text-lg font-bold transition-colors leading-snug ${
              isOpen
                ? 'text-brand-600 dark:text-blue-400'
                : 'text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-blue-400'
            }`}
          >
            {question}
          </span>
        </div>

        <div
          className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 ${
            isOpen
              ? 'bg-brand-50 text-brand-600 dark:bg-blue-950/60 dark:text-blue-400 rotate-180'
              : 'bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-400 group-hover:bg-slate-200 dark:group-hover:bg-slate-700'
          }`}
        >
          <ChevronDown className="w-4 h-4" />
        </div>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-6 sm:px-6 sm:pb-6 pt-0 pl-[48px] sm:pl-[64px] pr-5 sm:pr-8">
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                {answer}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}



function PayrollDeepDiveSection() {

  const containerRef = useRef(null);

  const { scrollYProgress } = useScroll({

    target: containerRef,

    offset: ["start start", "end end"]

  });



  const step = useTransform(scrollYProgress, [0, 0.33, 0.66], [0, 1, 2], { clamp: true });

  const [currentStep, setCurrentStep] = useState(0);



  useEffect(() => {

    return step.onChange((v) => setCurrentStep(Math.floor(v)));

  }, [step]);



  const steps = [

    { title: "Complete visibility at a glance", desc: "Get a real-time overview of your entire organization. Track daily attendance, monitor leave requests, and analyze headcount trends all from one unified dashboard." },

    { title: "Frictionless global payroll", desc: "Create and manage payroll runs with absolute precision. Review periods, finalize payouts, and ensure compliance for your entire workforce in minutes." },

    { title: "Intelligent attendance tracking", desc: "Monitor team availability with a comprehensive visual calendar. Easily track present days, leaves, weekends, and half-days to streamline scheduling." }

  ];



  return (

    <section ref={containerRef} className="relative h-auto lg:h-[300vh] bg-white dark:bg-[#0A1622] border-b border-slate-200 dark:border-slate-800">

      <div className="lg:sticky lg:top-0 lg:h-screen flex flex-col lg:flex-row lg:items-center overflow-hidden py-24 lg:py-0">

        <div className="max-w-[1400px] w-full mx-auto px-6 lg:px-12 grid lg:grid-cols-[1fr_1.3fr] gap-10 lg:gap-16">

          

          {/* Left Text */}

          <div className="flex flex-col justify-center">

            <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 dark:bg-blue-950/60 px-3.5 py-1 text-xs font-bold text-[#0875e1] dark:text-blue-400 uppercase tracking-wider mb-4 border border-blue-200/60 dark:border-blue-800/60 w-fit">
              Core Platform
            </div>

            <h3 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold text-slate-900 dark:text-white tracking-tight mb-8 sm:mb-10 leading-[1.18] max-w-lg">
              Everything you need to <br className="hidden sm:inline" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-slate-900 via-blue-950 to-[#0875e1] dark:from-white dark:via-blue-200 dark:to-sky-400">
                manage your workforce.
              </span>
            </h3>



            <div className="space-y-8 sm:space-y-9 relative pl-8 before:absolute before:inset-y-0 before:left-[11px] before:w-[2px] before:bg-slate-100 dark:before:bg-slate-800">

              {steps.map((s, i) => {
                const isActive = currentStep === i;
                return (
                  <div
                    key={i}
                    className={`relative transition-all duration-300 ${
                      isActive ? 'opacity-100 translate-x-2' : 'opacity-40 hover:opacity-75'
                    }`}
                  >
                    <div
                      className={`absolute top-1 -left-[37px] w-6 h-6 rounded-full border-4 border-white dark:border-[#0A1622] flex items-center justify-center transition-all duration-300 ${
                        isActive
                          ? 'bg-[#0875e1] ring-4 ring-blue-500/20'
                          : 'bg-slate-200 dark:bg-slate-700'
                      }`}
                    />

                    <h4
                      className={`text-lg sm:text-xl font-bold tracking-tight mb-2 leading-snug transition-colors ${
                        isActive
                          ? 'text-slate-900 dark:text-white'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {s.title}
                    </h4>

                    <p
                      className={`text-sm sm:text-[15px] leading-relaxed transition-colors ${
                        isActive
                          ? 'text-slate-600 dark:text-slate-300 font-normal'
                          : 'text-slate-400 dark:text-slate-500 font-normal'
                      }`}
                    >
                      {s.desc}
                    </p>
                  </div>
                );
              })}

            </div>

          </div>



          {/* Right Visual UI Mockup */}

          <div className="relative flex items-center justify-center">

             <div className="w-full max-w-[800px] aspect-[16/10] bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col relative transition-all duration-700">

               

               {/* Browser Header */}

               <div className="h-8 border-b border-slate-200 dark:border-slate-800/60 bg-white dark:bg-[#0A1622] px-4 flex items-center">

                 <div className="flex gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-700"/><div className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-700"/><div className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-700"/></div>

               </div>

               

               <div className="flex-1 flex overflow-hidden">

                 {/* Sidebar */}

                 <div className="w-[140px] md:w-[160px] shrink-0 bg-[#0f1b35] border-r border-white/10 flex flex-col p-3 md:p-4 z-10 relative text-white">

                    <div className="flex items-center gap-1.5 mb-6">

                       <img src="/Sw%20logo/globalworkspherelogo.png" alt="GlobalWorkSphere" className="h-[20px] md:h-[24px] w-auto object-contain -ml-1" style={{ filter: "brightness(0) invert(1)" }} />

                    </div>

                    

                    <div className="bg-white/10 rounded-lg px-2 py-1.5 mb-6 flex items-center gap-1.5 text-[9px] text-white/50 border border-white/10">

                      <Search className="w-3 h-3"/> Search...

                    </div>

                    

                    <div className="text-[8px] font-bold text-white/40 mb-2 uppercase tracking-wider">General</div>

                    <div className={`flex items-center gap-2 p-1.5 rounded-lg mb-1 transition-colors ${currentStep === 0 ? 'bg-[#0875e1] text-white shadow-sm' : 'text-white/70 hover:text-white'}`}>

                       <LayoutGrid className="w-3.5 h-3.5"/> <span className="text-[10px] font-semibold">Overview</span>

                    </div>

                    <div className={`flex items-center gap-2 p-1.5 rounded-lg mb-1 transition-colors ${currentStep === 1 ? 'bg-[#0875e1] text-white shadow-sm' : 'text-white/70 hover:text-white'}`}>

                       <DollarSign className="w-3.5 h-3.5"/> <span className="text-[10px] font-semibold">Payroll</span>

                    </div>

                    <div className="flex items-center gap-2 p-1.5 rounded-lg mb-1 text-white/70">

                       <Users className="w-3.5 h-3.5"/> <span className="text-[10px] font-semibold">Employees</span>

                    </div>

                    <div className={`flex items-center gap-2 p-1.5 rounded-lg mb-1 transition-colors ${currentStep === 2 ? 'bg-[#0875e1] text-white shadow-sm' : 'text-white/70 hover:text-white'}`}>

                       <Calendar className="w-3.5 h-3.5"/> <span className="text-[10px] font-semibold">Attendance</span>

                    </div>

                    <div className="flex items-center gap-2 p-1.5 rounded-lg mb-4 text-white/70">

                       <Bell className="w-3.5 h-3.5"/> <span className="text-[10px] font-semibold">Announcements</span>

                    </div>



                    <div className="text-[8px] font-bold text-white/40 mb-2 uppercase tracking-wider mt-4">Management</div>

                    <div className="flex items-center gap-2 p-1.5 rounded-lg mb-1 text-white/70">

                       <Briefcase className="w-3.5 h-3.5"/> <span className="text-[10px] font-semibold">Leaves</span>

                    </div>

                 </div>

                 

                 {/* Main Content Area */}

                 <div className="flex-1 relative bg-slate-50 dark:bg-[#0A1622]">

                   {/* Top Header */}

                   <div className="absolute top-0 right-0 left-0 h-12 flex items-center justify-end px-6 gap-4 z-20">

                      <div className="w-6 h-6 rounded-full bg-white dark:bg-slate-800 shadow-sm border border-slate-200 dark:border-slate-700 flex items-center justify-center">

                        <Search className="w-3 h-3 text-slate-500"/>

                      </div>

                      <div className="w-6 h-6 rounded-full bg-white dark:bg-slate-800 shadow-sm border border-slate-200 dark:border-slate-700 flex items-center justify-center relative">

                        <Bell className="w-3 h-3 text-slate-500"/>

                        <div className="absolute top-1 right-1 w-1.5 h-1.5 bg-red-500 rounded-full"/>

                      </div>

                      <div className="flex items-center gap-2 bg-white dark:bg-slate-800 px-2 py-1 rounded-full shadow-sm border border-slate-200 dark:border-slate-700">

                        <div className="w-5 h-5 rounded-full bg-[#0875e1] flex items-center justify-center text-white text-[8px] font-bold">AM</div>

                        <div className="leading-none pr-2">

                          <div className="text-[9px] font-bold text-slate-900 dark:text-white">Alex Morgan</div>

                          <div className="text-[7px] text-slate-500">Admin</div>

                        </div>

                      </div>

                   </div>



                   <AnimatePresence mode="wait">

                     {currentStep === 0 && (

                       <motion.div key="step0" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:0.3}} className="absolute inset-0 pt-14 px-6 pb-6 overflow-hidden flex flex-col gap-4">

                         <div className="flex justify-between items-end">

                           <div>

                             <h4 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2 tracking-tight">Welcome back, Alex! <span className="text-lg">ðŸ‘‹</span></h4>

                             <p className="text-[10px] text-slate-500">Here's what's happening at Globalworksphere today.</p>

                           </div>

                           <div className="px-3 py-1.5 bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 text-[9px] font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">

                             <Calendar className="w-3 h-3"/> Wednesday, September 16, 2026

                           </div>

                         </div>

                         

                         <div className="grid grid-cols-4 gap-3">

                           {[

                             {icon: Users, iconColor: "text-emerald-500 bg-emerald-50", num: "118", label: "Total present today", trend: "â†‘ 5%", trendColor: "text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-900/30"},

                             {icon: Ban, iconColor: "text-red-500 bg-red-50", num: "4", label: "Total absent today", trend: "â†“ 20%", trendColor: "text-red-600 bg-red-50 dark:text-red-400 dark:bg-red-900/30"},

                             {icon: Calendar, iconColor: "text-blue-500 bg-blue-50", num: "6", label: "On approved leave", trend: "â†‘ 0%", trendColor: "text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-900/30"},

                             {icon: Clock, iconColor: "text-amber-500 bg-amber-50", num: "3", label: "Late arrivals today", trend: "â†“ 25%", trendColor: "text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-900/30"}

                           ].map((stat, i)=>(

                             <div key={i} className="bg-white dark:bg-slate-800/80 rounded-xl p-3 shadow-sm border border-slate-100 dark:border-slate-700 relative">

                               <div className="flex items-center gap-3">

                                 <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${stat.iconColor} dark:bg-opacity-10`}>

                                   <stat.icon className="w-4 h-4"/>

                                 </div>

                                 <div>

                                   <div className="text-xl font-bold text-slate-900 dark:text-white leading-none mb-1">{stat.num}</div>

                                   <div className="text-[8px] text-slate-500 leading-none">{stat.label}</div>

                                 </div>

                               </div>

                               <div className={`absolute top-2 right-2 px-1.5 py-0.5 rounded text-[7px] font-bold ${stat.trendColor}`}>{stat.trend}</div>

                             </div>

                           ))}

                         </div>



                         <div className="flex gap-4 flex-1 min-h-0">

                           <div className="w-[60%] bg-white dark:bg-slate-800/80 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 p-4 flex flex-col">

                             <div className="flex justify-between items-center mb-4">

                               <div>

                                 <h5 className="text-[11px] font-bold text-slate-900 dark:text-white">Today's company activity</h5>

                                 <p className="text-[8px] text-slate-500">Wednesday, Sep 16 â€” check-ins, check-outs, and leave requests</p>

                               </div>

                               <span className="text-[9px] text-[#0875e1] dark:text-teal-400 font-semibold cursor-pointer">View all</span>

                             </div>

                             <div className="flex-1 flex flex-col gap-3">

                               {[

                                 {name: "Sarah Jenkins", action: "checked in", role: "Engineering", time: "9:02 AM", initials: "SJ", color: "bg-blue-100 text-brand-700"},

                                 {name: "Michael Chen", action: "requested time off", role: "Design", time: "9:24 AM", initials: "MC", color: "bg-blue-100 text-blue-700"},

                                 {name: "Emma Wilson", action: "checked in", role: "Marketing", time: "8:47 AM", initials: "EW", color: "bg-emerald-100 text-emerald-700"},

                                 {name: "David Park", action: "marked late arrival", role: "Sales", time: "9:41 AM", initials: "DP", color: "bg-orange-100 text-orange-700"}

                               ].map((a, i)=>(

                                 <div key={i} className="flex items-center gap-3">

                                   <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[9px] font-bold ${a.color} dark:bg-opacity-20`}>{a.initials}</div>

                                   <div className="flex-1 leading-tight">

                                     <div className="text-[10px] text-slate-600 dark:text-slate-300"><strong className="font-bold text-slate-900 dark:text-white">{a.name}</strong> {a.action}</div>

                                     <div className="text-[8px] text-slate-400">{a.role}</div>

                                   </div>

                                   <div className="flex items-center gap-1.5">

                                     <div className={`w-1.5 h-1.5 rounded-full ${i===1?'bg-blue-500':i===3?'bg-orange-500':'bg-emerald-500'}`} />

                                     <span className="text-[8px] text-slate-400 font-medium">{a.time}</span>

                                   </div>

                                 </div>

                               ))}

                             </div>

                           </div>

                           <div className="w-[40%] bg-white dark:bg-slate-800/80 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 p-4 flex flex-col">

                             <div className="flex justify-between items-center mb-3">

                               <div>

                                 <h5 className="text-[11px] font-bold text-slate-900 dark:text-white">Present this week</h5>

                                 <p className="text-[8px] text-slate-500">Headcount present, Thu-Wed</p>

                               </div>

                               <div className="px-1.5 py-0.5 border border-slate-200 dark:border-slate-700 rounded text-[7px] text-slate-600 dark:text-slate-300 flex items-center gap-1">This week <ChevronDown className="w-2 h-2"/></div>

                             </div>

                             <div className="flex-1 flex items-end gap-2 px-2 pb-2">

                               {[90, 110, 70, 60, 95, 120, 115].map((h, i)=>(

                                 <div key={i} className="flex-1 flex flex-col justify-end gap-1 group">

                                   <div className="w-full bg-[#0875e1] dark:bg-blue-500 rounded-t-sm opacity-60 group-hover:opacity-100 transition-opacity" style={{height:`${h}%`}}/>

                                   <div className="text-center text-[7px] text-slate-400">{['Thu','Fri','Sat','Sun','Mon','Tue','Wed'][i]}</div>

                                 </div>

                               ))}

                             </div>

                           </div>

                         </div>

                       </motion.div>

                     )}

                     

                     {currentStep === 1 && (

                       <motion.div key="step1" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:0.3}} className="absolute inset-0 pt-16 px-8 pb-6 flex flex-col gap-4">

                         <div>

                           <h4 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight mb-0.5">Payroll</h4>

                           <p className="text-xs text-slate-500 dark:text-slate-400 font-normal">Create and manage payroll runs for any month.</p>

                         </div>

                         

                         <div className="bg-[#081d34] text-white p-5 rounded-xl shadow-xl flex justify-between items-center mt-2 border border-slate-800 relative overflow-hidden">

                           <div className="absolute top-0 right-0 w-64 h-64 bg-[#0875e1]/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4" />

                           <div className="relative z-10">

                             <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Payroll â€¢ September 2026</div>

                             <div className="flex items-center gap-4">

                               <div className="text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums">$486,240.00</div>

                               <div className="px-2.5 py-1 bg-emerald-500/20 text-emerald-400 text-[10px] font-bold rounded-full border border-emerald-500/30">Finalized</div>

                             </div>

                           </div>

                           <div className="relative z-10 text-right">

                             <div className="text-xs font-semibold text-slate-200 mb-0.5">128 employees paid</div>

                             <div className="text-[10px] text-slate-400 font-normal">Processed in 2h 14m</div>

                           </div>

                         </div>

                         

                         <div className="flex flex-col mt-4 bg-white dark:bg-slate-800/80 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">

                           <div className="grid grid-cols-[1fr_1fr_1fr_1fr_1fr_auto] gap-4 px-6 py-3 bg-slate-50 dark:bg-slate-900/50 text-[10px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200 dark:border-slate-700">

                             <div>Period</div>

                             <div>Status</div>

                             <div>Working days</div>

                             <div>Employees</div>

                             <div>Total paid</div>

                             <div className="w-24 text-center">Actions</div>

                           </div>

                           {[

                             {period: "2026-09", status: "Finalized", statColor: "text-emerald-700 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-500/10", days: "30", emp: "128", total: "$486,240.00", actions: ["view", "dl"]},

                             {period: "2026-08", status: "Finalized", statColor: "text-emerald-700 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-500/10", days: "31", emp: "125", total: "$471,880.00", actions: ["view", "dl"]},

                             {period: "2026-10", status: "Draft", statColor: "text-amber-700 bg-amber-50 dark:text-amber-400 dark:bg-amber-500/10", days: "31", emp: "128", total: "â€”", actions: ["finalize", "edit"]}

                           ].map((row, i)=>(

                             <div key={i} className="grid grid-cols-[1fr_1fr_1fr_1fr_1fr_auto] gap-4 items-center px-6 py-4 border-b border-slate-50 dark:border-slate-700/30 hover:bg-slate-50 dark:hover:bg-slate-700/40">

                               <div className="text-xs font-bold text-slate-900 dark:text-white font-mono">{row.period}</div>

                               <div>

                                 <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${row.statColor}`}>{row.status}</span>

                               </div>

                               <div className="text-xs text-slate-600 dark:text-slate-300 font-medium tabular-nums">{row.days}</div>

                               <div className="text-xs text-slate-600 dark:text-slate-300 font-medium tabular-nums">{row.emp}</div>

                               <div className="text-xs font-bold text-slate-900 dark:text-white tabular-nums">{row.total}</div>

                               <div className="flex gap-2 justify-center w-24">

                                 {row.actions[0] === 'finalize' ? (

                                   <div className="px-3 py-1.5 rounded text-[9px] font-bold bg-[#0875e1] text-white">Finalize</div>

                                 ) : (

                                   <div className="w-8 h-6 rounded border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800" />

                                 )}

                                 <div className="w-8 h-6 rounded border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800" />

                               </div>

                             </div>

                           ))}

                         </div>

                       </motion.div>

                     )}

                     

                     {currentStep === 2 && (

                       <motion.div key="step2" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:0.3}} className="absolute inset-0 pt-16 px-8 pb-6 flex flex-col gap-4">

                         <div className="mb-2">

                           <h4 className="text-2xl font-black text-slate-900 dark:text-white mb-1">Attendance</h4>

                           <p className="text-[11px] text-slate-500">September 2026 â€” team attendance overview</p>

                         </div>

                         

                         <div className="flex items-center gap-4 text-[9px] font-medium text-slate-500 mb-2">

                           <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-emerald-500"/> Present</div>

                           <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-red-500"/> Absent</div>

                           <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-blue-500"/> Leave</div>

                           <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-slate-200 dark:bg-slate-700"/> Weekend</div>

                           <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-brand-600"/> Half day</div>

                         </div>

                         

                         <div className="bg-white dark:bg-slate-800/80 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 flex-1 overflow-hidden flex flex-col">

                           <div className="flex pb-2 border-b border-slate-100 dark:border-slate-700/50 pt-3 px-6">

                             <div className="w-32 shrink-0" />

                             <div className="flex-1 flex justify-between text-[9px] font-bold text-slate-400">

                               {[1,2,3,4,5,6,7,8,9,10,11,12,13,14].map(d => (

                                 <div key={d} className="w-5 text-center">{d}</div>

                               ))}

                             </div>

                           </div>

                           

                           <div className="flex-1 flex flex-col justify-around py-3 px-6">

                             {[

                               {name: "Sarah Jenkins", in: "SJ", days: ['P','P','P','P','WO','WO','P','P','P','L','P','WO','WO','P']},

                               {name: "Michael Chen", in: "MC", days: ['P','P','L','L','WO','WO','L','L','L','P','P','WO','WO','P']},

                               {name: "Emma Wilson", in: "EW", days: ['P','P','P','P','WO','WO','P','H','P','P','P','WO','WO','P']},

                               {name: "David Park", in: "DP", days: ['P','A','P','P','WO','WO','P','P','P','P','P','WO','WO','P']},

                               {name: "Priya Nair", in: "PN", days: ['P','P','P','P','WO','WO','P','P','P','P','P','WO','WO','P']}

                             ].map((emp, i) => (

                               <div key={i} className="flex items-center">

                                 <div className="w-32 shrink-0 flex items-center gap-2">

                                   <div className="w-6 h-6 rounded-full bg-blue-100 text-brand-700 flex items-center justify-center text-[8px] font-bold dark:bg-opacity-20">{emp.in}</div>

                                   <div className="text-[10px] font-bold text-slate-700 dark:text-slate-300">{emp.name}</div>

                                 </div>

                                 <div className="flex-1 flex justify-between">

                                   {emp.days.map((status, j) => {

                                     let bgClass = "bg-emerald-500 text-white shadow-sm"

                                     if(status === 'A') bgClass = "bg-red-500 text-white shadow-sm"

                                     if(status === 'L') bgClass = "bg-blue-500 text-white shadow-sm"

                                     if(status === 'WO') bgClass = "bg-slate-100 dark:bg-slate-700 text-slate-400"

                                     if(status === 'H') bgClass = "bg-brand-600 text-white shadow-sm"

                                     return (

                                       <div key={j} className={`w-5 h-5 rounded ${bgClass} flex items-center justify-center text-[8px] font-bold`}>{status}</div>

                                     )

                                   })}

                                 </div>

                               </div>

                             ))}

                           </div>

                         </div>

                       </motion.div>

                     )}

                   </AnimatePresence>

                 </div>

               </div>

             </div>

          </div>



        </div>

      </div>

    </section>

  )

}



function HrSuiteTabbedSection() {
  const [activeTab, setActiveTab] = useState(0);

  const hrModules = [
    {
      id: 'core-hr',
      tabLabel: 'Core HR',
      category: 'WORKFORCE FOUNDATION',
      step: '01',
      icon: Users,
      headline: 'Unified employee records from day one to departure.',
      description: 'Centralize organizational charts, employee profiles, document vaults, and lifecycle transitions. Eliminate disjointed spreadsheets with a single, synchronized source of truth.',
      features: [
        { title: 'Single Source of Truth', desc: 'Centralized directory and real-time org hierarchies' },
        { title: 'Lifecycle Automation', desc: 'Zero-friction onboarding, transfers, and digital offboarding' },
        { title: 'Compliance Vault', desc: 'Secure repository for contracts, credentials, and audit logs' }
      ],
      metric: { value: '85%', label: 'Faster employee onboarding' },
      image: '/mod-corehr.jpg',
      imagePosition: 'object-[center_28%]',
      link: '/products/core-hr-database',
      linkText: 'Explore Core HR',
      liveCard: {
        pill: 'Live Workforce Directory',
        title: '1,420 Active Records Synced',
        subtitle: 'Engineering â€¢ Product â€¢ Operations',
        metrics: [
          { label: 'Sync Status', val: 'Real-Time' },
          { label: 'Data Integrity', val: '100%' },
          { label: 'Audit Trail', val: 'Verified' }
        ]
      }
    },
    {
      id: 'payroll',
      tabLabel: 'Global Payroll',
      category: 'CONTINUOUS PAYROLL',
      step: '02',
      icon: DollarSign,
      headline: 'Automated statutory payroll with 1-click batch disbursements.',
      description: 'Execute multi-tier payroll runs with pre-flight error audits, automated regional tax withholding, and instant direct bank dispatches without manual calculations.',
      features: [
        { title: 'Automated Tax Slabs', desc: 'Built-in withholding formulas across regional jurisdictions' },
        { title: 'Configurable Allowances', desc: 'Flexible rules for bonuses, deductions, and reimbursements' },
        { title: 'Direct Bank Dispatches', desc: 'Automated batch payouts with zero reconciliation lag' }
      ],
      metric: { value: '99.9%', label: 'First-run calculation accuracy' },
      image: '/mod-payroll.jpg',
      imagePosition: 'object-center',
      link: '/products/payroll-management',
      linkText: 'Explore Payroll',
      liveCard: {
        pill: 'Disbursement Batch #4092',
        title: '$284,500.00 Net Dispatched',
        subtitle: 'Pre-flight Validation: 100% Passed',
        metrics: [
          { label: 'Dispatches', val: '420 Paid' },
          { label: 'Discrepancies', val: '0 Flagged' },
          { label: 'Bank Direct', val: 'Connected' }
        ]
      }
    },
    {
      id: 'attendance',
      tabLabel: 'Time & Attendance',
      category: 'TIME INTELLIGENCE',
      step: '03',
      icon: Calendar,
      headline: 'Geofenced clock-in and rotational shift intelligence.',
      description: 'Synchronize mobile GPS check-ins, biometric terminals, rotational shift rosters, and statutory overtime rules directly with payroll in real time.',
      features: [
        { title: 'Anti-Spoof Geofence', desc: 'Radius validation with fake-location prevention' },
        { title: 'Rotational Rosters', desc: 'Intelligent shift assignment with automatic conflict detection' },
        { title: 'Live Overtime Engine', desc: 'Overtime hours instantly calculated and fed to payroll' }
      ],
      metric: { value: '100%', label: 'Sync accuracy with payroll' },
      image: '/mod-attendance.jpg',
      imagePosition: 'object-center',
      link: '/products/attendance',
      linkText: 'Explore Attendance',
      liveCard: {
        pill: 'Geofence Perimeter Active',
        title: '98.4% On-Time Check-In',
        subtitle: 'HQ Campus & Remote Workforce',
        metrics: [
          { label: 'Active Shifts', val: '14 Rosters' },
          { label: 'Radius', val: '150m Verified' },
          { label: 'Spoof Flags', val: '0 Detected' }
        ]
      }
    },
    {
      id: 'leaves',
      tabLabel: 'Absence & Leaves',
      category: 'ABSENCE ENGINE',
      step: '04',
      icon: Briefcase,
      headline: 'Streamlined leave approvals with team availability matrix.',
      description: 'Prevent department understaffing during peak cycles with automated hierarchical routing, proration policies, and real-time team balance visibility.',
      features: [
        { title: 'Multi-Tier Approvals', desc: 'Flexible routing to leads and department heads' },
        { title: 'Prorated Accruals', desc: 'Automated policy-based quota calculations' },
        { title: 'Availability Matrix', desc: 'Visual calendar preventing coverage gaps' }
      ],
      metric: { value: '3x', label: 'Faster approval cycle' },
      image: '/mod-leaves.jpg',
      imagePosition: 'object-center',
      link: '/products/leave-management',
      linkText: 'Explore Leaves',
      liveCard: {
        pill: 'Absence Engine Active',
        title: 'Auto-Approved by Threshold',
        subtitle: 'Team Availability: 92% Healthy',
        metrics: [
          { label: 'Remaining', val: '14 Days' },
          { label: 'Turnaround', val: '< 3 Mins' },
          { label: 'Coverage', val: 'Secured' }
        ]
      }
    },
    {
      id: 'ai-insights',
      tabLabel: 'Workforce AI',
      category: 'PREDICTIVE RADAR',
      step: '05',
      icon: Sparkles,
      headline: 'Predictive talent radar & strategic workforce intelligence.',
      description: 'Transform human capital data into strategic foresight. Uncover retention risks, forecast overtime peaks, and benchmark compensation equity across departments.',
      features: [
        { title: 'Attrition Risk Radar', desc: 'Early warning indicators for turnover patterns' },
        { title: 'Compensation Equity', desc: 'Real-time parity benchmarking across levels' },
        { title: 'Overtime Forecasting', desc: 'Predictive capacity modeling to prevent burnout' }
      ],
      metric: { value: '94%', label: 'Anomaly detection precision' },
      image: '/mod-ai.jpg',
      imagePosition: 'object-center',
      link: '/products/performance-growth',
      linkText: 'Explore Workforce AI',
      liveCard: {
        pill: 'Predictive Talent Radar',
        title: 'Retention Health: 96.8%',
        subtitle: 'Equity Parity Index: 99.1%',
        metrics: [
          { label: 'Attrition Risk', val: 'Low (-8%)' },
          { label: 'Cost Saved', val: '12% Projected' },
          { label: 'Model', val: 'v3.4 Active' }
        ]
      }
    },
    {
      id: 'self-service',
      tabLabel: 'Employee Portal',
      category: 'SELF-SERVICE PORTAL',
      step: '06',
      icon: Smartphone,
      headline: 'Consumer-grade employee self-service on web and mobile.',
      description: 'Empower your employees with instant digital payslips, one-tap leave requests, company announcements, and encrypted tax documents from any device.',
      features: [
        { title: '1-Tap Payslips', desc: 'Instant downloadable PDF payslips and tax summaries' },
        { title: 'Mobile Leave Requests', desc: 'Submit and track time-off on iOS and Android' },
        { title: 'Encrypted Vault', desc: 'Secure repository for personal records and certifications' }
      ],
      metric: { value: '92%', label: 'Self-service mobile adoption' },
      image: '/mod-portal.jpg',
        imagePosition: 'object-center',
      link: '/products/employee-self-service',
      linkText: 'Explore Employee Portal',
      liveCard: {
        pill: 'Mobile Self-Service Hub',
        title: '24/7 Employee Experience',
        subtitle: 'Single Sign-On (SSO) Active',
        metrics: [
          { label: 'Mobile Rate', val: '92% Active' },
          { label: 'HR Tickets', val: '-64% Load' },
          { label: 'Payslip Access', val: 'Instant PDF' }
        ]
      }
    }
  ];

  const current = hrModules[activeTab];

  return (
    <section className="relative py-16 sm:py-20 lg:py-24 bg-[#0c1624] text-white border-y border-slate-800/80 overflow-hidden font-sans">
      {/* Subtle background ambient glow */}
      <div className="pointer-events-none absolute -top-40 -left-40 w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-[140px]" />
      <div className="pointer-events-none absolute -bottom-40 right-10 w-[500px] h-[500px] bg-teal-500/10 rounded-full blur-[160px]" />

      <div className="relative max-w-7xl mx-auto px-6 lg:px-12">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-14">
          <div className="inline-flex items-center gap-2 rounded-full bg-blue-500/10 border border-blue-400/20 px-3.5 py-1 text-xs font-semibold text-blue-300 uppercase tracking-wider mb-4">
            <Sparkles className="w-3.5 h-3.5 text-blue-400" />
            <span>Workforce Platform</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight mb-4">
            Every layer of human capital,{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-sky-300 to-teal-300">
              orchestrated as one.
            </span>
          </h2>

          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            From talent onboarding and daily attendance to automated statutory payroll, manage your entire organization on one continuous data foundation.
          </p>
        </div>

        {/* Horizontal Segmented Switcher */}
        <div className="flex items-center justify-start lg:justify-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar py-1.5 mb-12 sm:mb-16">
          {hrModules.map((mod, idx) => {
            const Icon = mod.icon;
            const isActive = activeTab === idx;
            return (
              <button
                key={mod.id}
                onClick={() => setActiveTab(idx)}
                className={`group flex items-center gap-2 px-4 py-2 sm:px-5 sm:py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-[#0875e1] text-white shadow-lg shadow-blue-500/30'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-blue-300'}`} />
                <span>{mod.tabLabel}</span>
              </button>
            );
          })}
        </div>

        {/* 2-Column Split Showcase (Clean, authentic, human-designed) */}
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left Column: Value Proposition & Features (5 cols) */}
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <div className="text-xs font-bold text-sky-400 tracking-wider uppercase mb-2.5 flex items-center gap-2">
                <span>{current.step}</span>
                <span className="text-slate-600">/</span>
                <span>{current.category}</span>
              </div>

              <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-snug mb-3.5">
                {current.headline}
              </h3>

              <p className="text-slate-300 text-sm leading-relaxed mb-8">
                {current.description}
              </p>

              {/* Clean Typographic Feature List */}
              <div className="space-y-4 mb-8">
                {current.features.map((feat, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-blue-500/15 text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-white leading-tight">
                        {feat.title}
                      </div>
                      <div className="text-xs text-slate-400 leading-normal mt-0.5">
                        {feat.desc}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Metric Callout & CTA */}
            <div className="pt-6 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  {current.metric.value}
                </div>
                <div className="text-xs text-slate-400 font-medium mt-0.5">
                  {current.metric.label}
                </div>
              </div>

              <Link
                to={current.link}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0875e1] hover:bg-[#0663c0] text-white text-xs sm:text-sm font-bold transition-all shadow-md shadow-blue-500/25 active:scale-95 group shrink-0"
              >
                <span>{current.linkText}</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>

          {/* Right Column: High-End Visual Card (7 cols) */}
          <div className="lg:col-span-7">
            <div className="relative rounded-3xl overflow-hidden bg-slate-900 border border-slate-800 shadow-2xl">
              {/* Full-bleed Photography with natural framing - taller and un-obscured */}
              <div className="relative h-[440px] sm:h-[500px] lg:h-[530px] w-full overflow-hidden bg-slate-900">
                <img
                  src={current.image}
                  alt={current.headline}
                  className={`w-full h-full object-cover ${current.imagePosition} transition-all duration-700 ease-out brightness-[0.94] contrast-[1.02]`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-transparent to-transparent pointer-events-none" />
              </div>

              {/* Docked Live Metric Card - Sleeker and lower profile so subjects remain fully visible */}
              <div className="absolute bottom-3.5 left-3.5 right-3.5 sm:bottom-5 sm:left-5 sm:right-5 backdrop-blur-md bg-slate-950/80 border border-slate-700/50 rounded-xl sm:rounded-2xl p-3.5 sm:p-4 shadow-xl">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-[10px] sm:text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                      {current.liveCard.pill}
                    </span>
                  </div>
                  <span className="text-[10px] sm:text-[11px] text-slate-400 font-medium">
                    {current.liveCard.subtitle}
                  </span>
                </div>

                <div className="text-sm sm:text-base font-bold text-white mb-2.5">
                  {current.liveCard.title}
                </div>

                {/* 3 KPI columns */}
                <div className="grid grid-cols-3 gap-3 pt-2.5 border-t border-slate-800/80">
                  {current.liveCard.metrics.map((m, idx) => (
                    <div key={idx} className="text-left">
                      <div className="text-[10px] text-slate-400 uppercase tracking-wider">
                        {m.label}
                      </div>
                      <div className="text-xs sm:text-sm font-bold text-sky-300 mt-0.5 truncate">
                        {m.val}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function HrCapabilitiesGridSection() {
  const cards = [
    {
      title: 'Global People Directory',
      tag: 'WORKFORCE FOUNDATION',
      desc: 'Centralize employee lifecycle records, multi-tier departments, dynamic org hierarchies, and automated digital onboarding.',
      image: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=800&q=80',
      link: '/products/core-hr-database',
      badge: 'Single Record'
    },
    {
      title: 'Time, Shifts & Attendance',
      tag: 'TIME INTELLIGENCE',
      desc: 'Geofenced clock-in, biometric synchronization, rotational shift rosters, and real-time leave quota tracking.',
      image: 'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&w=800&q=80',
      link: '/products/attendance',
      badge: 'Real-Time Tracking'
    },
    {
      title: 'Continuous Global Payroll',
      tag: 'STATUTORY ENGINE',
      desc: 'Automated tax slabs, formula-based deductions, multi-currency structures, and one-click direct bank disbursements.',
      image: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=800&q=80',
      link: '/products/payroll-management',
      badge: '100% Compliance'
    },
    {
      title: 'Employee Experience & ESS',
      tag: 'SELF-SERVICE PORTAL',
      desc: 'Consumer-grade mobile and web portal for payslips, tax sheets, leave approvals, and digital document requests.',
      image: 'https://images.unsplash.com/photo-1586281380349-632531db7ed4?auto=format&fit=crop&w=800&q=80',
      link: '/products/employee-self-service',
      badge: 'Mobile Ready'
    }
  ];

  return (
    <section className="py-24 bg-white dark:bg-[#0A1622] border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 dark:bg-blue-950/60 px-3.5 py-1.5 text-xs font-bold text-[#0875e1] dark:text-blue-400 uppercase tracking-[0.2em] mb-4 border border-blue-200/60 dark:border-blue-800/60">
              <Sparkles className="w-3.5 h-3.5 text-[#0875e1] dark:text-blue-400" />
              Integrated Human Capital
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-black text-[#0B2530] dark:text-white tracking-[-0.03em] leading-[1.15]">
              Everything you need to <br className="hidden sm:inline" />manage your workforce
            </h2>
          </div>
          <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base max-w-md leading-relaxed font-normal">
            Four core capabilities designed to work together on a single data core, eliminating reconciliation lag and manual entry.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {cards.map((c, i) => (
            <Link
              key={i}
              to={c.link}
              className="group relative rounded-3xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden hover:border-[#0875e1]/50 dark:hover:border-blue-500/50 transition-all duration-500 hover:shadow-2xl hover:-translate-y-1.5 flex flex-col"
            >
              {/* Image Container with Gradient Overlay */}
              <div className="relative h-48 w-full overflow-hidden bg-slate-200 dark:bg-slate-800">
                <img
                  src={c.image}
                  alt={c.title}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
                <span className="absolute top-4 left-4 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-[0.18em] bg-white/95 dark:bg-slate-900/95 text-[#0875e1] dark:text-blue-300 backdrop-blur-md shadow-md border border-white/40 dark:border-slate-700">
                  {c.badge}
                </span>
              </div>

              {/* Card Body */}
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="text-[10px] font-bold text-[#0875e1] dark:text-blue-400 uppercase tracking-[0.2em] mb-2">
                    {c.tag}
                  </div>
                  <h3 className="text-lg sm:text-[19px] font-black text-[#0B2530] dark:text-white mb-2.5 group-hover:text-[#0875e1] dark:group-hover:text-blue-400 transition-colors tracking-tight leading-snug">
                    {c.title}
                  </h3>
                  <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed mb-6 font-normal">
                    {c.desc}
                  </p>
                </div>

                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0875e1] dark:text-blue-400 group-hover:translate-x-1 transition-transform">
                  <span>Explore Capabilities</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

const testimonials = [
  {
    id: 1,
    quote: "Switching from fragmented spreadsheets to WorkSphere transformed our organization. Our monthly payroll cycle dropped from 4 full days to under 30 minutes, with 100% compliance across all regional tax slabs.",
    author: "Amanda Higgins",
    role: "VP of Global HR, TechFlow Systems",
    initials: "AH",
    image: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=800&h=650&crop=faces,top&q=80",
    companyBadge: "TechFlow Systems • 1,200+ Employees",
    metrics: [
      { label: "Payroll Turnaround", value: "< 30 mins" },
      { label: "Admin Hours Saved", value: "32 hrs/mo" },
      { label: "Audit Accuracy", value: "100%" }
    ],
    color: "teal"
  },
  {
    id: 2,
    quote: "The unified architecture is the real differentiator. Onboarding a new hire automatically assigns shift patterns, calculates leave quotas, and structures salary components without anyone retyping data.",
    author: "Docfyle Advisory Pvt Ltd",
    role: "Corporate Finance & Enterprise Advisory",
    initials: "DA",
    image: "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=800&q=80",
    companyBadge: "Docfyle Advisory • Enterprise Client",
    metrics: [
      { label: "Onboarding Speed", value: "3x Faster" },
      { label: "Self-Service Adoption", value: "94%" },
      { label: "Reconciliation Lag", value: "Zero" }
    ],
    color: "indigo"
  }
];

function TestimonialSection() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (isHovered) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % testimonials.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [isHovered]);

  const nextTestimonial = () => setCurrentIndex((prev) => (prev + 1) % testimonials.length);
  const prevTestimonial = () => setCurrentIndex((prev) => (prev === 0 ? testimonials.length - 1 : prev - 1));

  const active = testimonials[currentIndex];

  return (
    <section className="py-16 sm:py-20 bg-slate-50 dark:bg-[#0A1622] text-slate-900 dark:text-white overflow-hidden relative border-b border-slate-200 dark:border-slate-800">
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[#0875e1]/5 dark:bg-[#0875e1]/10 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/3 pointer-events-none" />
      <div className="max-w-5xl mx-auto px-6 relative z-10">
        
        {/* Header */}
        <div className="max-w-2xl mb-8 sm:mb-10">
          <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 dark:bg-blue-950/60 px-3.5 py-1 text-xs font-bold text-[#0875e1] dark:text-blue-400 uppercase tracking-wider mb-3.5 border border-blue-200/60 dark:border-blue-800/60">
            <BadgeCheck className="w-3.5 h-3.5 text-[#0875e1] dark:text-blue-400" />
            <span>Customer Success Stories</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight text-slate-900 dark:text-white">
            How leading teams run better with <br className="hidden sm:inline" />WorkSphere
          </h2>
        </div>

        {/* Compact, Elegantly Proportioned Customer Success Card */}
        <div 
          className="relative rounded-2xl sm:rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="grid lg:grid-cols-12 min-h-[380px]"
            >
              {/* Left Column: Tastefully sized 4-col executive portrait */}
              <div className="lg:col-span-4 relative min-h-[220px] sm:min-h-[260px] lg:min-h-full overflow-hidden bg-slate-900">
                <img
                  src={active.image}
                  alt={active.author}
                  className="absolute inset-0 w-full h-full object-cover object-[center_18%] transition-transform duration-700 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-slate-950/30 pointer-events-none" />
                
                {/* Floating Badge */}
                <div className="absolute bottom-3.5 left-3.5 right-3.5 z-10">
                  <div className="px-3 py-1.5 rounded-lg bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-white/40 dark:border-slate-700 shadow-md inline-block">
                    <span className="text-[11px] font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                      {active.companyBadge}
                    </span>
                  </div>
                </div>
              </div>

              {/* Right Column: 8-col content area */}
              <div className="lg:col-span-8 p-5 sm:p-7 lg:p-8 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-3 mb-4 sm:mb-5">
                    <div className="flex items-center gap-1 text-amber-400">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-[#0875e1] dark:text-blue-400 border border-blue-200/60 dark:border-blue-800/60">
                      Verified Case Study
                    </span>
                  </div>

                  <blockquote className="text-base sm:text-lg lg:text-[19px] font-medium leading-[1.6] text-slate-800 dark:text-slate-100 mb-5 sm:mb-6 tracking-[-0.01em]">
                    "{active.quote}"
                  </blockquote>

                  <div>
                    <div className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight">
                      {active.author}
                    </div>
                    <div className="text-xs sm:text-sm text-[#0875e1] dark:text-blue-400 font-semibold mt-0.5">
                      {active.role}
                    </div>
                  </div>
                </div>

                {/* Bottom Row: Metrics Bar & Pagination */}
                <div className="pt-4 sm:pt-5 mt-4 sm:mt-5 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-6">
                  <div className="grid grid-cols-3 gap-3 sm:gap-4 flex-1">
                    {active.metrics.map((m, mIdx) => (
                      <div key={mIdx}>
                        <div className="text-lg sm:text-xl lg:text-2xl font-bold text-[#0875e1] dark:text-blue-400 tracking-tight tabular-nums">
                          {m.value}
                        </div>
                        <div className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                          {m.label}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button 
                      onClick={prevTestimonial} 
                      aria-label="Previous quote" 
                      className="p-2 sm:p-2.5 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors text-slate-600 dark:text-slate-300 cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                    </button>
                    <button 
                      onClick={nextTestimonial} 
                      aria-label="Next quote" 
                      className="p-2 sm:p-2.5 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors text-slate-600 dark:text-slate-300 cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
                    </button>
                  </div>
                </div>

              </div>
            </motion.div>
          </AnimatePresence>
        </div>

      </div>
    </section>
  );
}

function FaqSection() {
  const [activeIndex, setActiveIndex] = useState(0);

  const faqs = [
    {
      id: 1,
      q: "Does GlobalWorkSphere provide payroll, payouts, and compliance services?",
      a: "Yes, we offer end-to-end statutory payroll management and global compliance services. We handle salary calculations, tax withholdings, year-end statutory reports (including Form 16 & W-2), and direct bank batch dispatches, ensuring your organization stays fully compliant with all regional labor laws and tax regulations."
    },
    {
      id: 2,
      q: "Do you offer geofenced attendance tracking and virtual shift rosters?",
      a: "Yes. GlobalWorkSphere includes precise GPS geofence verification with fake-location detection, rotational shift rostering, and real-time biometric synchronization. Attendance records automatically calculate overtime hours and feed directly into payroll with zero reconciliation lag."
    },
    {
      id: 3,
      q: "Can GlobalWorkSphere integrate with my existing software and ERPs?",
      a: "Absolutely. GlobalWorkSphere provides open, secure REST APIs and native integrations with industry-leading accounting, ERP, and collaboration software including QuickBooks, NetSuite, Google Workspace, and Slack, ensuring your workforce data flows securely across your entire corporate tech stack."
    },
    {
      id: 4,
      q: "Do I need to migrate all my employee data manually?",
      a: "No. Our dedicated customer success team provides white-glove onboarding and automated bulk data migration from your existing spreadsheets or legacy HRMS. Most organizations complete full deployment and go-live within 2 to 4 weeks."
    },
    {
      id: 5,
      q: "How do you ensure the security and privacy of workforce data?",
      a: "We enforce enterprise-grade security including end-to-end 256-bit SSL encryption, strict role-based access control (RBAC), multi-factor authentication, and immutable audit logs. GlobalWorkSphere is built in strict compliance with international SOC 2 and GDPR data protection standards."
    }
  ];

  const currentFaq = faqs[activeIndex];

  return (
    <section className="py-20 sm:py-24 bg-[#FAF7F2] dark:bg-[#0A1622] border-b border-[#EAE3D9] dark:border-slate-800 transition-colors font-sans">
      <div className="max-w-6xl mx-auto px-6 lg:px-12">
        {/* Section Header matching exact reference */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-14">
          <div className="text-xs sm:text-sm font-bold tracking-[0.25em] text-[#C2783B] dark:text-amber-500 uppercase mb-2.5">
            FAQ
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#0B2530] dark:text-white tracking-tight leading-tight">
            Frequently Asked Questions
          </h2>
        </div>

        {/* Master-Detail FAQ Card (matching reference layout) */}
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-[#E9E2D8] dark:border-slate-800 shadow-[0_12px_40px_-15px_rgba(0,0,0,0.07)] dark:shadow-none overflow-hidden">
          <div className="grid lg:grid-cols-12">
            {/* Left Column: Questions List (5 cols) */}
            <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-[#EFE8DF] dark:border-slate-800 flex flex-col">
              <div className="p-6 sm:p-7 pb-4">
                <div className="text-[11px] font-bold tracking-wider text-amber-800 dark:text-amber-500 uppercase">
                  Questions
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Select a topic to view the answer
                </div>
              </div>

              <div className="border-t border-[#EFE8DF] dark:border-slate-800 divide-y divide-[#EFE8DF] dark:divide-slate-800 flex-1">
                {faqs.map((faq, idx) => {
                  const isActive = activeIndex === idx;
                  const numStr = String(idx + 1).padStart(2, '0');
                  return (
                    <button
                      key={faq.id}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      className={`w-full text-left p-4 sm:p-5 flex items-center gap-3.5 transition-all cursor-pointer ${
                        isActive
                          ? 'border-l-4 border-[#0E3B43] dark:border-blue-500 bg-[#FBF9F6] dark:bg-slate-800/60'
                          : 'border-l-4 border-transparent hover:bg-slate-50/70 dark:hover:bg-slate-800/30'
                      }`}
                    >
                      <span
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 transition-colors ${
                          isActive
                            ? 'bg-[#0E3B43] dark:bg-blue-600 text-white shadow-sm'
                            : 'bg-[#F2ECE4] dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {numStr}
                      </span>
                      <span
                        className={`text-xs sm:text-sm leading-snug line-clamp-2 ${
                          isActive
                            ? 'font-bold text-slate-900 dark:text-white'
                            : 'font-medium text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {faq.q}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Column: Answer Display (7 cols) */}
            <div className="lg:col-span-7 flex flex-col justify-between bg-white dark:bg-slate-900">
              <div className="p-6 sm:p-8 lg:p-10 flex-1">
                {/* Answer Header */}
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-9 h-9 rounded-xl bg-[#E6F0EE] dark:bg-teal-950/60 text-[#0E3B43] dark:text-teal-400 flex items-center justify-center shrink-0">
                    <MessageSquare className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[11px] font-bold tracking-wider text-amber-800 dark:text-amber-500 uppercase leading-none">
                      Answer
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-none">
                      Clear guidance from our team
                    </div>
                  </div>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentFaq.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                  >
                    <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-snug mb-4">
                      {currentFaq.q}
                    </h3>
                    <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                      {currentFaq.a}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Bottom Footer */}
              <div className="p-4 sm:p-5 border-t border-[#EFE8DF] dark:border-slate-800 bg-[#FAF7F2] dark:bg-slate-950/40 flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                <HelpCircle className="w-4 h-4 text-amber-800 dark:text-amber-400 shrink-0" />
                <span>Still have questions?</span>
                <Link
                  to="/contact"
                  className="font-bold text-[#0E3B43] dark:text-blue-400 hover:underline cursor-pointer"
                >
                  Contact our team
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function LandingPage() {

  const navigate = useNavigate()

  const { user } = useAuth()

  const [statsRef, statsInView] = useInView({ triggerOnce: true, threshold: 0.2 })



  // Parallax effects
  const { scrollY } = useScroll()



  return (

    <div className="font-sans text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-950 overflow-clip">

      

      {/* Hero Section - Balanced Medium Cinematic Lifestyle Experience */}

      <section className="relative min-h-[92vh] lg:min-h-screen flex items-center justify-center pt-32 sm:pt-36 lg:pt-40 pb-20 sm:pb-24 px-6 lg:px-12 overflow-hidden bg-slate-900">

        {/* Full-Bleed Photo Background - Entire section covered with balanced contrast */}
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <img
            src="/hero-portrait.jpg"
            alt="Workforce Technology Lifestyle"
            className="w-full h-full object-cover object-[center_25%] filter brightness-[0.98] contrast-[1.04]"
          />

          {/* Balanced Medium Scrim: Not pitch-dark night, and not washed-out white */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/28 to-black/50" />

          {/* Gentle light ambient illumination on left & right sides */}
          <div className="absolute inset-y-0 left-0 w-1/4 sm:w-1/3 bg-gradient-to-r from-white/35 via-white/10 to-transparent pointer-events-none" />
          <div className="absolute inset-y-0 right-0 w-1/4 sm:w-1/3 bg-gradient-to-l from-white/35 via-white/10 to-transparent pointer-events-none" />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto w-full text-center flex flex-col items-center">

          <motion.div 
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
            className="text-center flex flex-col items-center w-full"
          >

            <motion.div variants={fadeUpVariant} className="inline-flex items-center gap-2 rounded-full bg-black/35 backdrop-blur-md px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-blue-200 border border-white/20 mb-6 shadow-lg shadow-black/25">

              <span className="flex h-1.5 w-1.5 rounded-full bg-blue-400 animate-pulse"></span>

              The Enterprise Cloud Platform for Human Resources

            </motion.div>

            

            <motion.div variants={fadeUpVariant} className="w-full">

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight mb-6 leading-[1.14] max-w-4xl mx-auto drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)]">

                Manage your workforce with{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-300 via-sky-200 to-indigo-200">
                  absolute confidence.
                </span>

              </h1>

            </motion.div>

            

            <motion.p variants={fadeUpVariant} className="text-base sm:text-lg text-white/90 mb-8 leading-relaxed max-w-xl mx-auto font-normal drop-shadow-[0_1px_6px_rgba(0,0,0,0.5)]">

              The unified HR platform built for the changing world of work. Connect employee records, smart time tracking, global payroll, and statutory compliance on one intelligent data foundation.

            </motion.p>

            

            <motion.div variants={fadeUpVariant} className="flex flex-col sm:flex-row items-center gap-3.5 justify-center">

              <button 
                onClick={() => navigate(user ? (user.is_superuser && !user.organization_id ? '/platform' : '/dashboard') : '/free-trial')}
                className="w-full sm:w-auto rounded-full bg-[#0875e1] hover:bg-[#0663c0] text-white px-7 py-3.5 text-sm sm:text-base font-bold shadow-xl shadow-blue-900/40 hover:-translate-y-0.5 hover:shadow-2xl transition-all duration-300 flex items-center justify-center gap-2 group"
              >

                Get Started Free

                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />

              </button>

              <Link to="/products" className="w-full sm:w-auto rounded-full bg-white/20 hover:bg-white/30 text-white border border-white/35 backdrop-blur-md px-7 py-3.5 text-sm sm:text-base font-bold shadow-lg hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-center gap-2 group">

                <Play className="w-4 h-4 text-white group-hover:scale-110 transition-transform" />
                Explore HR Solutions

              </Link>

            </motion.div>

            {/* Navigation Pills */}
            <motion.div variants={fadeUpVariant} className="flex flex-wrap items-center justify-center gap-2 mt-8">
              <Link to="/products/core-hr-database" className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-black/35 hover:bg-black/50 text-white/95 hover:text-white border border-white/20 backdrop-blur-md transition-all hover:scale-105">
                Core HR & People
              </Link>
              <Link to="/products/payroll-management" className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-black/35 hover:bg-black/50 text-white/95 hover:text-white border border-white/20 backdrop-blur-md transition-all hover:scale-105">
                Automated Global Payroll
              </Link>
              <Link to="/products/attendance" className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-black/35 hover:bg-black/50 text-white/95 hover:text-white border border-white/20 backdrop-blur-md transition-all hover:scale-105">
                Smart Time & Attendance
              </Link>
            </motion.div>

          </motion.div>

        </div>
      </section>



      {/* HR Impact Metrics */}

      <section ref={statsRef} className="py-16 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">

        <div className="max-w-7xl mx-auto px-6 lg:px-12">

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800">

            <div className="text-center px-4 pt-4 lg:pt-0">

              <div className="text-3xl sm:text-4xl lg:text-5xl font-black text-brand-600 dark:text-brand-400 mb-2 tracking-tight">

                {statsInView ? <CountUp end={99.9} decimals={1} duration={2} suffix="%" /> : '99.9%'}

              </div>

              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">Payroll & Tax Accuracy</h3>

              <p className="text-xs text-slate-500 dark:text-slate-400">Zero formula discrepancies & automated statutory compliance</p>

            </div>

            <div className="text-center px-4 pt-4 lg:pt-0">

              <div className="text-3xl sm:text-4xl lg:text-5xl font-black text-brand-600 dark:text-brand-400 mb-2 tracking-tight">

                {statsInView ? <CountUp end={50} duration={2} suffix="%" /> : '50%'}

              </div>

              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">Less Admin Overhead</h3>

              <p className="text-xs text-slate-500 dark:text-slate-400">Automate onboarding, leave approvals & digital letters</p>

            </div>

            <div className="text-center px-4 pt-4 lg:pt-0">

              <div className="text-3xl sm:text-4xl lg:text-5xl font-black text-brand-600 dark:text-brand-400 mb-2 tracking-tight">

                {statsInView ? <CountUp end={100} duration={2} suffix="%" /> : '100%'}

              </div>

              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">Audit-Ready Compliance</h3>

              <p className="text-xs text-slate-500 dark:text-slate-400">Immutable change logs & regional labor rule enforcement</p>

            </div>

            <div className="text-center px-4 pt-4 lg:pt-0">

              <div className="text-3xl sm:text-4xl lg:text-5xl font-black text-brand-600 dark:text-brand-400 mb-2 tracking-tight">

                1

              </div>

              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">Unified Data Core</h3>

              <p className="text-xs text-slate-500 dark:text-slate-400">Zero data silos between employees, attendance & payroll</p>

            </div>

          </div>

        </div>

      </section>



      {/* HR Suite Showcase */}

      <HrSuiteTabbedSection />

      {/* 4-Card Visual Capability Grid */}
      <HrCapabilitiesGridSection />



      {/* Scroll-Pinned Deep Dive: Payroll Architecture */}

      <PayrollDeepDiveSection />



      {/* AI Insights Section */}

      <section className="py-24 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 overflow-hidden">

        <div className="max-w-7xl mx-auto px-6 lg:px-12">

          

          <div className="grid lg:grid-cols-2 gap-16 lg:gap-20 items-center">

            <motion.div 

              initial="hidden"

              whileInView="visible"

              viewport={{ once: true }}

              variants={staggerContainer}

            >

              <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 dark:bg-blue-950/60 px-3.5 py-1.5 text-xs font-bold text-[#0875e1] dark:text-blue-400 uppercase tracking-[0.2em] mb-4 border border-blue-200/60 dark:border-blue-800/60">

                <Sparkles className="w-3.5 h-3.5 text-[#0875e1] dark:text-blue-400" />

                WorkSphere Intelligence™

              </div>

              <motion.h2 variants={fadeUpVariant} className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold tracking-tight mb-6 text-slate-900 dark:text-white leading-[1.18] max-w-xl">
                Embedded HR Intelligence <br className="hidden sm:inline" />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0875e1] via-blue-600 to-indigo-600 dark:from-blue-400 dark:to-teal-300">
                  &amp; Proactive Insights
                </span>
              </motion.h2>

              <motion.p variants={fadeUpVariant} className="text-base sm:text-lg text-slate-600 dark:text-slate-300 mb-8 sm:mb-10 leading-relaxed font-normal">

                Turn workforce data into strategic human capital decisions. Our embedded intelligence continuously detects shift anomalies, flags turnover risks, benchmarks pay equity, and forecasts headcount before issues escalate.

              </motion.p>

              

              <motion.div variants={fadeUpVariant} className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">

                {[

                  { name: "Retention Scoring", icon: Users, color: "#0875e1" },

                  { name: "Pay Benchmarks", icon: TrendingUp, color: "#f59e0b" },

                  { name: "D&I Analytics", icon: PieChart, color: "#8b5cf6" },

                  { name: "Headcount Forecast", icon: Activity, color: "#3b82f6" },

                  { name: "Report Builder", icon: Database, color: "#10b981" },

                  { name: "Skill Gap Analysis", icon: Briefcase, color: "#6366f1" }

                ].map((tool, i) => (

                  <div key={i} className="flex items-center gap-3 p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-blue-400/60 dark:hover:border-blue-500/60 transition-all cursor-pointer group">

                    <tool.icon className="w-5 h-5 transition-transform group-hover:scale-110" style={{ color: tool.color }} />

                    <span className="font-bold text-xs sm:text-sm text-slate-800 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{tool.name}</span>

                  </div>

                ))}

              </motion.div>

            </motion.div>



            <motion.div 
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              className="relative flex justify-center lg:justify-end"
            >
              <div className="relative w-full max-w-lg rounded-3xl overflow-hidden aspect-[16/11] shadow-2xl border border-slate-200 dark:border-slate-800 group bg-slate-900">
                {/* Visual Backdrop: High-clarity business intelligence & workforce analytics */}
                <img 
                  src="https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?auto=format&fit=crop&w=1200&q=80" 
                  alt="Workforce Analytics & Intelligence" 
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent pointer-events-none" />
                
                {/* Top Floating Badge */}
                <div className="absolute top-4 left-4">
                  <span className="px-3.5 py-1.5 rounded-full text-[10px] font-extrabold uppercase tracking-[0.2em] bg-white/95 dark:bg-slate-900/95 text-blue-900 dark:text-blue-300 backdrop-blur-md shadow-md border border-white/40 dark:border-slate-700">
                    Live Anomaly Engine
                  </span>
                </div>

                {/* Bottom Floating Alert Card */}
                <div className="absolute inset-x-5 bottom-5">
                  <motion.div 
                    animate={{ y: [0, -6, 0] }}
                    transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                    className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-4 sm:p-5 rounded-2xl shadow-2xl border border-white/60 dark:border-slate-700 flex gap-3.5 relative"
                  >
                    <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center shrink-0">
                      <TrendingUp className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">WorkSphere Intelligence™</span>
                        <span className="text-[9px] text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 rounded font-extrabold tracking-wider uppercase">Proactive Alert</span>
                      </div>
                      <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-snug">
                        <strong className="font-bold text-slate-900 dark:text-white">Retention Risk Detected:</strong> Engineering turnover risk has increased by 12% this quarter. Automated action suggestions ready.
                      </p>
                    </div>
                  </motion.div>
                </div>
              </div>
            </motion.div>

          </div>



        </div>

      </section>



      {/* Testimonial Quote Section */}

      <TestimonialSection />



      {/* Recreated Modern FAQ Section */}
      <FaqSection />



      {/* Final CTA Section - Luminous enterprise styling to eliminate dark-on-dark stacking with footer */}
      <section className="py-20 sm:py-24 px-6 lg:px-12 relative overflow-hidden bg-gradient-to-b from-[#f8fafc] via-[#f1f5f9] to-[#e2e8f0]/70 dark:from-slate-900 dark:via-slate-900/90 dark:to-[#071321] border-t border-slate-200/80 dark:border-slate-800">
        {/* Subtle decorative mesh and warm ambient radial glows */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a08_1px,transparent_1px),linear-gradient(to_bottom,#0f172a08_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:3rem_3rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)]" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-blue-400/10 dark:bg-blue-500/15 blur-[100px] rounded-full" />
          <div className="absolute top-1/3 right-1/4 w-[300px] h-[250px] bg-orange-400/10 blur-[90px] rounded-full" />
        </div>

        <motion.div 
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={staggerContainer}
          className="relative z-10 max-w-4xl mx-auto text-center"
        >
          <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 dark:bg-blue-950/60 px-4 py-1.5 text-xs font-bold text-[#0875e1] dark:text-blue-400 mb-6 border border-blue-200/60 dark:border-blue-800/60 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-[#0875e1] dark:text-blue-400" />
            <span>Next-Generation HR Foundation</span>
          </div>

          <motion.h2 variants={fadeUpVariant} className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-6 leading-[1.14]">
            Ready to modernize your <br className="hidden sm:inline" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0875e1] via-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-300">
              workforce operations?
            </span>
          </motion.h2>

          <motion.p variants={fadeUpVariant} className="text-base sm:text-lg lg:text-xl text-slate-600 dark:text-slate-300 mb-10 max-w-2xl mx-auto leading-relaxed font-normal">
            Say goodbye to fragmented HR tools and manual payroll spreadsheets. Join organizations scaling with WorkSphere's unified HR platform.
          </motion.p>

          <motion.div variants={fadeUpVariant} className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button 
              onClick={() => navigate('/demo')}
              className="w-full sm:w-auto relative rounded-full bg-[#f58220] hover:bg-[#e07116] text-white px-9 py-4 sm:px-10 sm:py-4 text-base font-bold shadow-xl shadow-orange-500/20 hover:shadow-2xl hover:shadow-orange-500/30 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 group cursor-pointer"
            >
              Request an HR Demo
              <span className="absolute inset-0 rounded-full ring-2 ring-orange-400/40 group-hover:animate-ping opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
            </button>

            <Link
              to="/products"
              className="w-full sm:w-auto rounded-full bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-800 dark:text-white border border-slate-200/90 dark:border-slate-700 px-8 py-4 sm:px-9 sm:py-4 text-base font-bold shadow-sm hover:shadow hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 text-center"
            >
              Explore Product Suite
            </Link>
          </motion.div>
        </motion.div>
      </section>



    </div>

  )

}

