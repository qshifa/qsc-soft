// /lib/api.ts
import axios from 'axios';
import { 
    Patient, Appointment, InventoryItem, AuditLogEntry, User, Task, EducationalArticle, 
    Practitioner, UserRole, FormField, Invoice, PaymentRecord 
} from '../types';

// ===================================================================================
// AXIOS INSTANCE FOR API CALLS
// ===================================================================================

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'; // Assuming backend runs on 5000

const axiosInstance = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Function to set the authorization token
export const setAuthToken = (token: string | null) => {
    if (token) {
        axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
        delete axiosInstance.defaults.headers.common['Authorization'];
    }
};

// ===================================================================================
// API FUNCTIONS - These will now make actual HTTP requests.
// ===================================================================================

export const api = {
    // Generic HTTP methods
    get: async (path: string, params?: Record<string, any>) => {
        const response = await axiosInstance.get(path, { params });
        return response.data;
    },
    post: async (path: string, data: any) => {
        const response = await axiosInstance.post(path, data);
        return response.data;
    },
    put: async (path: string, data: any) => {
        const response = await axiosInstance.put(path, data);
        return response.data;
    },
    delete: async (path: string) => {
        const response = await axiosInstance.delete(path);
        return response.data;
    },

    // Fetch all initial data needed for the app
    fetchAllData: async () => api.get('/data/all'),

    // Patients
    fetchPatients: async () => api.get('/patients'),
    createPatient: async (patientData: Record<string, any>): Promise<Patient> => api.post('/patients', patientData), // Changed type to Record<string, any>
    updatePatient: async (updatedPatient: Patient): Promise<Patient> => api.put(`/patients/${updatedPatient.id}`, updatedPatient),

    // Appointments
    fetchAppointments: async () => api.get('/appointments'),
    createAppointment: async (appointmentData: Omit<Appointment, 'id' | 'patientName' | 'qrCodeData'>): Promise<Appointment> => api.post('/appointments', appointmentData),
    updateAppointment: async (updatedAppointment: Appointment): Promise<Appointment> => api.put(`/appointments/${updatedAppointment.id}`, updatedAppointment),
    deleteAppointment: async (appointmentId: string): Promise<{ success: boolean }> => api.delete(`/appointments/${appointmentId}`), // Added deleteAppointment
    getAvailableSlots: async (date: string, practitionerId?: string) => api.get('/appointments/slots', { date, practitionerId }),

    // Users
    createUser: async (userData: Omit<User, 'id'>): Promise<User> => api.post('/users', userData),
    updateUser: async (updatedUser: User): Promise<User> => api.put(`/users/${updatedUser.id}`, updatedUser),
    deleteUser: async (userId: string): Promise<{ success: boolean }> => api.delete(`/users/${userId}`),

    // Inventory
    fetchInventoryItems: async (): Promise<InventoryItem[]> => api.get('/inventory'),
    createInventoryItem: async (itemData: Omit<InventoryItem, 'id'>): Promise<InventoryItem> => api.post('/inventory', itemData),
    updateInventoryItem: async (updatedItem: InventoryItem): Promise<InventoryItem> => api.put(`/inventory/${updatedItem.id}`, updatedItem),
    deleteInventoryItem: async (itemId: string): Promise<{ success: boolean }> => api.delete(`/inventory/${itemId}`),

    // Finance
    fetchInvoices: async (): Promise<Invoice[]> => api.get('/finance/invoices'),
    fetchInvoiceById: async (invoiceId: string): Promise<Invoice> => api.get(`/finance/invoices/${invoiceId}`),
    addPaymentRecord: async (paymentData: Omit<PaymentRecord, 'id'>): Promise<PaymentRecord> => api.post('/finance/payments', paymentData),
    updatePaymentRecord: async (updatedPayment: PaymentRecord): Promise<PaymentRecord> => api.put(`/finance/payments/${updatedPayment.id}`, updatedPayment),
    deletePaymentRecord: async (paymentRecordId: string): Promise<PaymentRecord> => api.delete(`/finance/payments/${paymentRecordId}`),
    updateInvoiceStatus: async (invoiceId: string, status: 'Pending' | 'Paid' | 'Partial' | 'Cancelled'): Promise<Invoice> => api.put(`/finance/invoices/${invoiceId}/status`, { status }),
    deleteInvoice: async (invoiceId: string): Promise<{ success: boolean }> => api.delete(`/finance/invoices/${invoiceId}`),

    // Audit Logs
    fetchAuditLogs: async (params?: { userId?: string; actionType?: string; entityType?: string; startDate?: string; endDate?: string; page?: number; limit?: number }): Promise<{ logs: AuditLogEntry[]; total: number }> => api.get('/audit-logs', params),
};
