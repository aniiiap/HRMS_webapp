import React from 'react';
import { Globe, ShieldCheck, CheckCircle2, Layers, Activity, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AboutPage() {
  const principles = [
    {
      title: 'Simplicity by Design',
      desc: 'HR software should not require a training manual. Every screen is built so employees can apply for leave, download payslips, or mark attendance in seconds.',
    },
    {
      title: 'Built for Distributed Teams',
      desc: 'Modern organizations operate across cities, timezones, and local rules. GlobalWorkSphere supports multi-location shifts, regional holiday calendars, and localized payroll natively.',
    },
    {
      title: 'Accuracy Without Compromise',
      desc: 'Payroll is a matter of trust. From daily attendance logs to statutory tax deductions, every calculation is transparent, deterministic, and ready for audit.',
    },
    {
      title: 'Guided by Real Teams',
      desc: 'We build alongside HR administrators, finance teams, and business owners, refining the platform around the workflows they rely on every day.',
    },
  ];

  const pillars = [
    {
      icon: Layers,
      title: 'Modern Architecture',
      detail: 'Multi-tenant data isolation',
    },
    {
      icon: Globe,
      title: 'Global Compliance',
      detail: 'Localized tax & labor rules',
    },
    {
      icon: ShieldCheck,
      title: 'Secure Infrastructure',
      detail: 'Role-scoped access control',
    },
    {
      icon: Activity,
      title: 'Always-On Reliability',
      detail: 'Redundant cloud synchronization',
    },
  ];

  return (
    <div className="bg-white dark:bg-slate-950">
      <div className="pt-28 sm:pt-32 lg:pt-36 pb-20 bg-gradient-to-br from-teal-50 via-emerald-50 to-teal-100 dark:from-slate-950 dark:via-slate-900 dark:to-teal-950/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="text-center max-w-3xl mx-auto mb-24">
            <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white mb-6">
              Building the future of work
            </h1>
            <p className="text-xl text-slate-600 dark:text-slate-400">
              GlobalWorkSphere was founded with a single mission: to eliminate the friction between HR administrators and employees.
            </p>
          </div>

          {/* Story */}
          <div className="grid md:grid-cols-2 gap-16 items-center mb-24">
            <div>
              <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-6">Our Story</h2>
              <div className="space-y-4 text-lg text-slate-600 dark:text-slate-400">
                <p>
                  We started GlobalWorkSphere after experiencing firsthand the pain of managing growing teams using fragmented tools, spreadsheets, and legacy software that felt like it was built in the 90s.
                </p>
                <p>
                  We realized that modern companies need modern tools. They need a system that is secure enough for the enterprise, but intuitive enough that employees actually enjoy using it.
                </p>
                <p>
                  Today, we're proud to power the HR operations of forward-thinking companies around the world, helping them focus on what matters most: their people.
                </p>
              </div>
            </div>
            
            <div className="relative rounded-3xl overflow-hidden shadow-2xl aspect-square md:aspect-[4/3]">
               <div className="absolute inset-0 bg-gradient-to-tr from-teal-600/20 to-indigo-600/20 mix-blend-multiply z-10" />
               <img 
                 src="https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=800&q=80" 
                 alt="Team in a modern office" 
                 className="w-full h-full object-cover relative z-0"
                 onError={(e) => { e.target.src = 'https://ui-avatars.com/api/?name=Team&background=0D8ABC&color=fff&size=800' }}
               />
            </div>
          </div>
        </div>
      </div>

      {/* Core Principles - Clean Editorial Layout */}
      <div className="py-20 sm:py-24 bg-white dark:bg-slate-950 border-y border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-12 border-b border-slate-200 dark:border-slate-800">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-teal-600 dark:text-teal-400 mb-3">
                Our Principles
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
                What guides how we build GlobalWorkSphere.
              </h2>
            </div>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 text-sm font-semibold text-teal-700 dark:text-teal-400 hover:text-teal-800 dark:hover:text-teal-300 transition-colors shrink-0 group"
            >
              Explore the platform
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {principles.map((item, idx) => (
              <div
                key={idx}
                className="py-8 sm:py-10 grid md:grid-cols-12 gap-4 md:gap-8 items-start"
              >
                <div className="md:col-span-5 flex items-baseline gap-4">
                  <span className="font-mono text-xs font-semibold text-slate-400 dark:text-slate-500">
                    0{idx + 1}
                  </span>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                    {item.title}
                  </h3>
                </div>
                <p className="md:col-span-7 text-base text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Platform Foundation Bar */}
      <div className="border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200/80 dark:divide-slate-800">
            {pillars.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={idx}
                  className="py-6 sm:py-8 sm:px-6 lg:first:pl-0 lg:last:pr-0 flex items-start gap-3.5"
                >
                  <div className="mt-0.5 text-teal-600 dark:text-teal-400 shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-base font-bold text-slate-900 dark:text-white">
                      {pillar.title}
                    </div>
                    <div className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                      {pillar.detail}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>


      {/* Security & Trust */}
      <div className="py-24 bg-slate-50 dark:bg-slate-900/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 mb-8">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-6">Built with Security in Mind</h2>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-3xl mx-auto mb-10">
            We take your data seriously. GlobalWorkSphere is designed with a secure architecture, utilizing industry-standard encryption and strict access controls to ensure your workforce data remains protected.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <div className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-800 rounded-lg text-slate-700 dark:text-slate-300 font-medium border border-slate-200 dark:border-slate-700 shadow-sm">
              <CheckCircle2 className="w-4 h-4 text-teal-500" /> Role-Based Access
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-800 rounded-lg text-slate-700 dark:text-slate-300 font-medium border border-slate-200 dark:border-slate-700 shadow-sm">
              <CheckCircle2 className="w-4 h-4 text-teal-500" /> Secure Architecture
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-800 rounded-lg text-slate-700 dark:text-slate-300 font-medium border border-slate-200 dark:border-slate-700 shadow-sm">
              <CheckCircle2 className="w-4 h-4 text-teal-500" /> Data Privacy
            </div>
          </div>
        </div>
      </div>

      {/* Final CTA Section */}
      <div className="py-24 px-6 lg:px-12 relative overflow-hidden bg-teal-800 dark:bg-teal-900">
        {/* Crisp Gradient Border to cleanly separate from Footer */}
        <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-teal-400 via-emerald-400 to-blue-500 z-20" />
        
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff10_1px,transparent_1px),linear-gradient(to_bottom,#ffffff10_1px,transparent_1px)] bg-[size:3rem_3rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)]" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl h-[400px] bg-teal-500/30 blur-[100px] rounded-full pointer-events-none" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto text-center">
          <h2 className="text-4xl lg:text-5xl font-extrabold text-white mb-6">Want to join us on this journey?</h2>
          <p className="text-xl text-teal-50 mb-10 max-w-2xl mx-auto leading-relaxed">
            Experience the platform we've poured our hearts into building.
          </p>
          <div>
            <Link 
              to="/demo"
              className="inline-flex items-center justify-center relative rounded-full bg-white text-teal-900 hover:bg-slate-50 px-10 py-5 text-lg font-bold shadow-xl shadow-black/20 hover:shadow-2xl hover:-translate-y-1 hover:scale-105 transition-all duration-300 group"
            >
              Request a Demo
              <span className="absolute inset-0 rounded-full ring-2 ring-white/40 group-hover:animate-ping opacity-0 group-hover:opacity-100 transition-opacity"></span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
