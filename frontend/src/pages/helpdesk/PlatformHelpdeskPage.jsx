import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { LifeBuoy, Plus, MessageSquare, Clock, CheckCircle, XCircle, AlertCircle, ChevronRight, Search, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { helpdeskApi } from '../../api/helpdeskApi';
import Pagination from '../../components/Pagination';
import PageHeader from '../../components/ui/PageHeader';
import PageSkeleton from '../../components/ui/PageSkeleton';
import SmartButton from '../../components/ui/SmartButton';
import DragDropUpload from '../../components/ui/DragDropUpload';
import { useAuth } from '../../context/AuthContext';
import { useConfirm } from '../../context/ConfirmContext';

export default function PlatformHelpdeskPage() {
    const confirm = useConfirm();
    const { isPrivileged, user } = useAuth(); // HR/Admin
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [activeTab, setActiveTab] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [dateFrom, setDateFrom] = useState('');
    const [dateTo, setDateTo] = useState('');
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(20);
    const [total, setTotal] = useState(0);

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        category: 'other',
        priority: 'low',
        attachment: null
    });

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchTerm.trim());
        }, 250);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    const fetchTickets = useCallback(async () => {
        setLoading(true);
        try {
            const params = {
                page,
                page_size: pageSize,
            };
            if (activeTab !== 'all') params.status = activeTab;
            if (debouncedSearch) params.search = debouncedSearch;
            if (dateFrom) params.date_from = dateFrom;
            if (dateTo) params.date_to = dateTo;

            const res = await helpdeskApi.getPlatformTickets(params);
            const list = Array.isArray(res.data?.results)
                ? res.data.results
                : (Array.isArray(res.data) ? res.data : []);
            setTickets(list);
            setTotal(typeof res.data?.count === 'number' ? res.data.count : list.length);
        } catch (error) {
            console.error("Failed to load tickets", error);
        } finally {
            setLoading(false);
        }
    }, [page, pageSize, activeTab, debouncedSearch, dateFrom, dateTo]);

    useEffect(() => {
        void fetchTickets();
    }, [fetchTickets]);

    const handleDeleteTicket = async (e, id) => {
        e.preventDefault(); // prevent navigation
        const ok = await confirm({
            title: 'Delete Ticket',
            message: 'Are you sure you want to delete this ticket? This action cannot be undone.',
            confirmLabel: 'Delete',
            destructive: true,
        });
        if (!ok) return;
        
        try {
            await helpdeskApi.deletePlatformTicket(id);
            if (tickets.length === 1 && page > 1) {
                setPage((p) => p - 1);
            } else {
                void fetchTickets();
            }
        } catch (error) {
            console.error('Delete error:', error);
            toast.error('Failed to delete ticket.');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (isSubmitting) return;
        setIsSubmitting(true);
        
        const data = new FormData();
        data.append('title', formData.title);
        data.append('description', formData.description);
        data.append('category', formData.category);
        data.append('priority', formData.priority);
        if (formData.attachment) {
            data.append('attachment', formData.attachment);
        }

        try {
            await helpdeskApi.createPlatformTicket(data);
            setIsModalOpen(false);
            setFormData({ title: '', description: '', category: 'other', priority: 'low', attachment: null });
            if (page !== 1) {
                setPage(1);
            } else {
                void fetchTickets();
            }
        } catch (error) {
            console.error('Submit error:', error);
            toast.error('Failed to submit ticket.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const getStatusStyles = (status) => {
        switch (status) {
            case 'open': return 'bg-amber-100 text-amber-800 border-amber-200';
            case 'in_progress': return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'resolved': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
            case 'closed': return 'bg-slate-100 text-slate-800 border-slate-200';
            default: return 'bg-slate-100 text-slate-800';
        }
    };

    const getPriorityIcon = (priority) => {
        switch (priority) {
            case 'high': return <AlertCircle className="w-4 h-4 text-rose-500" />;
            case 'medium': return <Clock className="w-4 h-4 text-amber-500" />;
            case 'low': return <CheckCircle className="w-4 h-4 text-emerald-500" />;
            default: return <AlertCircle className="w-4 h-4 text-slate-500" />;
        }
    };

    const totalPages = Math.max(1, Math.ceil(total / pageSize));

    return (
        <div className="max-w-6xl mx-auto space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="mb-4 sm:mb-0">
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                        <LifeBuoy className="w-6 h-6 text-indigo-600" /> Platform Support
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-1">Manage and track your support requests and queries.</p>
                </div>
                {!user?.is_superuser && (
                    <button 
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl hover:bg-indigo-700 transition-colors shadow-sm font-medium"
                    >
                        <Plus className="w-4 h-4" />
                        Raise a Ticket
                    </button>
                )}
            </div>

            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="flex space-x-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl max-w-full overflow-x-auto scrollbar-hide">
                    {['all', 'open', 'in_progress', 'resolved', 'closed'].map(tab => (
                        <button
                            key={tab}
                            onClick={() => { setActiveTab(tab); setPage(1); }}
                            className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all ${
                                activeTab === tab ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                            }`}
                        >
                            {tab.replace('_', ' ')}
                        </button>
                    ))}
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                    <div className="flex items-center gap-1.5">
                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">From</span>
                        <input
                            type="date"
                            value={dateFrom}
                            max={dateTo || undefined}
                            onChange={(e) => { setDateFrom(e.target.value); setPage(1); }}
                            aria-label="Filter from date"
                            className="px-2.5 py-2 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 dark:text-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                        />
                    </div>
                    <div className="flex items-center gap-1.5">
                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">To</span>
                        <input
                            type="date"
                            value={dateTo}
                            min={dateFrom || undefined}
                            onChange={(e) => { setDateTo(e.target.value); setPage(1); }}
                            aria-label="Filter to date"
                            className="px-2.5 py-2 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 dark:text-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                        />
                    </div>
                    {(dateFrom || dateTo) && (
                        <button
                            type="button"
                            onClick={() => { setDateFrom(''); setDateTo(''); setPage(1); }}
                            className="px-2.5 py-2 text-xs font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                        >
                            Clear dates
                        </button>
                    )}
                    <div className="relative w-full sm:w-56">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input 
                            type="text"
                            placeholder="Search tickets..."
                            value={searchTerm}
                            onChange={(e) => { setSearchTerm(e.target.value); setPage(1); }}
                            className="w-full pl-9 pr-4 py-2 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 dark:text-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                        />
                    </div>
                </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                {loading ? (
                    <div className="p-6"><PageSkeleton rows={5} /></div>
                ) : tickets.length === 0 ? (
                    <div className="p-16 text-center text-slate-500 dark:text-slate-400 flex flex-col items-center">
                        <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-full mb-4">
                            <LifeBuoy className="w-8 h-8 text-slate-400" />
                        </div>
                        <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300">No tickets found</h3>
                        <p className="mt-1 max-w-sm mx-auto">There are currently no tickets matching your filters.</p>
                    </div>
                ) : (
                    <>
                        <div className="divide-y divide-slate-100 dark:divide-slate-800/50">
                            {tickets.map(ticket => (
                            <Link 
                                key={ticket.id} 
                                to={user?.is_superuser ? `/platform/support/${ticket.id}` : `/platform-support/${ticket.id}`}
                                className="block p-5 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group"
                            >
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-3 mb-1">
                                            <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border uppercase tracking-wider ${getStatusStyles(ticket.status)}`}>
                                                {ticket.status.replace('_', ' ')}
                                            </span>
                                            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider flex items-center gap-1">
                                                {getPriorityIcon(ticket.priority)} {ticket.priority}
                                            </span>
                                            <span className="text-xs text-slate-400">· {format(new Date(ticket.created_at), 'MMM d, yyyy')}</span>
                                        </div>
                                        <h4 className="text-base font-semibold text-slate-900 dark:text-slate-100 truncate group-hover:text-indigo-600 transition-colors">
                                            {ticket.title}
                                        </h4>
                                        <div className="mt-2 flex items-center gap-4 text-sm text-slate-500 dark:text-slate-400">
                                            <div className="flex items-center gap-1.5">
                                                <div className="w-5 h-5 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-xs font-bold text-slate-600 dark:text-slate-300">
                                                    {ticket.created_by_name?.charAt(0).toUpperCase() || 'U'}
                                                </div>
                                                <span className="truncate max-w-[120px]">{ticket.created_by_name}</span>
                                            </div>
                                            {user?.is_superuser && ticket.organization_name && (
                                                <>
                                                    <span className="text-slate-300">•</span>
                                                    <span className="font-medium text-slate-700 dark:text-slate-300 truncate max-w-[150px]" title={ticket.organization_name}>
                                                        {ticket.organization_name}
                                                    </span>
                                                </>
                                            )}
                                            <span className="text-slate-300">•</span>
                                            <span className="capitalize">{ticket.category}</span>
                                            {ticket.messages?.length > 0 && (
                                                <div className="flex items-center gap-1.5 text-indigo-500">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-600"></div>
                                                    <MessageSquare className="w-3.5 h-3.5" />
                                                    <span className="font-medium">{ticket.messages.length}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    <div className="flex-shrink-0 flex items-center gap-2">
                                        {(user?.is_superuser) && (
                                            <button 
                                                onClick={(e) => handleDeleteTicket(e, ticket.id)}
                                                className="flex items-center justify-center w-10 h-10 rounded-full bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 hover:border-red-200 hover:bg-red-50 dark:hover:bg-red-900/30 transition-all text-slate-400 hover:text-red-600"
                                                title="Delete Ticket"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        )}
                                        <div className="flex items-center justify-center w-10 h-10 rounded-full bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 group-hover:border-indigo-200 group-hover:bg-indigo-50 dark:group-hover:bg-indigo-900/30 transition-all text-slate-400 group-hover:text-indigo-600">
                                            <ChevronRight className="w-5 h-5" />
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        ))}
                        </div>
                        <Pagination
                            page={page}
                            totalPages={totalPages}
                            total={total}
                            pageSize={pageSize}
                            onPageChange={setPage}
                            onPageSizeChange={(n) => { setPageSize(n); setPage(1); }}
                        />
                    </>
                )}
            </div>

            {isModalOpen && createPortal(
                <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
                    <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-2xl shadow-2xl flex flex-col overflow-hidden max-h-full border border-slate-200 dark:border-slate-700">
                        <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-white dark:bg-slate-900 shrink-0">
                            <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                                <LifeBuoy className="w-5 h-5 text-indigo-600" /> New Support Ticket
                            </h3>
                            <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors bg-slate-50 dark:bg-slate-800 rounded-full p-1.5">
                                <XCircle className="w-5 h-5" />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto bg-white dark:bg-slate-900">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Category</label>
                                    <select className="w-full border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white rounded-xl px-4 py-2.5 border focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                                        value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}>
                                        <option value="hr">HR Query</option>
                                        <option value="it">IT Support</option>
                                        <option value="payroll">Payroll & Compensation</option>
                                        <option value="other">Other</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Priority</label>
                                    <select className="w-full border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white rounded-xl px-4 py-2.5 border focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                                        value={formData.priority} onChange={e => setFormData({...formData, priority: e.target.value})}>
                                        <option value="low">Low - Routine request</option>
                                        <option value="medium">Medium - Needs attention</option>
                                        <option value="high">High - Blocking my work</option>
                                    </select>
                                </div>
                                <div className="col-span-1 md:col-span-2">
                                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Subject</label>
                                    <input required type="text" className="w-full border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white rounded-xl px-4 py-2.5 border focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                                        value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="Briefly summarize the issue" />
                                </div>
                                <div className="col-span-1 md:col-span-2">
                                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Description</label>
                                    <textarea required rows="4" className="w-full border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white rounded-xl px-4 py-3 border focus:ring-2 focus:ring-indigo-500 outline-none transition-all resize-none"
                                        value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="Provide as much detail as possible..."></textarea>
                                </div>
                                <div className="col-span-1 md:col-span-2">
                                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Attachment (Optional)</label>
                                    <DragDropUpload 
                                        file={formData.attachment}
                                        onFileSelect={(file) => setFormData({...formData, attachment: file})}
                                    />
                                    <p className="text-xs text-slate-500 mt-2">Attach a screenshot or document to help us resolve the issue faster.</p>
                                </div>
                            </div>
                            <div className="pt-6 mt-6 flex justify-end gap-3 border-t border-slate-100 dark:border-slate-800">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl font-medium transition-colors">Cancel</button>
                                <SmartButton type="submit" loading={isSubmitting} success={!isSubmitting && !isModalOpen && formData.title === ''} className="px-6 py-2.5 rounded-xl font-medium shadow-sm">
                                    Submit Ticket
                                </SmartButton>
                            </div>
                        </form>
                    </div>
                </div>
            , document.body)}
        </div>
    );
}
