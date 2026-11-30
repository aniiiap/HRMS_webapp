import React, { useState } from 'react';
import { Target, TrendingUp, Award, Star, ThumbsUp, ArrowRight, CheckCircle2 } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function PerformanceProductPage() {
  const prefersReducedMotion = useReducedMotion();
  const [rating, setRating] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } }
  };

  const stagger = {
    hidden: {},
    show: { transition: { staggerChildren: 0.1 } }
  };

  const handleSubmit = () => {
    if (rating === 0) {
      toast.error("Please select a rating first!");
      return;
    }
    toast.success("Feedback submitted to HR!", { icon: '🎉' });
    setSubmitted(true);
  };

  return (
    <div className="bg-white dark:bg-slate-900 min-h-screen pt-28 sm:pt-32 lg:pt-36 pb-20 overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <motion.div initial={!prefersReducedMotion ? "hidden" : "show"} animate="show" variants={stagger} className="text-left">
            <motion.div variants={fadeIn} className="text-fuchsia-600 dark:text-fuchsia-400 font-bold tracking-wider text-sm uppercase mb-4">Performance & Growth</motion.div>
            <motion.h1 variants={fadeIn} className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-slate-900 dark:text-white leading-tight mb-6">Build a <span className="text-fuchsia-500">high-performing</span> culture</motion.h1>
            <motion.p variants={fadeIn} className="text-xl text-slate-600 dark:text-slate-400 mb-8 leading-relaxed">Run 360-degree reviews, track OKRs, and give continuous feedback to keep your team aligned and motivated.</motion.p>
            <motion.div variants={fadeIn}>
              <Link to="/demo" className="inline-flex px-8 py-4 text-lg font-semibold rounded-full text-white bg-fuchsia-600 hover:bg-fuchsia-700 transition-all hover:-translate-y-1 shadow-lg shadow-fuchsia-500/25">Explore Performance</Link>
            </motion.div>
          </motion.div>

          <motion.div
            initial={!prefersReducedMotion ? { opacity: 0, x: 24 } : {}}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="relative"
          >
            <div className="bg-slate-50 dark:bg-slate-800 rounded-3xl p-8 shadow-xl border border-slate-200 dark:border-slate-700">
              <h3 className="text-xl font-bold mb-6 text-slate-900 dark:text-white">Q3 Manager Review: Sarah Jenkins</h3>
              {!submitted ? (
                <>
                  <p className="text-slate-600 dark:text-slate-400 mb-4">How well did Sarah meet her OKRs this quarter?</p>
                  <div className="flex gap-2 mb-8">
                    {[1,2,3,4,5].map(star => (
                      <motion.button key={star} whileHover={!prefersReducedMotion ? { scale: 1.15 } : {}} whileTap={!prefersReducedMotion ? { scale: 0.92 } : {}} onClick={() => setRating(star)} className="focus:outline-none">
                        <Star className={`w-10 h-10 transition-colors ${rating >= star ? 'text-amber-400 fill-amber-400' : 'text-slate-300 dark:text-slate-600'}`} />
                      </motion.button>
                    ))}
                  </div>
                  <motion.button whileHover={!prefersReducedMotion ? { scale: 1.02 } : {}} whileTap={!prefersReducedMotion ? { scale: 0.98 } : {}} onClick={handleSubmit} className="w-full bg-fuchsia-600 hover:bg-fuchsia-700 text-white font-bold py-4 rounded-xl transition-colors">Submit Review</motion.button>
                </>
              ) : (
                <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 20 }} className="text-center py-8">
                  <ThumbsUp className="w-16 h-16 text-fuchsia-500 mx-auto mb-4" />
                  <h4 className="text-xl font-bold text-slate-900 dark:text-white">Review Logged</h4>
                  <p className="text-slate-500">Sarah's profile has been updated.</p>
                </motion.div>
              )}
            </div>
          </motion.div>
        </div>

        {/* Core Performance Capabilities */}
        <motion.div
          initial={!prefersReducedMotion ? "hidden" : "show"}
          whileInView="show"
          viewport={{ once: true, margin: "-60px" }}
          variants={stagger}
          className="mt-24 sm:mt-32 pt-16 sm:pt-20 border-t border-slate-200 dark:border-slate-800"
        >
          <motion.div variants={fadeIn} className="max-w-2xl mb-12">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-fuchsia-600 dark:text-fuchsia-400 mb-2">
              Talent &amp; Reviews
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Turn annual appraisals into continuous growth.
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6 sm:gap-8">
            <motion.div variants={fadeIn} whileHover={!prefersReducedMotion ? { y: -4 } : {}} className="p-6 sm:p-8 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80 hover:border-fuchsia-300 dark:hover:border-fuchsia-700 hover:shadow-lg transition-all">
              <Target className="w-8 h-8 text-fuchsia-600 dark:text-fuchsia-400 mb-4" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">OKRs &amp; Goal Tracking</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Align company-wide targets with department and individual key results, with clear milestone progress.
              </p>
            </motion.div>
            <motion.div variants={fadeIn} whileHover={!prefersReducedMotion ? { y: -4 } : {}} className="p-6 sm:p-8 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80 hover:border-fuchsia-300 dark:hover:border-fuchsia-700 hover:shadow-lg transition-all">
              <Award className="w-8 h-8 text-fuchsia-600 dark:text-fuchsia-400 mb-4" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">360-Degree Review Cycles</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Run structured quarterly or annual evaluations combining self-reviews, peer input, and manager ratings.
              </p>
            </motion.div>
            <motion.div variants={fadeIn} whileHover={!prefersReducedMotion ? { y: -4 } : {}} className="p-6 sm:p-8 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80 hover:border-fuchsia-300 dark:hover:border-fuchsia-700 hover:shadow-lg transition-all">
              <TrendingUp className="w-8 h-8 text-fuchsia-600 dark:text-fuchsia-400 mb-4" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Career &amp; Appraisal History</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Keep promotion notes, role progressions, and compensation review context organized alongside employee profiles.
              </p>
            </motion.div>
          </div>
        </motion.div>

        {/* Review Workflow + CTA */}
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
                Structured feedback without spreadsheet chaos.
              </h2>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-6">
                Launch review cycles in minutes, send automated reminders, and give managers clear context for fair compensation decisions.
              </p>
              <ul className="grid sm:grid-cols-2 gap-3 text-sm text-slate-200">
                <li className="flex items-center gap-2.5"><CheckCircle2 className="w-4 h-4 text-fuchsia-400 shrink-0" /> Customizable review templates</li>
                <li className="flex items-center gap-2.5"><CheckCircle2 className="w-4 h-4 text-fuchsia-400 shrink-0" /> Self, peer &amp; manager feedback</li>
                <li className="flex items-center gap-2.5"><CheckCircle2 className="w-4 h-4 text-fuchsia-400 shrink-0" /> Automated cycle reminders</li>
                <li className="flex items-center gap-2.5"><CheckCircle2 className="w-4 h-4 text-fuchsia-400 shrink-0" /> Linked to promotion &amp; payroll logs</li>
              </ul>
            </div>
            <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col gap-3 lg:items-end">
              <Link
                to="/demo"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-fuchsia-600 hover:bg-fuchsia-500 text-white font-semibold text-sm sm:text-base transition-colors"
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
