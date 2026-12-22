import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { LifeBuoy, Plus, MessageSquare, Clock, CheckCircle, XCircle, AlertCircle, ChevronRight, Search, Trash2, Settings } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { helpdeskApi } from '../../api/helpdeskApi';
import { assetsApi } from '../../api/assets';
import Pagination from '../../components/Pagination';
import PageHeader from '../../components/ui/PageHeader';
import PageSkeleton from '../../components/ui/PageSkeleton';
import SmartButton from '../../components/ui/SmartButton';
import DragDropUpload from '../../components/ui/DragDropUpload';
import { useAuth } from '../../context/AuthContext';
import { useConfirm } from '../../context/ConfirmContext';

export default function HelpdeskPage() {
    const confirm = useConfirm();
    const { isPrivileged } = useAuth(); // HR/Admin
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
    const [categories, setCategories] = useState([]);
    const [fieldOptions, setFieldOptions] = useState([]);
    const [assets, setAssets] = useState([]);
    const [isAddCategoryOpen, setIsAddCategoryOpen] = useState(false);
    const [manageTab, setManageTab] = useState('categories');
    const [newCategoryName, setNewCategoryName] = useState('');
    const [isAddingCategory, setIsAddingCategory] = useState(false);

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        category: '',
        asset: '',
        requested_items: [],
        priority: 'low',
        attachment: null
    });
    const [subjectMode, setSubjectMode] = useState('');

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

            const ticketsRes = await helpdeskApi.getTickets(params);
            const list = Array.isArray(ticketsRes.data?.results)
                ? ticketsRes.data.results
                : (Array.isArray(ticketsRes.data) ? ticketsRes.data : []);
            setTickets(list);
            setTotal(typeof ticketsRes.data?.count === 'number' ? ticketsRes.data.count : list.length);
        } catch (error) {
            console.error("Failed to load tickets", error);
        } finally {
            setLoading(false);
        }
    }, [page, pageSize, activeTab, debouncedSearch, dateFrom, dateTo]);

    const fetchMeta = useCallback(async () => {
        try {
            const [categoriesRes, optionsRes, assetsRes] = await Promise.all([
                helpdeskApi.getCategories().catch(() => ({ data: { results: [] } })),
                helpdeskApi.getOptions().catch(() => ({ data: { results: [] } })),
                assetsApi.getAssets({ nopaginate: 'true' }).catch(() => ({ data: { results: [] } }))
            ]);
            setCategories(Array.isArray(categoriesRes.data?.results) ? categoriesRes.data.results : (Array.isArray(categoriesRes.data) ? categoriesRes.data : []));
            setFieldOptions(Array.isArray(optionsRes.data?.results) ? optionsRes.data.results : (Array.isArray(optionsRes.data) ? optionsRes.data : []));
            setAssets(Array.isArray(assetsRes.data?.results) ? assetsRes.data.results : (Array.isArray(assetsRes.data) ? assetsRes.data : []));
        } catch (error) {
            console.error("Failed to load helpdesk metadata", error);
        }
    }, []);

    useEffect(() => {
        void fetchMeta();
    }, [fetchMeta]);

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
            await helpdeskApi.deleteTicket(id);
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
        if (formData.asset) data.append('asset', formData.asset);
        if (formData.requested_items.length > 0) {
            data.append('requested_items', JSON.stringify(formData.requested_items));
        }
        data.append('priority', formData.priority);
        if (formData.attachment) {
            data.append('attachment', formData.attachment);
        }

        try {
            await helpdeskApi.createTicket(data);
            setIsModalOpen(false);
            setFormData({ title: '', description: '', category: '',
        asset: '', requested_items: [], priority: 'low', attachment: null });
            setSubjectMode('');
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
    const adminEquipmentOptions = fieldOptions.filter((o) => o.option_type === 'equipment');
    const adminSubjectOptions = fieldOptions.filter((o) => o.option_type === 'subject');
    const equipmentChoices = adminEquipmentOptions.map((o) => o.name);
    const subjectChoices = adminSubjectOptions.map((o) => o.name);

    return (
        <div className="max-w-6xl mx-auto space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                        <LifeBuoy className="w-6 h-6 text-indigo-600" /> Helpdesk
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-1">Manage and track your support requests and queries.</p>
                </div>
                <div className="flex gap-3">
                    {isPrivileged && (
                        <button
                            onClick={() => setIsAddCategoryOpen(true)}
                            className="flex items-center gap-2 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors shadow-sm font-medium"
                        >
                            <Settings className="w-4 h-4" />
                            Manage Options
                        </button>
                    )}
                    <button 
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl hover:bg-indigo-700 transition-colors shadow-sm font-medium"
                    >
                        <Plus className="w-4 h-4" />
                        Raise a Ticket
                    </button>
                </div>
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
                                to={`/helpdesk/${ticket.id}`}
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
                                            <div className="flex items-center gap-2">
                                                {ticket.employee_avatar ? (
                                                    <img src={ticket.employee_avatar} alt="" className="w-5 h-5 rounded-full object-cover" />
                                                ) : (
                                                    <div className="w-5 h-5 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-[10px] font-bold text-slate-600 dark:text-slate-300">
                                                        {ticket.employee_name.charAt(0)}
                                                    </div>
                                                )}
                                                <span>{ticket.employee_name}</span>
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                                <div className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-600"></div>
                                                <span className="capitalize">{ticket.category}</span>
                                            </div>
                                            {ticket.asset_name && (
                                                <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-xs">
                                                    Asset: {ticket.asset_name}
                                                </div>
                                            )}
                                            {ticket.requested_items?.length > 0 && (
                                                <div className="flex items-center gap-1.5 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300 px-2 py-0.5 rounded text-xs font-medium">
                                                    Items: {ticket.requested_items.join(', ')} ({ticket.provided_items?.length || 0}/{ticket.requested_items.length} provided)
                                                </div>
                                            )}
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
                                        <button 
                                            onClick={(e) => handleDeleteTicket(e, ticket.id)}
                                            className="flex items-center justify-center w-10 h-10 rounded-full bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 hover:border-red-200 hover:bg-red-50 dark:hover:bg-red-900/30 transition-all text-slate-400 hover:text-red-600"
                                            title="Delete Ticket"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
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


            {isAddCategoryOpen && createPortal(
                <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
                    <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-700 flex flex-col max-h-[85vh]">
                        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                            <h3 className="font-bold text-slate-900 dark:text-slate-100">Manage Helpdesk Options</h3>
                            <button onClick={() => setIsAddCategoryOpen(false)} className="text-slate-400 hover:text-slate-600">
                                <XCircle className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="px-6 pt-3 border-b border-slate-100 dark:border-slate-800 flex gap-2">
                            {[
                                { id: 'categories', label: 'Categories' },
                                { id: 'equipment', label: 'Equipment Items' },
                                { id: 'subject', label: 'Subject Options' },
                            ].map((t) => (
                                <button
                                    key={t.id}
                                    type="button"
                                    onClick={() => { setManageTab(t.id); setNewCategoryName(''); }}
                                    className={`px-3 py-2 text-xs font-semibold border-b-2 transition-colors ${
                                        manageTab === t.id
                                            ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                                            : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                                    }`}
                                >
                                    {t.label}
                                </button>
                            ))}
                        </div>
                        <div className="p-6 overflow-y-auto flex-1">
                            <div className="flex gap-2 mb-5">
                                <input
                                    type="text"
                                    className="flex-1 border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white rounded-xl px-4 py-2 text-sm border focus:ring-2 focus:ring-indigo-500 outline-none"
                                    placeholder={
                                        manageTab === 'categories'
                                            ? 'Add new category...'
                                            : manageTab === 'equipment'
                                                ? 'Add equipment (e.g. Mouse, Screen)...'
                                                : 'Add subject preset...'
                                    }
                                    value={newCategoryName}
                                    onChange={e => setNewCategoryName(e.target.value)}
                                />
                                <SmartButton loading={isAddingCategory} onClick={async () => {
                                    if (!newCategoryName.trim()) return;
                                    setIsAddingCategory(true);
                                    try {
                                        if (manageTab === 'categories') {
                                            await helpdeskApi.createCategory(newCategoryName.trim());
                                        } else {
                                            await helpdeskApi.createOption(manageTab, newCategoryName.trim());
                                        }
                                        setNewCategoryName('');
                                        await fetchMeta();
                                    } catch {
                                        toast.error('Failed to add option (it may already exist).');
                                    } finally { setIsAddingCategory(false); }
                                }} className="px-4 py-2 rounded-xl text-sm font-medium">Add</SmartButton>
                            </div>
                            <div className="space-y-2">
                                {(manageTab === 'categories'
                                    ? categories
                                    : manageTab === 'equipment'
                                        ? adminEquipmentOptions
                                        : adminSubjectOptions
                                ).map(item => (
                                    <div key={item.id} className="flex justify-between items-center bg-slate-50 dark:bg-slate-800 p-3 rounded-lg border border-slate-100 dark:border-slate-700">
                                        <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{item.name}</span>
                                        <button onClick={async () => {
                                            const ok = await confirm({
                                                title: 'Delete Option',
                                                message: `Are you sure you want to delete "${item.name}"?`,
                                                confirmLabel: 'Delete',
                                                destructive: true,
                                            });
                                            if (!ok) return;
                                            try {
                                                if (manageTab === 'categories') {
                                                    await helpdeskApi.deleteCategory(item.id);
                                                } else {
                                                    await helpdeskApi.deleteOption(item.id);
                                                }
                                                await fetchMeta();
                                                toast.success(`Deleted "${item.name}".`);
                                            } catch {
                                                toast.error('Failed to delete item.');
                                            }
                                        }} className="text-slate-400 hover:text-red-500 transition-colors">
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                ))}
                                {(manageTab === 'categories'
                                    ? categories
                                    : manageTab === 'equipment'
                                        ? adminEquipmentOptions
                                        : adminSubjectOptions
                                ).length === 0 && (
                                    <p className="text-center text-sm text-slate-500">
                                        {manageTab === 'categories'
                                            ? 'No categories found.'
                                            : manageTab === 'equipment'
                                                ? 'No equipment items configured.'
                                                : 'No subject options configured.'}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>, document.body
            )}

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
                                    <select required className="w-full border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white rounded-xl px-4 py-2.5 border focus:ring-2 focus:ring-indigo-500 outline-none transition-all truncate"
                                        value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}>
                                        <option value="">-- Select Category --</option>
                                        {categories.map(c => (
                                            <option key={c.id} value={c.name}>{c.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Priority</label>
                                    <select className="w-full border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white rounded-xl px-4 py-2.5 border focus:ring-2 focus:ring-indigo-500 outline-none transition-all truncate"
                                        value={formData.priority} onChange={e => setFormData({...formData, priority: e.target.value})}>
                                        <option value="low">Low - Routine request</option>
                                        <option value="medium">Medium - Needs attention</option>
                                        <option value="high">High - Blocking my work</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Related Asset (Optional)</label>
                                    <select className="w-full border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white rounded-xl px-4 py-2.5 border focus:ring-2 focus:ring-indigo-500 outline-none transition-all truncate"
                                        value={formData.asset} onChange={e => setFormData({...formData, asset: e.target.value})}>
                                        <option value="">-- Select Assigned Asset --</option>
                                        {assets.map(a => (
                                            <option key={a.id} value={a.id}>{a.category_name ? `${a.category_name} - ` : ''}{a.name} {a.serial_number ? `(${a.serial_number})` : ''}</option>
                                        ))}
                                    </select>
                                </div>
                                {equipmentChoices.length > 0 && (
                                    <div className="col-span-1 md:col-span-2">
                                        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                                            Request Items / Equipment (Optional)
                                        </label>
                                        <div className="flex flex-wrap gap-2">
                                            {equipmentChoices.map((item) => {
                                                const selected = formData.requested_items.includes(item);
                                                return (
                                                    <button
                                                        key={item}
                                                        type="button"
                                                        onClick={() => {
                                                            setFormData((prev) => ({
                                                                ...prev,
                                                                requested_items: selected
                                                                    ? prev.requested_items.filter((x) => x !== item)
                                                                    : [...prev.requested_items, item],
                                                            }));
                                                        }}
                                                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                                                            selected
                                                                ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                                                                : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                                                        }`}
                                                    >
                                                        {selected ? `✓ ${item}` : `+ ${item}`}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}
                                <div className="col-span-1 md:col-span-2">
                                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Subject</label>
                                    <select
                                        required
                                        value={subjectMode}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            setSubjectMode(val);
                                            setFormData((prev) => ({
                                                ...prev,
                                                title: val === '__other__' ? '' : val,
                                            }));
                                        }}
                                        className="w-full border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white rounded-xl px-4 py-2.5 border focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                                    >
                                        <option value="">-- Select Subject --</option>
                                        {subjectChoices.map((s) => (
                                            <option key={s} value={s}>{s}</option>
                                        ))}
                                        <option value="__other__">Other (Write custom subject)</option>
                                    </select>
                                    {subjectMode === '__other__' && (
                                        <input
                                            required
                                            type="text"
                                            className="mt-2.5 w-full border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white rounded-xl px-4 py-2.5 border focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                                            value={formData.title}
                                            onChange={e => setFormData({ ...formData, title: e.target.value })}
                                            placeholder="Write your ticket subject..."
                                        />
                                    )}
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
