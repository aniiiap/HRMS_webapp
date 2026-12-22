import { api } from './client';

export const helpdeskApi = {
    getCategories: () => api.get('/api/helpdesk/categories/'),
    createCategory: (name) => api.post('/api/helpdesk/categories/', { name }),
    deleteCategory: (id) => api.delete(`/api/helpdesk/categories/${id}/`),
    getOptions: (optionType) => api.get('/api/helpdesk/options/', { params: optionType ? { option_type: optionType } : undefined }),
    createOption: (optionType, name) => api.post('/api/helpdesk/options/', { option_type: optionType, name }),
    deleteOption: (id) => api.delete(`/api/helpdesk/options/${id}/`),
    getTickets: (params) => api.get('/api/helpdesk/tickets/', { params }),
    getTicket: (id) => api.get(`/api/helpdesk/tickets/${id}/`),
    createTicket: (formData) => api.post('/api/helpdesk/tickets/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),
    updateTicketStatus: (id, status) => api.patch(`/api/helpdesk/tickets/${id}/update_status/`, { status }),
    fulfillTicketItems: (id, payload) => api.patch(`/api/helpdesk/tickets/${id}/fulfill_items/`, payload),
    deleteTicket: (id) => api.delete(`/api/helpdesk/tickets/${id}/`),
    
    getMessages: (ticketId) => api.get('/api/helpdesk/messages/', { params: { ticket: ticketId } }),
    createMessage: (formData) => api.post('/api/helpdesk/messages/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),
    deleteMessage: (id) => api.delete(`/api/helpdesk/messages/${id}/`),

    getPlatformTickets: (params) => api.get('/api/helpdesk/platform-tickets/', { params }),
    getPlatformTicket: (id) => api.get(`/api/helpdesk/platform-tickets/${id}/`),
    createPlatformTicket: (formData) => api.post('/api/helpdesk/platform-tickets/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),
    updatePlatformTicketStatus: (id, status) => api.patch(`/api/helpdesk/platform-tickets/${id}/update_status/`, { status }),
    deletePlatformTicket: (id) => api.delete(`/api/helpdesk/platform-tickets/${id}/`),
    
    getPlatformMessages: (ticketId) => api.get('/api/helpdesk/platform-messages/', { params: { ticket: ticketId } }),
    createPlatformMessage: (formData) => api.post('/api/helpdesk/platform-messages/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),
    deletePlatformMessage: (id) => api.delete(`/api/helpdesk/platform-messages/${id}/`)
};
