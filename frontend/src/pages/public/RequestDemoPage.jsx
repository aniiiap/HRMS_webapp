import React, { useState } from 'react';
import { Mail, Phone, MapPin, CheckCircle2, ChevronDown, ArrowRight } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { api } from '../../api/client';
import { Link } from 'react-router-dom';

export default function RequestDemoPage() {
  const prefersReducedMotion = useReducedMotion();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    employees: '1-10',
    message: '',
  });
  
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [countOption, setCountOption] = useState('1-10');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const payload = {
      ...formData,
      name: formData.name.trim(),
      company: formData.company.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      message: formData.message.trim(),
    };

    if (!payload.name || !payload.company || !payload.email || !payload.phone) {
      setError('Please fill in all required fields.');
      return;
    }

    const phoneDigits = payload.phone.replace(/\D/g, '');
    if (!/^[+\d\s()-]+$/.test(payload.phone) || phoneDigits.length < 7 || phoneDigits.length > 15) {
      setError('Please enter a valid phone number.');
      return;
    }

    setLoading(true);
    try {
      await api.post('/api/public/contact-us/', payload);
      setSuccess(true);
      setFormData({
        name: '',
        email: '',
        phone: '',
        company: '',
        employees: '1-10',
        message: '',
      });
      setCountOption('1-10');
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.2 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  return (
    <div className="relative min-h-screen bg-slate-50 dark:bg-slate-900 overflow-x-hidden pt-24 sm:pt-32 lg:pt-36 pb-14 sm:pb-20">
      {/* Decorative Background Orbs */}
      <div className="absolute top-20 left-0 w-[320px] sm:w-[500px] h-[320px] sm:h-[500px] bg-brand-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[360px] sm:w-[600px] h-[360px] sm:h-[600px] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid lg:grid-cols-2 gap-10 sm:gap-14 lg:gap-20 items-start">
          
          {/* Left Column - Contact Info */}
          <motion.div 
            variants={!prefersReducedMotion ? containerVariants : {}}
            initial="hidden"
            animate="show"
            className="pt-2 sm:pt-6 min-w-0"
          >
            <motion.div variants={itemVariants} className="text-brand-600 dark:text-brand-400 font-bold tracking-wider text-xs sm:text-sm uppercase mb-3 sm:mb-4">
              Get in touch
            </motion.div>
            
            <motion.div variants={itemVariants}>
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-slate-900 dark:text-white leading-tight mb-4 sm:mb-6">
                Let's transform your <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-500 to-indigo-500">workplace</span>
              </h1>
              <p className="text-base sm:text-lg lg:text-xl text-slate-600 dark:text-slate-400 mb-8 sm:mb-10 leading-relaxed">
                Whether you're looking for a personalized demo, need pricing details, or have technical questions—our team of HR specialists is here to help.
              </p>
            </motion.div>

            <div className="border-y border-slate-200/80 dark:border-slate-800 divide-y divide-slate-200/80 dark:divide-slate-800">
              <motion.a
                variants={itemVariants}
                href="mailto:info@globalworksphere.com"
                className="group py-5 sm:py-6 flex items-start gap-4 hover:bg-white/60 dark:hover:bg-slate-800/30 px-2 -mx-2 rounded-xl transition-colors"
              >
                <div className="mt-0.5 h-10 w-10 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center shrink-0 text-slate-700 dark:text-slate-300 group-hover:bg-brand-50 dark:group-hover:bg-brand-950/50 group-hover:text-brand-600 dark:group-hover:text-brand-400 group-hover:border-brand-200 dark:group-hover:border-brand-800 transition-colors">
                  <Mail className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-0.5">
                    Email us
                  </div>
                  <div className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors break-all sm:break-normal flex items-center justify-between gap-2">
                    <span>info@globalworksphere.com</span>
                    <ArrowRight className="w-4 h-4 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all shrink-0 text-brand-500 hidden sm:block" />
                  </div>
                </div>
              </motion.a>

              <motion.a
                variants={itemVariants}
                href="tel:+919351060628"
                className="group py-5 sm:py-6 flex items-start gap-4 hover:bg-white/60 dark:hover:bg-slate-800/30 px-2 -mx-2 rounded-xl transition-colors"
              >
                <div className="mt-0.5 h-10 w-10 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center shrink-0 text-slate-700 dark:text-slate-300 group-hover:bg-brand-50 dark:group-hover:bg-brand-950/50 group-hover:text-brand-600 dark:group-hover:text-brand-400 group-hover:border-brand-200 dark:group-hover:border-brand-800 transition-colors">
                  <Phone className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-0.5">
                    Call us
                  </div>
                  <div className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors flex items-center justify-between gap-2">
                    <span>+91 9351060628</span>
                    <ArrowRight className="w-4 h-4 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all shrink-0 text-brand-500 hidden sm:block" />
                  </div>
                </div>
              </motion.a>

              <motion.div
                variants={itemVariants}
                className="py-5 sm:py-6 flex items-start gap-4 px-2 -mx-2"
              >
                <div className="mt-0.5 h-10 w-10 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center shrink-0 text-slate-700 dark:text-slate-300">
                  <MapPin className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-0.5">
                    Global Headquarters
                  </div>
                  <p className="text-sm sm:text-base font-medium text-slate-700 dark:text-slate-300 leading-relaxed">
                    1006, The Corporate Park, Sector 18,
                    <br className="hidden sm:inline" /> Vashi, Navi Mumbai, Mumbai 400 703
                  </p>
                </div>
              </motion.div>
            </div>

          </motion.div>

          {/* Right Column - Clean Enterprise Contact Form */}
          <motion.div 
            initial={!prefersReducedMotion ? { opacity: 0, y: 16 } : { opacity: 1, y: 0 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="relative lg:mt-0 mt-2 w-full min-w-0"
          >
            <div className="bg-white dark:bg-slate-800/95 rounded-2xl sm:rounded-3xl p-5 sm:p-8 lg:p-9 shadow-xl shadow-slate-900/5 dark:shadow-black/30 border border-slate-200/90 dark:border-slate-700/80 relative overflow-hidden">
              {success ? (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.96 }} 
                  animate={{ opacity: 1, scale: 1 }} 
                  className="absolute inset-0 flex flex-col items-center justify-center p-8 sm:p-10 text-center bg-white/95 dark:bg-slate-800/95 backdrop-blur-md z-20"
                >
                  <div className="h-16 w-16 bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200/70 dark:border-emerald-800/50 text-emerald-600 dark:text-emerald-400 rounded-2xl flex items-center justify-center mb-5">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Request Received</h3>
                  <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-sm mb-7 leading-relaxed">
                    Thank you for reaching out. A specialist from our team will get back to you within one business day.
                  </p>
                  <button 
                    type="button"
                    onClick={() => setSuccess(false)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 text-sm font-semibold hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
                  >
                    Send another message <ArrowRight className="w-4 h-4" />
                  </button>
                </motion.div>
              ) : null}

              <div className="pb-5 mb-6 border-b border-slate-100 dark:border-slate-700/80">
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Send us a message
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Tell us about your team and we&apos;ll follow up within one business day.
                </p>
              </div>
              
              {error && (
                <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="mb-5 p-3.5 bg-rose-50 dark:bg-rose-900/30 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 rounded-xl text-xs sm:text-sm font-medium">
                  {error}
                </motion.div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                      Full Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="name"
                      required
                      value={formData.name}
                      onChange={handleChange}
                      className="w-full px-3.5 py-2.5 sm:py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-900/60 text-base sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-brand-500 focus:bg-white dark:focus:bg-slate-900 focus:ring-4 focus:ring-brand-500/10 outline-none transition-all"
                      placeholder="Ananya Sharma"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                      Company Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="company"
                      required
                      value={formData.company}
                      onChange={handleChange}
                      className="w-full px-3.5 py-2.5 sm:py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-900/60 text-base sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-brand-500 focus:bg-white dark:focus:bg-slate-900 focus:ring-4 focus:ring-brand-500/10 outline-none transition-all"
                      placeholder="Your organization"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                      Work Email <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="email"
                      name="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full px-3.5 py-2.5 sm:py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-900/60 text-base sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-brand-500 focus:bg-white dark:focus:bg-slate-900 focus:ring-4 focus:ring-brand-500/10 outline-none transition-all"
                      placeholder="name@company.com"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                      Phone Number <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      required
                      value={formData.phone}
                      onChange={handleChange}
                      className="w-full px-3.5 py-2.5 sm:py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-900/60 text-base sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-brand-500 focus:bg-white dark:focus:bg-slate-900 focus:ring-4 focus:ring-brand-500/10 outline-none transition-all"
                      placeholder="+91 98765 43210"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                    Team Size
                  </label>
                  <div className="relative">
                    <select
                      value={countOption}
                      onChange={(e) => {
                        setCountOption(e.target.value);
                        if (e.target.value !== 'other') {
                          handleChange({ target: { name: 'employees', value: e.target.value } });
                        } else {
                          handleChange({ target: { name: 'employees', value: '' } });
                        }
                      }}
                      className="w-full px-3.5 py-2.5 sm:py-3 pr-10 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-900/60 text-base sm:text-sm text-slate-900 dark:text-white focus:border-brand-500 focus:bg-white dark:focus:bg-slate-900 focus:ring-4 focus:ring-brand-500/10 outline-none transition-all appearance-none cursor-pointer"
                    >
                      <option value="1-10">1 - 10 employees</option>
                      <option value="11-20">11 - 20 employees</option>
                      <option value="21-30">21 - 30 employees</option>
                      <option value="31-50">31 - 50 employees</option>
                      <option value="51-100">51 - 100 employees</option>
                      <option value="101-200">101 - 200 employees</option>
                      <option value="201-500">201 - 500 employees</option>
                      <option value="500+">500+ employees</option>
                      <option value="other">Other (Please specify)</option>
                    </select>
                    <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
                  </div>
                  {countOption === 'other' && (
                    <input
                      type="text"
                      name="employees"
                      value={formData.employees}
                      onChange={handleChange}
                      placeholder="Enter custom employee count"
                      required
                      className="mt-2.5 w-full px-3.5 py-2.5 sm:py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-900/60 text-base sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-brand-500 focus:bg-white dark:focus:bg-slate-900 focus:ring-4 focus:ring-brand-500/10 outline-none transition-all"
                    />
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                    How can we help? <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    name="message"
                    required
                    rows="3"
                    value={formData.message}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 sm:py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-900/60 text-base sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-brand-500 focus:bg-white dark:focus:bg-slate-900 focus:ring-4 focus:ring-brand-500/10 outline-none transition-all resize-none"
                    placeholder="Share your payroll setup, team requirements, or any questions..."
                  ></textarea>
                </div>

                <div className="flex items-start gap-2.5 pt-1">
                  <input 
                    type="checkbox" 
                    id="privacy_policy" 
                    required 
                    className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 dark:border-slate-600 text-brand-600 focus:ring-brand-500 cursor-pointer" 
                  />
                  <label htmlFor="privacy_policy" className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed cursor-pointer">
                    By submitting this form, you agree to our Privacy Policy.
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 rounded-xl bg-brand-600 hover:bg-brand-700 active:scale-[0.99] text-white font-semibold text-sm sm:text-base shadow-md shadow-brand-600/20 hover:shadow-lg hover:shadow-brand-600/25 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {loading ? 'Sending Request...' : (
                    <>
                      Submit Request
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
