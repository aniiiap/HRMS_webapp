import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { 
  Globe, Menu, X, ArrowRight, Twitter, Linkedin, Github, ChevronDown,
  Users, Calendar, Clock, TrendingUp, DollarSign, ShieldCheck, FileText, Smartphone, FolderOpen
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

function MobileNavItem({ link }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between">
        <Link
          to={link.path}
          className="text-base font-semibold text-slate-800 dark:text-slate-200 p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 flex-1"
        >
          {link.name}
        </Link>
        {link.dropdown && (
          <button 
            onClick={(e) => { e.preventDefault(); setIsOpen(!isOpen); }}
            className="p-2 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg"
          >
            <ChevronDown className={`w-5 h-5 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
          </button>
        )}
      </div>
      {link.dropdown && isOpen && (
        <div className="ml-4 flex flex-col gap-1 border-l-2 border-slate-100 dark:border-slate-800 pl-4 mt-1">
          {link.dropdown.map(item => (
            <Link 
              key={item.name}
              to={item.path}
              className="text-sm font-medium text-slate-600 dark:text-slate-400 py-2 hover:text-brand-600 dark:hover:text-brand-400"
            >
              {item.name}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default function PublicLayout() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { user } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 15);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu and scroll to top on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const navLinks = [
    { 
      name: 'Products', 
      path: '/products',
      dropdown: [
        { name: 'Core HR Database', path: '/products/core-hr-database' },
        { name: 'Payroll Management', path: '/products/payroll-management' },
        { name: 'Time & Attendance', path: '/products/attendance' },
        { name: 'Leave Management', path: '/products/leave-management' },
        { name: 'Expense Management', path: '/products/expense-management' },
        { name: 'Document Center', path: '/products/document-center' },
        { name: 'Performance & Growth', path: '/products/performance-growth' },
        { name: 'Statutory Compliance', path: '/products/statutory-compliance' },
        { name: 'Employee Self-Service', path: '/products/employee-self-service' }
      ]
    },
    { name: 'Pricing', path: '/pricing' },
    { name: 'About Us', path: '/about' },
    { name: 'Contact', path: '/contact' },
  ];

  const isLanding = location.pathname === '/';
  const isTransparentLanding = isLanding && !isScrolled;

  return (
    <div className="min-h-screen flex flex-col font-sans text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-900 selection:bg-brand-500 selection:text-white">
      {/* Header Navigation */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isTransparentLanding
            ? 'bg-slate-950/20 backdrop-blur-md border-b border-white/10 py-3.5 sm:py-4 shadow-sm'
            : 'bg-white/95 dark:bg-[#071321]/95 backdrop-blur-xl border-b border-slate-200/80 dark:border-slate-800/80 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.06)] py-3'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            {/* Logo - Crisp Full Color with no blur or glow */}
            <Link 
              to="/" 
              onClick={(e) => {
                if (location.pathname === '/') {
                  e.preventDefault();
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }}
              className="flex items-center gap-2 group shrink-0"
            >
              <img 
                src="/Sw%20logo/globalworkspherelogo.png" 
                alt="GlobalWorkSphere" 
                className="h-8 sm:h-9 lg:h-10 w-auto object-contain transition-all group-hover:scale-[1.02]"
              />
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-1.5 lg:gap-2">
              {/* Products Mega-Menu Link */}
              <div className="relative group py-2">
                <Link
                  to="/products"
                  className={`text-[13px] lg:text-sm font-semibold px-3.5 py-1.5 rounded-full transition-all flex items-center gap-1.5 ${
                    isTransparentLanding
                      ? 'text-white/90 hover:text-white hover:bg-white/10'
                      : (location.pathname.startsWith('/products')
                          ? 'text-brand-600 dark:text-blue-400 bg-blue-50/80 dark:bg-blue-950/50 font-bold'
                          : 'text-slate-700 hover:text-brand-600 hover:bg-slate-100/80 dark:text-slate-200 dark:hover:text-blue-400 dark:hover:bg-slate-800/60')
                  }`}
                >
                  <span>Products</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 group-hover:rotate-180 ${
                    isTransparentLanding ? 'text-white/80 group-hover:text-white' : 'text-slate-400 group-hover:text-brand-600 dark:group-hover:text-blue-400'
                  }`} />
                </Link>

                {/* Mega-Menu Dropdown */}
                <div className="absolute top-full left-1/2 -translate-x-1/3 pt-2 w-[590px] opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl rounded-2xl p-5 overflow-hidden">
                    <div className="grid grid-cols-2 gap-4">
                      {/* Column 1: Core Human Capital */}
                      <div>
                        <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2 px-2.5">
                          Workforce & Core HR
                        </div>
                        <div className="space-y-0.5">
                          {[
                            { name: 'Core HR Database', path: '/products/core-hr-database', desc: 'Central employee records & org trees', icon: Users },
                            { name: 'Time & Attendance', path: '/products/attendance', desc: 'Geofenced clock-in & shift rosters', icon: Calendar },
                            { name: 'Leave Management', path: '/products/leave-management', desc: 'Dynamic quotas & approval routing', icon: Clock },
                            { name: 'Document Center', path: '/products/document-center', desc: 'Offer letters, contracts & e-sign', icon: FolderOpen },
                            { name: 'Performance & Growth', path: '/products/performance-growth', desc: 'Reviews, OKRs & career paths', icon: TrendingUp }
                          ].map((item) => (
                            <Link
                              key={item.name}
                              to={item.path}
                              className="flex items-start gap-3 p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/80 group/item transition-colors"
                            >
                              <div className="w-7 h-7 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-brand-600 dark:text-blue-400 flex items-center justify-center shrink-0 mt-0.5 group-hover/item:bg-brand-600 group-hover/item:text-white transition-colors">
                                <item.icon className="w-3.5 h-3.5" />
                              </div>
                              <div>
                                <div className="text-xs font-bold text-slate-900 dark:text-white group-hover/item:text-brand-600 dark:group-hover/item:text-blue-400 transition-colors">
                                  {item.name}
                                </div>
                                <div className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">
                                  {item.desc}
                                </div>
                              </div>
                            </Link>
                          ))}
                        </div>
                      </div>

                      {/* Column 2: Payroll & Operations */}
                      <div>
                        <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2 px-2.5">
                          Payroll & Operations
                        </div>
                        <div className="space-y-0.5">
                          {[
                            { name: 'Payroll Management', path: '/products/payroll-management', desc: '1-click batch payroll & tax slips', icon: DollarSign },
                            { name: 'Statutory Compliance', path: '/products/statutory-compliance', desc: 'PF, ESI, TDS & audit security', icon: ShieldCheck },
                            { name: 'Expense Management', path: '/products/expense-management', desc: 'Receipt scans & reimbursement', icon: FileText },
                            { name: 'Employee Self-Service', path: '/products/employee-self-service', desc: 'Modern web & mobile portal', icon: Smartphone }
                          ].map((item) => (
                            <Link
                              key={item.name}
                              to={item.path}
                              className="flex items-start gap-3 p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/80 group/item transition-colors"
                            >
                              <div className="w-7 h-7 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-brand-600 dark:text-blue-400 flex items-center justify-center shrink-0 mt-0.5 group-hover/item:bg-brand-600 group-hover/item:text-white transition-colors">
                                <item.icon className="w-3.5 h-3.5" />
                              </div>
                              <div>
                                <div className="text-xs font-bold text-slate-900 dark:text-white group-hover/item:text-brand-600 dark:group-hover/item:text-blue-400 transition-colors">
                                  {item.name}
                                </div>
                                <div className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">
                                  {item.desc}
                                </div>
                              </div>
                            </Link>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Mega-menu footer strip */}
                    <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between px-2 text-xs">
                      <span className="font-semibold text-slate-500 dark:text-slate-400">All modules unified on single data core</span>
                      <Link to="/products" className="font-bold text-brand-600 dark:text-blue-400 hover:underline flex items-center gap-1">
                        <span>Explore all features</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>

              {/* Direct Nav Links */}
              {[
                { name: 'Pricing', path: '/pricing' },
                { name: 'About Us', path: '/about' },
                { name: 'Contact', path: '/contact' }
              ].map((link) => {
                const isActive = location.pathname === link.path;
                return (
                  <Link
                    key={link.name}
                    to={link.path}
                    className={`text-[13px] lg:text-sm font-semibold px-3.5 py-1.5 rounded-full transition-all ${
                      isTransparentLanding
                        ? (isActive ? 'text-white bg-white/20 font-bold' : 'text-white/90 hover:text-white hover:bg-white/10')
                        : (isActive
                            ? 'text-brand-600 dark:text-blue-400 bg-blue-50/80 dark:bg-blue-950/50 font-bold'
                            : 'text-slate-700 hover:text-brand-600 hover:bg-slate-100/80 dark:text-slate-200 dark:hover:text-blue-400 dark:hover:bg-slate-800/60')
                    }`}
                  >
                    {link.name}
                  </Link>
                );
              })}
            </nav>

            {/* Desktop Right Actions */}
            <div className="hidden md:flex items-center gap-3">
              {user ? (
                <Link
                  to={user.is_superuser && !user.organization_id ? '/platform' : '/dashboard'}
                  className={`text-[13px] lg:text-sm font-semibold px-3.5 py-1.5 rounded-full transition-all ${
                    isTransparentLanding
                      ? 'text-white/90 hover:text-white hover:bg-white/10'
                      : 'text-slate-700 hover:text-brand-600 dark:text-slate-200 dark:hover:text-blue-400 hover:bg-slate-100/80 dark:hover:bg-slate-800/60'
                  }`}
                >
                  Dashboard
                </Link>
              ) : (
                <Link
                  to="/login"
                  className={`text-[13px] lg:text-sm font-semibold px-3.5 py-1.5 rounded-full transition-all ${
                    isTransparentLanding
                      ? 'text-white/90 hover:text-white hover:bg-white/10'
                      : 'text-slate-700 hover:text-brand-600 dark:text-slate-200 dark:hover:text-blue-400 hover:bg-slate-100/80 dark:hover:bg-slate-800/60'
                  }`}
                >
                  Sign in
                </Link>
              )}

              <div className={`h-4 w-px ${isTransparentLanding ? 'bg-white/25' : 'bg-slate-200 dark:bg-slate-800'}`} />

              <Link
                to="/demo"
                className={`inline-flex items-center gap-1.5 px-4 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-bold shadow-md hover:-translate-y-0.5 active:translate-y-0 transition-all group shrink-0 ${
                  isTransparentLanding
                    ? 'bg-white hover:bg-slate-100 text-slate-900 shadow-white/10'
                    : 'bg-[#0875e1] hover:bg-[#0663c0] text-white shadow-blue-500/20 hover:shadow-blue-500/30'
                }`}
              >
                <span>Request a Demo</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>

            {/* Mobile menu toggle */}
            <div className="flex items-center gap-2 md:hidden">
              {user ? (
                <Link
                  to={user.is_superuser && !user.organization_id ? '/platform' : '/dashboard'}
                  className={`text-xs font-bold px-2.5 py-1.5 rounded-lg ${
                    isTransparentLanding ? 'bg-white/20 text-white' : 'text-brand-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60'
                  }`}
                >
                  Dashboard
                </Link>
              ) : (
                <Link
                  to="/login"
                  className={`text-xs font-bold px-2.5 py-1.5 rounded-lg ${
                    isTransparentLanding ? 'text-white hover:bg-white/10' : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  Sign in
                </Link>
              )}
              <button
                className={`p-2 rounded-lg transition-colors ${
                  isTransparentLanding ? 'text-white hover:bg-white/10' : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label="Toggle Navigation"
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden absolute top-full left-0 right-0 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 shadow-xl p-4 flex flex-col gap-4">
            {navLinks.map((link) => (
              <MobileNavItem key={link.name} link={link} />
            ))}
            <div className="h-px bg-slate-200 dark:bg-slate-800 my-2" />
            {user ? (
              <Link
                to={user.is_superuser && !user.organization_id ? '/platform' : '/dashboard'}
                className="text-base font-medium text-slate-800 dark:text-slate-200 p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Dashboard
              </Link>
            ) : (
              <Link
                to="/login"
                className="text-base font-medium text-slate-800 dark:text-slate-200 p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Sign in
              </Link>
            )}
            <Link
              to="/demo"
              className="text-center text-base font-bold bg-[#0875e1] hover:bg-[#0663c0] text-white p-3 rounded-full shadow-md transition-colors mt-2"
            >
              Request a Demo
            </Link>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 border-t border-slate-800 text-slate-400 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 lg:gap-8 mb-12">
            
            <div className="md:col-span-5 lg:col-span-4">
              <Link to="/" className="flex items-center mb-6">
                <img src="/Sw%20logo/globalworkspherelogo.png" alt="GlobalWorkSphere" className="h-14 sm:h-16 w-auto object-contain" />
              </Link>
              <p className="text-base leading-relaxed mb-6 max-w-sm">
                The premium multi-tenant HRMS solution designed for modern enterprises. Simplify payroll, attendance, and leave management effortlessly.
              </p>
              <div className="flex items-center gap-2 text-sm text-slate-300">
                <span className="font-semibold text-white">Email:</span>
                <a href="mailto:info@globalworksphere.com" className="hover:text-brand-400 hover:underline hover:underline-offset-4 transition-all">
                  info@globalworksphere.com
                </a>
              </div>
            </div>

            <div className="md:col-span-7 lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-8">
              <div>
                <h3 className="text-white font-bold mb-6 text-sm uppercase tracking-wider">Product</h3>
                <ul className="space-y-4 text-sm">
                  <li><Link to="/products" className="hover:text-brand-400 hover:underline hover:underline-offset-4 transition-all">Features</Link></li>
                  <li><Link to="/pricing" className="hover:text-brand-400 hover:underline hover:underline-offset-4 transition-all">Pricing</Link></li>
                  <li><Link to="/demo" className="hover:text-brand-400 hover:underline hover:underline-offset-4 transition-all">Request Demo</Link></li>
                </ul>
              </div>
              <div>
                <h3 className="text-white font-bold mb-6 text-sm uppercase tracking-wider">Company</h3>
                <ul className="space-y-4 text-sm">
                  <li><Link to="/about" className="hover:text-brand-400 hover:underline hover:underline-offset-4 transition-all">About Us</Link></li>
                  <li><Link to="/contact" className="hover:text-brand-400 hover:underline hover:underline-offset-4 transition-all">Contact</Link></li>
                  <li>
                    {user ? (
                      <Link to={user.is_superuser && !user.organization_id ? '/platform' : '/dashboard'} className="hover:text-brand-400 hover:underline hover:underline-offset-4 transition-all">Dashboard</Link>
                    ) : (
                      <Link to="/login" className="hover:text-brand-400 hover:underline hover:underline-offset-4 transition-all">Sign In</Link>
                    )}
                  </li>
                </ul>
              </div>
              <div>
                <h3 className="text-white font-bold mb-6 text-sm uppercase tracking-wider">Legal</h3>
                <ul className="space-y-4 text-sm">
                  <li><Link to="#" className="hover:text-brand-400 hover:underline hover:underline-offset-4 transition-all">Privacy Policy</Link></li>
                  <li><Link to="#" className="hover:text-brand-400 hover:underline hover:underline-offset-4 transition-all">Terms of Service</Link></li>
                </ul>
              </div>
            </div>

          </div>
          
          <div className="mt-16 pt-8 border-t border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-slate-400 text-sm">
              &copy; {new Date().getFullYear()} GlobalWorkSphere. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
