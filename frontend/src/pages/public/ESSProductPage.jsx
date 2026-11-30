import React, { useState } from 'react';
import { FileText, HelpCircle, Laptop, HeartHandshake, ArrowRight, CheckCircle2, Smartphone } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function ESSProductPage() {
  const prefersReducedMotion = useReducedMotion();
  const [ticket, setTicket] = useState(false);

  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } }
  };

  const stagger = {
    hidden: {},
    show: { transition: { staggerChildren: 0.1 } }
  };

  const raiseTicket = () => {
    toast.success("Ticket raised to IT Support!", { icon: '🎫' });
    setTicket(true);
  };

  return (
    <div className="bg-white dark:bg-slate-900 min-h-screen pt-28 sm:pt-32 lg:pt-36 pb-20 overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <motion.div initial={!prefersReducedMotion ? "hidden" : "show"} animate="show" variants={stagger} className="text-left">
            <motion.div variants={fadeIn} className="text-orange-600 dark:text-orange-400 font-bold tracking-wider text-sm uppercase mb-4">Employee Self-Service</motion.div>
            <motion.h1 variants={fadeIn} className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-slate-900 dark:text-white leading-tight mb-6">Empower your <span className="text-orange-500">workforce</span></motion.h1>
            <motion.p variants={fadeIn} className="text-xl text-slate-600 dark:text-slate-400 mb-8 leading-relaxed">Give employees an intuitive portal to download payslips, raise helpdesk tickets, and update their own personal details.</motion.p>
            <motion.div variants={fadeIn}>
              <Link to="/demo" className="inline-flex px-8 py-4 text-lg font-semibold rounded-full text-white bg-orange-600 hover:bg-orange-700 transition-all hover:-translate-y-1 shadow-lg shadow-orange-500/25">Explore ESS</Link>
            </motion.div>
          </motion.div>

          <motion.div
            initial={!prefersReducedMotion ? { opacity: 0, x: 24 } : {}}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="relative"
          >
            <div className="bg-slate-50 dark:bg-slate-800 rounded-3xl p-8 shadow-xl border border-slate-200 dark:border-slate-700">
              <h3 className="text-xl font-bold mb-6 text-slate-900 dark:text-white flex items-center gap-2"><HelpCircle className="w-5 h-5 text-orange-500" /> IT Helpdesk</h3>
              
              {!ticket ? (
                <div className="space-y-4">
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-4">
                    <p className="text-sm font-bold text-slate-700 dark:text-slate-300">Issue Category: <span className="font-normal">Hardware Replacement</span></p>
                  </div>
                  <textarea className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-4 text-sm" rows="3" placeholder="Describe your issue..." defaultValue="My laptop battery is draining very quickly. Requesting a replacement." readOnly></textarea>
                  <motion.button whileHover={!prefersReducedMotion ? { scale: 1.02 } : {}} whileTap={!prefersReducedMotion ? { scale: 0.98 } : {}} onClick={raiseTicket} className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-4 rounded-xl shadow-lg transition-colors">Submit Ticket</motion.button>
                </div>
              ) : (
                <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 20 }} className="text-center py-8">
                  <HeartHandshake className="w-16 h-16 text-orange-500 mx-auto mb-4" />
                  <h4 className="text-xl font-bold text-slate-900 dark:text-white">Ticket #IT-8492 Logged</h4>
                  <p className="text-slate-500">IT Support has been notified and will reach out shortly.</p>
                </motion.div>
              )}
            </div>
          </motion.div>
        </div>

        {/* Core Self-Service Capabilities */}
        <motion.div
          initial={!prefersReducedMotion ? "hidden" : "show"}
          whileInView="show"
          viewport={{ once: true, margin: "-60px" }}
          variants={stagger}
          className="mt-24 sm:mt-32 pt-16 sm:pt-20 border-t border-slate-200 dark:border-slate-800"
        >
          <motion.div variants={fadeIn} className="max-w-2xl mb-12">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-orange-600 dark:text-orange-400 mb-2">
              Employee Experience
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Fewer routine HR pings, faster answers for employees.
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6 sm:gap-8">
            <motion.div variants={fadeIn} whileHover={!prefersReducedMotion ? { y: -4 } : {}} className="p-6 sm:p-8 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80 hover:border-orange-300 dark:hover:border-orange-700 hover:shadow-lg transition-all">
              <FileText className="w-8 h-8 text-orange-600 dark:text-orange-400 mb-4" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Payslips &amp; Tax Vault</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Employees can download monthly payslips, review salary breakdowns, and upload tax proofs anytime without emailing HR.
              </p>
            </motion.div>
            <motion.div variants={fadeIn} whileHover={!prefersReducedMotion ? { y: -4 } : {}} className="p-6 sm:p-8 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80 hover:border-orange-300 dark:hover:border-orange-700 hover:shadow-lg transition-all">
              <Smartphone className="w-8 h-8 text-orange-600 dark:text-orange-400 mb-4" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Web &amp; Mobile Requests</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Apply for leave, submit attendance regularizations, and track approval statuses from any desktop or smartphone.
              </p>
            </motion.div>
            <motion.div variants={fadeIn} whileHover={!prefersReducedMotion ? { y: -4 } : {}} className="p-6 sm:p-8 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80 hover:border-orange-300 dark:hover:border-orange-700 hover:shadow-lg transition-all">
              <Laptop className="w-8 h-8 text-orange-600 dark:text-orange-400 mb-4" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Helpdesk &amp; Asset Tracking</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Raise categorized HR or IT tickets, view assigned company laptops and equipment, and follow resolution threads.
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
                One portal employees actually enjoy using.
              </h2>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-6">
                Everything from company announcements and holiday calendars to personal bank updates lives in one clean dashboard.
              </p>
              <ul className="grid sm:grid-cols-2 gap-3 text-sm text-slate-200">
                <li className="flex items-center gap-2.5"><CheckCircle2 className="w-4 h-4 text-orange-400 shrink-0" /> Instant payslip &amp; letter downloads</li>
                <li className="flex items-center gap-2.5"><CheckCircle2 className="w-4 h-4 text-orange-400 shrink-0" /> Guided profile &amp; KYC updates</li>
                <li className="flex items-center gap-2.5"><CheckCircle2 className="w-4 h-4 text-orange-400 shrink-0" /> SLA-tracked internal tickets</li>
                <li className="flex items-center gap-2.5"><CheckCircle2 className="w-4 h-4 text-orange-400 shrink-0" /> Company directory &amp; announcements</li>
              </ul>
            </div>
            <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col gap-3 lg:items-end">
              <Link
                to="/demo"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-orange-600 hover:bg-orange-500 text-white font-semibold text-sm sm:text-base transition-colors"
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
