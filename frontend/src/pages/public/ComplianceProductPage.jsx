import React, { useState } from 'react';
import { Scale, FileCheck, AlertCircle, CheckCircle, ArrowRight, CheckCircle2, Lock } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function ComplianceProductPage() {
  const prefersReducedMotion = useReducedMotion();
  const [fixed, setFixed] = useState(false);

  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } }
  };

  const stagger = {
    hidden: {},
    show: { transition: { staggerChildren: 0.1 } }
  };

  const handleFix = () => {
    toast.success("Recalculating PF contributions...", { icon: '⚙️' });
    setTimeout(() => {
      setFixed(true);
      toast.success("Compliance issue resolved!", { icon: '✅' });
    }, 1500);
  };

  return (
    <div className="bg-white dark:bg-slate-900 min-h-screen pt-28 sm:pt-32 lg:pt-36 pb-20 overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <motion.div initial={!prefersReducedMotion ? "hidden" : "show"} animate="show" variants={stagger} className="text-left">
            <motion.div variants={fadeIn} className="text-blue-600 dark:text-blue-400 font-bold tracking-wider text-sm uppercase mb-4">Statutory Compliance</motion.div>
            <motion.h1 variants={fadeIn} className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-slate-900 dark:text-white leading-tight mb-6">Stay ahead of <span className="text-blue-500">regulations</span></motion.h1>
            <motion.p variants={fadeIn} className="text-xl text-slate-600 dark:text-slate-400 mb-8 leading-relaxed">Automatically calculate and file PF, ESI, TDS, and PT. Our engine updates in real-time with changing local laws.</motion.p>
            <motion.div variants={fadeIn}>
              <Link to="/demo" className="inline-flex px-8 py-4 text-lg font-semibold rounded-full text-white bg-blue-600 hover:bg-blue-700 transition-all hover:-translate-y-1 shadow-lg shadow-blue-500/25">Explore Compliance</Link>
            </motion.div>
          </motion.div>

          <motion.div
            initial={!prefersReducedMotion ? { opacity: 0, x: 24 } : {}}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="relative"
          >
            <div className="bg-slate-50 dark:bg-slate-800 rounded-3xl p-8 shadow-xl border border-slate-200 dark:border-slate-700">
              <h3 className="text-xl font-bold mb-6 text-slate-900 dark:text-white">Compliance Health</h3>
              
              {!fixed ? (
                <div className="bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 rounded-xl p-4 mb-6">
                  <div className="flex items-center gap-3 text-rose-600 dark:text-rose-400 font-bold mb-2">
                    <AlertCircle className="w-5 h-5" /> Action Required
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-300 mb-4">3 employees have missing PAN details causing TDS anomalies in the upcoming payroll.</p>
                  <motion.button whileHover={!prefersReducedMotion ? { scale: 1.03 } : {}} whileTap={!prefersReducedMotion ? { scale: 0.97 } : {}} onClick={handleFix} className="bg-rose-600 hover:bg-rose-700 text-white font-bold py-2 px-4 rounded-lg text-sm transition-colors">Auto-Fix with Default Rate</motion.button>
                </div>
              ) : (
                <motion.div initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 20 }} className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl p-4 mb-6">
                  <div className="flex items-center gap-3 text-emerald-600 dark:text-emerald-400 font-bold mb-2">
                    <CheckCircle className="w-5 h-5" /> All Clear
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-300">Your organization is 100% compliant for the current payroll cycle.</p>
                </motion.div>
              )}
            </div>
          </motion.div>
        </div>

        {/* Core Statutory Capabilities */}
        <motion.div
          initial={!prefersReducedMotion ? "hidden" : "show"}
          whileInView="show"
          viewport={{ once: true, margin: "-60px" }}
          variants={stagger}
          className="mt-24 sm:mt-32 pt-16 sm:pt-20 border-t border-slate-200 dark:border-slate-800"
        >
          <motion.div variants={fadeIn} className="max-w-2xl mb-12">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600 dark:text-blue-400 mb-2">
              Compliance Engine
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Built for audit-ready payroll cycles.
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6 sm:gap-8">
            <motion.div variants={fadeIn} whileHover={!prefersReducedMotion ? { y: -4 } : {}} className="p-6 sm:p-8 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80 hover:border-blue-300 dark:hover:border-blue-700 hover:shadow-lg transition-all">
              <Scale className="w-8 h-8 text-blue-600 dark:text-blue-400 mb-4" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">PF, ESI &amp; PT Automation</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Pre-configured statutory thresholds and state-wise Professional Tax slabs applied automatically during each payroll calculation.
              </p>
            </motion.div>
            <motion.div variants={fadeIn} whileHover={!prefersReducedMotion ? { y: -4 } : {}} className="p-6 sm:p-8 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80 hover:border-blue-300 dark:hover:border-blue-700 hover:shadow-lg transition-all">
              <FileCheck className="w-8 h-8 text-blue-600 dark:text-blue-400 mb-4" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">TDS &amp; Tax Declarations</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Track employee investment proofs, Old vs. New regime elections, and monthly TDS deductions with export-ready registers.
              </p>
            </motion.div>
            <motion.div variants={fadeIn} whileHover={!prefersReducedMotion ? { y: -4 } : {}} className="p-6 sm:p-8 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80 hover:border-blue-300 dark:hover:border-blue-700 hover:shadow-lg transition-all">
              <Lock className="w-8 h-8 text-blue-600 dark:text-blue-400 mb-4" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Immutable Audit Trails</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Every PAN/UAN update, salary structure change, and statutory override is logged with user attribution and timestamps.
              </p>
            </motion.div>
          </div>
        </motion.div>

        {/* Workflow Checklist + CTA */}
        <motion.div
          initial={!prefersReducedMotion ? { opacity: 0, y: 24 } : {}}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.55 }}
          className="mt-20 sm:mt-24 rounded-3xl bg-slate-900 dark:bg-slate-800/90 border border-slate-800 dark:border-slate-700 p-8 sm:p-12 text-white"
        >
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7">
              <h2 className="text-2xl sm:text-3xl font-extrabold mb-4">
                Zero last-minute filing scrambles.
              </h2>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-6">
                GlobalWorkSphere flags missing employee tax IDs, UAN mismatches, and threshold changes before you finalize payroll.
              </p>
              <ul className="grid sm:grid-cols-2 gap-3 text-sm text-slate-200">
                <li className="flex items-center gap-2.5"><CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" /> Pre-payroll anomaly detection</li>
                <li className="flex items-center gap-2.5"><CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" /> Multi-state PT slab rules</li>
                <li className="flex items-center gap-2.5"><CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" /> ECR &amp; statutory register exports</li>
                <li className="flex items-center gap-2.5"><CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" /> Role-scoped finance access</li>
              </ul>
            </div>
            <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col gap-3 lg:items-end">
              <Link
                to="/demo"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm sm:text-base transition-colors"
              >
                Request a Demo <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/products"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-white/10 hover:bg-white/15 text-white font-semibold text-sm sm:text-base transition-colors"
              >
                Back to All Products
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
