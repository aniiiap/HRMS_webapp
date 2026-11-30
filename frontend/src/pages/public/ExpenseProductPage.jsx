import React, { useState } from 'react';
import { Receipt, Camera, CreditCard, PieChart, CheckCircle2, ArrowRight, ShieldCheck } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function ExpenseProductPage() {
  const prefersReducedMotion = useReducedMotion();
  const [scanned, setScanned] = useState(false);

  const handleScan = () => {
    if (scanned) return;
    toast.success("Scanning receipt using OCR...", { icon: '🔍' });
    setTimeout(() => {
      setScanned(true);
      toast.success("Amount $42.50 auto-filled!", { icon: '✨' });
    }, 1500);
  };

  return (
    <div className="bg-white dark:bg-slate-900 min-h-screen pt-28 sm:pt-32 lg:pt-36 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div className="text-left">
            <div className="text-rose-600 dark:text-rose-400 font-bold tracking-wider text-sm uppercase mb-4">Expense Management</div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-slate-900 dark:text-white leading-tight mb-6">Automate your <span className="text-rose-500">expense claims</span></h1>
            <p className="text-xl text-slate-600 dark:text-slate-400 mb-8 leading-relaxed">Scan receipts with OCR, set automated approval hierarchies, and reimburse employees directly along with their payroll.</p>
            <Link to="/demo" className="inline-flex px-8 py-4 text-lg font-semibold rounded-full text-white bg-rose-600 hover:bg-rose-700 transition-all hover:-translate-y-1">Explore Expenses</Link>
          </div>

          <div className="relative">
            <div className="bg-slate-50 dark:bg-slate-800 rounded-3xl p-8 shadow-xl border border-slate-200 dark:border-slate-700">
              <h3 className="text-xl font-bold mb-4 text-slate-900 dark:text-white flex items-center gap-2"><Receipt className="w-5 h-5 text-rose-500" /> Upload Receipt</h3>
              {!scanned ? (
                <button onClick={handleScan} className="w-full h-48 border-2 border-dashed border-rose-300 dark:border-rose-700 rounded-2xl flex flex-col items-center justify-center text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors">
                  <Camera className="w-8 h-8 mb-2" />
                  <span className="font-bold">Snap a picture of your bill</span>
                  <span className="text-sm text-slate-500">AI will extract the details</span>
                </button>
              ) : (
                <div className="space-y-4">
                  <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-emerald-200 dark:border-emerald-800">
                    <div className="flex justify-between text-sm text-slate-500 mb-1"><span>Merchant</span><span>Date</span></div>
                    <div className="flex justify-between font-bold text-slate-900 dark:text-white"><span>Starbucks Coffee</span><span>Oct 14, 2026</span></div>
                  </div>
                  <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-emerald-200 dark:border-emerald-800">
                    <div className="flex justify-between text-sm text-slate-500 mb-1"><span>Category</span><span>Amount</span></div>
                    <div className="flex justify-between font-bold text-slate-900 dark:text-white"><span>Meals & Entertainment</span><span className="text-rose-500">$42.50</span></div>
                  </div>
                  <button className="w-full bg-rose-600 hover:bg-rose-700 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2">
                    <CheckCircle2 className="w-5 h-5" /> Submit Claim
                  </button>
                </div>
              )}
            </div>
            {!scanned && <div className="absolute -bottom-4 -left-4 bg-amber-400 text-amber-900 font-bold px-4 py-2 rounded-full shadow-lg animate-bounce">👆 Try OCR Scan</div>}
          </div>
        </div>

        {/* Core Expense Capabilities */}
        <div className="mt-24 sm:mt-32 pt-16 sm:pt-20 border-t border-slate-200 dark:border-slate-800">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-rose-600 dark:text-rose-400 mb-2">
              Expense Control
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              From receipt upload to payroll reimbursement.
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6 sm:gap-8">
            <div className="p-6 sm:p-8 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80">
              <ShieldCheck className="w-8 h-8 text-rose-600 dark:text-rose-400 mb-4" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Policy-Aware Limits</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Define per-diem caps, travel limits, and mandatory receipt rules by department, role, or expense category.
              </p>
            </div>
            <div className="p-6 sm:p-8 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80">
              <PieChart className="w-8 h-8 text-rose-600 dark:text-rose-400 mb-4" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Multi-Level Approvals</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Route expense claims automatically through reporting managers and finance reviewers with clear audit notes.
              </p>
            </div>
            <div className="p-6 sm:p-8 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80">
              <CreditCard className="w-8 h-8 text-rose-600 dark:text-rose-400 mb-4" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Direct Payroll Sync</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Approved reimbursements flow directly into the monthly payroll run—eliminating separate manual bank transfers.
              </p>
            </div>
          </div>
        </div>

        {/* Workflow Summary + CTA */}
        <div className="mt-20 sm:mt-24 rounded-3xl bg-slate-900 dark:bg-slate-800/90 border border-slate-800 dark:border-slate-700 p-8 sm:p-12 text-white">
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7">
              <h2 className="text-2xl sm:text-3xl font-extrabold mb-4">
                Clear visibility for finance teams.
              </h2>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-6">
                Stop chasing paper bills at month-end. Track every claim status from submission to payout in real time.
              </p>
              <ul className="grid sm:grid-cols-2 gap-3 text-sm text-slate-200">
                <li className="flex items-center gap-2.5"><CheckCircle2 className="w-4 h-4 text-rose-400 shrink-0" /> Mobile &amp; web receipt capture</li>
                <li className="flex items-center gap-2.5"><CheckCircle2 className="w-4 h-4 text-rose-400 shrink-0" /> Category-wise spend breakdowns</li>
                <li className="flex items-center gap-2.5"><CheckCircle2 className="w-4 h-4 text-rose-400 shrink-0" /> Duplicate receipt flagging</li>
                <li className="flex items-center gap-2.5"><CheckCircle2 className="w-4 h-4 text-rose-400 shrink-0" /> One-click payroll inclusion</li>
              </ul>
            </div>
            <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col gap-3 lg:items-end">
              <Link
                to="/demo"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-rose-600 hover:bg-rose-500 text-white font-semibold text-sm sm:text-base transition-colors"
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
        </div>
      </div>
    </div>
  );
}
