import React, { useState } from 'react';
import { FolderOpen, FileSignature, Lock, FileText, CheckCircle, ArrowRight, CheckCircle2 } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function DocumentProductPage() {
  const prefersReducedMotion = useReducedMotion();
  const [signed, setSigned] = useState(false);

  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } }
  };

  const stagger = {
    hidden: {},
    show: { transition: { staggerChildren: 0.1 } }
  };

  const handleSign = () => {
    toast.success("Applying secure digital signature...", { icon: '✍️' });
    setTimeout(() => {
      setSigned(true);
      toast.success("Document signed successfully!");
    }, 1200);
  };

  return (
    <div className="bg-white dark:bg-slate-900 min-h-screen pt-28 sm:pt-32 lg:pt-36 pb-20 overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <motion.div initial={!prefersReducedMotion ? "hidden" : "show"} animate="show" variants={stagger} className="text-left">
            <motion.div variants={fadeIn} className="text-cyan-600 dark:text-cyan-400 font-bold tracking-wider text-sm uppercase mb-4">Document Center</motion.div>
            <motion.h1 variants={fadeIn} className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-slate-900 dark:text-white leading-tight mb-6">Go entirely <span className="text-cyan-500">paperless</span></motion.h1>
            <motion.p variants={fadeIn} className="text-xl text-slate-600 dark:text-slate-400 mb-8 leading-relaxed">Generate auto-filled offer letters, securely store compliance documents, and collect legally-binding e-signatures from employees instantly.</motion.p>
            <motion.div variants={fadeIn}>
              <Link to="/demo" className="inline-flex px-8 py-4 text-lg font-semibold rounded-full text-white bg-cyan-600 hover:bg-cyan-700 transition-all hover:-translate-y-1 shadow-lg shadow-cyan-500/25">Explore Documents</Link>
            </motion.div>
          </motion.div>

          <motion.div
            initial={!prefersReducedMotion ? { opacity: 0, x: 24 } : {}}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="relative"
          >
            <div className="bg-slate-50 dark:bg-slate-800 rounded-3xl p-8 shadow-xl border border-slate-200 dark:border-slate-700">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-6 mb-6 h-48 flex flex-col items-center justify-center relative overflow-hidden">
                <FileText className="w-12 h-12 text-slate-300 dark:text-slate-600 mb-4" />
                <h4 className="font-bold text-slate-900 dark:text-white mb-2">Non-Disclosure Agreement (NDA)</h4>
                <p className="text-xs text-slate-500">Waiting for your signature</p>
                {signed && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ type: "spring", stiffness: 260, damping: 20 }}
                    className="absolute inset-0 bg-emerald-500/10 flex items-center justify-center backdrop-blur-sm"
                  >
                    <CheckCircle className="w-16 h-16 text-emerald-500" />
                  </motion.div>
                )}
              </div>
              <motion.button 
                whileHover={!signed && !prefersReducedMotion ? { scale: 1.02 } : {}}
                whileTap={!signed && !prefersReducedMotion ? { scale: 0.98 } : {}}
                onClick={handleSign}
                disabled={signed}
                className="w-full bg-cyan-600 hover:bg-cyan-700 disabled:bg-slate-300 dark:disabled:bg-slate-700 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-colors"
              >
                {signed ? "Signed & Locked" : <><FileSignature className="w-5 h-5" /> Click to E-Sign</>}
              </motion.button>
            </div>
          </motion.div>
        </div>

        {/* Core Document Capabilities */}
        <motion.div
          initial={!prefersReducedMotion ? "hidden" : "show"}
          whileInView="show"
          viewport={{ once: true, margin: "-60px" }}
          variants={stagger}
          className="mt-24 sm:mt-32 pt-16 sm:pt-20 border-t border-slate-200 dark:border-slate-800"
        >
          <motion.div variants={fadeIn} className="max-w-2xl mb-12">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-cyan-600 dark:text-cyan-400 mb-2">
              Document Automation
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Generate, issue, and archive HR letters in seconds.
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6 sm:gap-8">
            <motion.div variants={fadeIn} whileHover={!prefersReducedMotion ? { y: -4 } : {}} className="p-6 sm:p-8 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80 hover:border-cyan-300 dark:hover:border-cyan-700 hover:shadow-lg transition-all">
              <FileText className="w-8 h-8 text-cyan-600 dark:text-cyan-400 mb-4" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Dynamic Letter Templates</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Build reusable templates for offer letters, appointment letters, increment memos, and relieving letters with auto-filled variables.
              </p>
            </motion.div>
            <motion.div variants={fadeIn} whileHover={!prefersReducedMotion ? { y: -4 } : {}} className="p-6 sm:p-8 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80 hover:border-cyan-300 dark:hover:border-cyan-700 hover:shadow-lg transition-all">
              <FolderOpen className="w-8 h-8 text-cyan-600 dark:text-cyan-400 mb-4" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Centralized Employee Vault</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Keep contracts, KYC documents, NDAs, and signed acknowledgements organized inside each employee&apos;s secure profile.
              </p>
            </motion.div>
            <motion.div variants={fadeIn} whileHover={!prefersReducedMotion ? { y: -4 } : {}} className="p-6 sm:p-8 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80 hover:border-cyan-300 dark:hover:border-cyan-700 hover:shadow-lg transition-all">
              <Lock className="w-8 h-8 text-cyan-600 dark:text-cyan-400 mb-4" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Role-Scoped Access</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Control who can generate, view, or download sensitive HR letters with tenant-isolated storage and audit logs.
              </p>
            </motion.div>
          </div>
        </motion.div>

        {/* Workflow Summary + CTA */}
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
                No more copy-pasting Word documents.
              </h2>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-6">
                Issue individual or bulk employee letters directly from live HR records and deliver them to employee portals instantly.
              </p>
              <ul className="grid sm:grid-cols-2 gap-3 text-sm text-slate-200">
                <li className="flex items-center gap-2.5"><CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" /> Merge-field template editor</li>
                <li className="flex items-center gap-2.5"><CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" /> Bulk cohort letter generation</li>
                <li className="flex items-center gap-2.5"><CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" /> Instant PDF export &amp; delivery</li>
                <li className="flex items-center gap-2.5"><CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" /> Complete issuance history</li>
              </ul>
            </div>
            <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col gap-3 lg:items-end">
              <Link
                to="/demo"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-sm sm:text-base transition-colors"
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
