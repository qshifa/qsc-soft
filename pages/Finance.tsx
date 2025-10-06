import React, { useState, useMemo, useEffect } from 'react';
import { useAppContext } from '../context/useAppContext';
import { Invoice, PaymentRecord, UserRole } from '../types.ts';
import { IconPlus, IconEdit, IconTrash, IconSearch, IconDollarSign, IconFileText } from '../components/Icons';
import ConfirmationModal from '../components/ConfirmationModal';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';

interface PaymentRecordFormProps {
    invoiceId?: string; // Make optional for editing existing records
    paymentRecord?: PaymentRecord | null; // For editing
    onSave: (payment: Omit<PaymentRecord, 'id'>) => void;
    onCancel: () => void;
    loading: boolean;
}

const PaymentRecordForm: React.FC<PaymentRecordFormProps> = ({ invoiceId, paymentRecord, onSave, onCancel, loading }) => {
    const { t, state } = useAppContext();
    const [formData, setFormData] = useState<Omit<PaymentRecord, 'id'>>(
        paymentRecord || {
            invoiceId: invoiceId || '', // Use provided invoiceId or empty string
            amount: 0,
            paymentDate: new Date(),
            method: 'Cash',
            receivedBy: state.currentUser?.name || 'Unknown',
        }
    );
    const [errors, setErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        if (paymentRecord) {
            setFormData({
                ...paymentRecord,
                paymentDate: new Date(paymentRecord.paymentDate), // Ensure date is a Date object
            });
        } else if (invoiceId) {
            setFormData({
                invoiceId: invoiceId,
                amount: 0,
                paymentDate: new Date(),
                method: 'Cash',
                receivedBy: state.currentUser?.name || 'Unknown',
            });
        }
        setErrors({});
    }, [paymentRecord, invoiceId, state.currentUser?.name]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: name === 'amount' ? parseFloat(value) : value,
        }));
        setErrors(prev => ({ ...prev, [name]: '' }));
    };

    const validate = () => {
        const newErrors: Record<string, string> = {};
        if (!formData.invoiceId) newErrors.invoiceId = t.invoiceId + ' ' + t.isRequired;
        if (formData.amount <= 0) newErrors.amount = t.enterValid + ' ' + t.amountPaid;
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (validate()) {
            onSave(formData);
        }
    };

    return (
        <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-md">
            <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-4">
                {paymentRecord ? t.editPaymentRecord : t.addPaymentRecord}
            </h2>
            <form onSubmit={handleSubmit}>
                <div className="mb-4">
                    <label htmlFor="invoiceId" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                        {t.invoiceId}
                    </label>
                    <input
                        type="text"
                        id="invoiceId"
                        name="invoiceId"
                        value={formData.invoiceId}
                        onChange={handleChange}
                        className={`w-full px-3 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 dark:bg-slate-700 dark:border-slate-600 dark:text-white ${
                            errors.invoiceId ? 'border-red-500' : 'border-slate-300 dark:border-slate-600'
                        }`}
                        placeholder={t.invoiceId}
                        disabled={loading || !!paymentRecord} // Disable if editing or adding to a specific invoice
                    />
                    {errors.invoiceId && <p className="text-red-500 text-xs mt-1">{errors.invoiceId}</p>}
                </div>
                <div className="mb-4">
                    <label htmlFor="amount" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                        {t.amountPaid}
                    </label>
                    <input
                        type="number"
                        id="amount"
                        name="amount"
                        value={formData.amount}
                        onChange={handleChange}
                        className={`w-full px-3 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 dark:bg-slate-700 dark:border-slate-600 dark:text-white ${
                            errors.amount ? 'border-red-500' : 'border-slate-300 dark:border-slate-600'
                        }`}
                        disabled={loading}
                    />
                    {errors.amount && <p className="text-red-500 text-xs mt-1">{errors.amount}</p>}
                </div>
                <div className="mb-4">
                    <label htmlFor="method" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                        {t.paymentMethod}
                    </label>
                    <select
                        id="method"
                        name="method"
                        value={formData.method}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 dark:bg-slate-700 dark:text-white"
                        disabled={loading}
                    >
                        <option value="Cash">{t.cash}</option>
                        <option value="Card">{t.card}</option>
                        <option value="Mobile Banking">{t.mobileBanking}</option>
                    </select>
                </div>
                <div className="flex justify-end space-x-3">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                        disabled={loading}
                    >
                        {t.cancel}
                    </button>
                    <button
                        type="submit"
                        className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:bg-primary-400 disabled:cursor-not-allowed"
                        disabled={loading}
                    >
                        {loading ? t.loading : t.save}
                    </button>
                </div>
            </form>
        </div>
    );
};

const Finance: React.FC = () => {
    const { state, dispatch, t, showToast } = useAppContext();
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState<'invoices' | 'transactions'>('invoices');
    const [searchTerm, setSearchTerm] = useState('');
    const [isPaymentFormOpen, setIsPaymentFormOpen] = useState(false);
    const [selectedInvoiceId, setSelectedInvoiceId] = useState<string | null>(null);
    const [editingPaymentRecord, setEditingPaymentRecord] = useState<PaymentRecord | null>(null); // For editing payment records
    const [isConfirmationModalOpen, setIsConfirmationModalOpen] = useState(false);
    const [invoiceToDelete, setInvoiceToDelete] = useState<string | null>(null);
    const [paymentRecordToDelete, setPaymentRecordToDelete] = useState<string | null>(null); // For deleting payment records

    const isAdminOrAccountant = user?.role === UserRole.ADMIN || user?.role === UserRole.ACCOUNTANT;

    const filteredInvoices = useMemo(() => {
        if (!searchTerm.trim()) return state.invoices;
        return state.invoices.filter(invoice =>
            invoice.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            invoice.id.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [state.invoices, searchTerm]);

    const filteredPaymentRecords = useMemo(() => {
        if (!searchTerm.trim()) return state.paymentRecords;
        return state.paymentRecords.filter(payment =>
            payment.invoiceId.toLowerCase().includes(searchTerm.toLowerCase()) ||
            payment.method.toLowerCase().includes(searchTerm.toLowerCase()) ||
            payment.receivedBy.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [state.paymentRecords, searchTerm]);

    const handleAddPayment = (invoiceId: string) => {
        setSelectedInvoiceId(invoiceId);
        setEditingPaymentRecord(null);
        setIsPaymentFormOpen(true);
    };

    const handleEditPayment = (payment: PaymentRecord) => {
        setEditingPaymentRecord(payment);
        setSelectedInvoiceId(payment.invoiceId); // Set invoiceId for context
        setIsPaymentFormOpen(true);
    };

    const handleSavePayment = async (paymentData: Omit<PaymentRecord, 'id'>) => {
        dispatch({ type: 'SET_LOADING', payload: true });
        try {
            if (editingPaymentRecord) {
                const updatedPayment = await api.updatePaymentRecord({ ...paymentData, id: editingPaymentRecord.id });
                dispatch({ type: 'UPDATE_PAYMENT_RECORD', payload: updatedPayment });
                showToast(t.paymentUpdatedSuccess, 'success');
            } else {
                const newPayment = await api.addPaymentRecord(paymentData);
                dispatch({ type: 'ADD_PAYMENT_RECORD', payload: newPayment });
                showToast(t.paymentAddedSuccess, 'success');
            }
            // Always refetch/update the associated invoice to reflect payment changes
            if (paymentData.invoiceId) {
                const updatedInvoice = await api.fetchInvoiceById(paymentData.invoiceId);
                dispatch({ type: 'UPDATE_INVOICE', payload: updatedInvoice });
            }
            setIsPaymentFormOpen(false);
            setSelectedInvoiceId(null);
            setEditingPaymentRecord(null);
        } catch (error) {
            console.error('Failed to save payment record:', error);
            showToast(editingPaymentRecord ? t.paymentUpdateFailed : t.paymentAddFailed, 'error');
        } finally {
            dispatch({ type: 'SET_LOADING', payload: false });
        }
    };

    const handleUpdateInvoiceStatus = async (invoiceId: string, status: 'Pending' | 'Paid' | 'Partial' | 'Cancelled') => {
        dispatch({ type: 'SET_LOADING', payload: true });
        try {
            const updatedInvoice = await api.updateInvoiceStatus(invoiceId, status);
            dispatch({ type: 'UPDATE_INVOICE', payload: updatedInvoice });
            showToast(t.invoiceUpdatedSuccess, 'success');
        } catch (error) {
            console.error('Failed to update invoice status:', error);
            showToast(t.invoiceUpdateFailed, 'error');
        } finally {
            dispatch({ type: 'SET_LOADING', payload: false });
        }
    };

    const handleDeleteInvoice = async () => {
        if (!invoiceToDelete) return;
        dispatch({ type: 'SET_LOADING', payload: true });
        try {
            await api.deleteInvoice(invoiceToDelete);
            dispatch({ type: 'DELETE_INVOICE', payload: invoiceToDelete });
            showToast(t.invoiceDeletedSuccess, 'success');
            setIsConfirmationModalOpen(false);
            setInvoiceToDelete(null);
        } catch (error) {
            console.error('Failed to delete invoice:', error);
            showToast(t.invoiceDeleteFailed, 'error');
        } finally {
            dispatch({ type: 'SET_LOADING', payload: false });
        }
    };

    const handleDeletePaymentRecord = async () => {
        if (!paymentRecordToDelete) return;
        dispatch({ type: 'SET_LOADING', payload: true });
        try {
            const deletedPayment = await api.deletePaymentRecord(paymentRecordToDelete);
            dispatch({ type: 'DELETE_PAYMENT_RECORD', payload: paymentRecordToDelete });
            // Also update the associated invoice
            if (deletedPayment.invoiceId) {
                const updatedInvoice = await api.fetchInvoiceById(deletedPayment.invoiceId);
                dispatch({ type: 'UPDATE_INVOICE', payload: updatedInvoice });
            }
            showToast(t.paymentDeletedSuccess, 'success');
            setIsConfirmationModalOpen(false);
            setPaymentRecordToDelete(null);
        } catch (error) {
            console.error('Failed to delete payment record:', error);
            showToast(t.paymentDeleteFailed, 'error');
        } finally {
            dispatch({ type: 'SET_LOADING', payload: false });
        }
    };

    const openDeleteConfirmation = (id: string, type: 'invoice' | 'payment') => {
        if (type === 'invoice') {
            setInvoiceToDelete(id);
            setPaymentRecordToDelete(null);
        } else {
            setPaymentRecordToDelete(id);
            setInvoiceToDelete(null);
        }
        setIsConfirmationModalOpen(true);
    };

    if (!isAdminOrAccountant) {
        return (
            <div className="flex items-center justify-center h-full text-slate-500 dark:text-slate-400 text-lg">
                {t.unauthorizedAccess}
            </div>
        );
    }

    return (
        <div className="p-6">
            <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-6">{t.financeManagement}</h1>

            <div className="flex border-b border-slate-200 dark:border-slate-700 mb-6">
                <button
                    onClick={() => setActiveTab('invoices')}
                    className={`px-4 py-3 text-sm font-semibold border-b-2 transition-colors ${
                        activeTab === 'invoices'
                            ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                            : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700 dark:text-slate-400 dark:hover:border-slate-600 dark:hover:text-slate-200'
                    }`}
                >
                    {t.invoices}
                </button>
                <button
                    onClick={() => setActiveTab('transactions')}
                    className={`px-4 py-3 text-sm font-semibold border-b-2 transition-colors ${
                        activeTab === 'transactions'
                            ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                            : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700 dark:text-slate-400 dark:hover:border-slate-600 dark:hover:text-slate-200'
                    }`}
                >
                    {t.transactions}
                </button>
            </div>

            <div className="flex justify-between items-center mb-6">
                <div className="relative w-full max-w-md">
                    <input
                        type="text"
                        placeholder={t.search + '...'}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <IconSearch className="h-5 w-5 text-slate-400" />
                    </div>
                </div>
                {activeTab === 'invoices' && (
                    <button
                        onClick={() => console.log('Add new invoice - not implemented yet')} // Placeholder for adding new invoice
                        className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors shadow-md"
                    >
                        <IconPlus className="w-5 h-5 mr-2" />
                        {t.addPaymentRecord} {/* This button will be for adding payment records to existing invoices */}
                    </button>
                )}
            </div>

            {isPaymentFormOpen && (selectedInvoiceId || editingPaymentRecord) && (
                <div className="mb-6">
                    <PaymentRecordForm
                        invoiceId={selectedInvoiceId || undefined}
                        paymentRecord={editingPaymentRecord}
                        onSave={handleSavePayment}
                        onCancel={() => {
                            setIsPaymentFormOpen(false);
                            setSelectedInvoiceId(null);
                            setEditingPaymentRecord(null);
                        }}
                        loading={state.loading}
                    />
                </div>
            )}

            {state.loading && (
                <p className="text-center text-slate-500 dark:text-slate-400">{t.loading}</p>
            )}

            {!state.loading && activeTab === 'invoices' && filteredInvoices.length === 0 ? (
                <div className="text-center py-12 text-slate-500 dark:text-slate-400">
                    <IconFileText className="w-16 h-16 mx-auto mb-4" />
                    <p className="text-xl font-semibold">{t.noInvoicesFound}</p>
                </div>
            ) : !state.loading && activeTab === 'transactions' && filteredPaymentRecords.length === 0 ? (
                <div className="text-center py-12 text-slate-500 dark:text-slate-400">
                    <IconDollarSign className="w-16 h-16 mx-auto mb-4" />
                    <p className="text-xl font-semibold">{t.noTransactionsFound}</p>
                </div>
            ) : (
                <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md overflow-hidden">
                    {activeTab === 'invoices' && (
                        <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
                            <thead className="bg-slate-50 dark:bg-slate-700">
                                <tr>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">
                                        {t.invoiceId}
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">
                                        {t.patientName}
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">
                                        {t.date}
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">
                                        {t.totalAmount}
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">
                                        {t.amountPaid}
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">
                                        {t.dueAmount}
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">
                                        {t.status}
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">
                                        {t.actions}
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                                {filteredInvoices.map((invoice) => (
                                    <tr key={invoice.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900 dark:text-white">
                                            {invoice.id.substring(0, 8)}...
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-300">
                                            {invoice.patientName}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-300">
                                            {new Date(invoice.date).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-300">
                                            ৳{invoice.totalAmount.toFixed(2)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-300">
                                            ৳{invoice.amountPaid.toFixed(2)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-300">
                                            ৳{invoice.dueAmount.toFixed(2)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                                invoice.status === 'Paid' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                                                invoice.status === 'Partial' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' :
                                                'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                                            }`}>
                                                {invoice.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <button
                                                onClick={() => handleAddPayment(invoice.id)}
                                                className="text-primary-600 hover:text-primary-900 dark:text-primary-400 dark:hover:text-primary-300 mr-3"
                                                title={t.addPaymentRecord}
                                            >
                                                <IconPlus className="w-5 h-5" />
                                            </button>
                                            <select
                                                value={invoice.status}
                                                onChange={(e) => handleUpdateInvoiceStatus(invoice.id, e.target.value as Invoice['status'])}
                                                className="inline-flex justify-center rounded-md border border-slate-300 dark:border-slate-600 shadow-sm px-2 py-1 bg-white dark:bg-slate-700 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 mr-3"
                                                title={t.updateInvoiceStatus}
                                            >
                                                <option value="Pending">{t.statusPending}</option>
                                                <option value="Paid">{t.statusPaid}</option>
                                                <option value="Partial">{t.statusPartial}</option>
                                                <option value="Cancelled">{t.statusCancelled}</option>
                                            </select>
                                            <button
                                                onClick={() => openDeleteConfirmation(invoice.id, 'invoice')}
                                                className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
                                                title={t.delete}
                                            >
                                                <IconTrash className="w-5 h-5" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}

                    {activeTab === 'transactions' && (
                        <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
                            <thead className="bg-slate-50 dark:bg-slate-700">
                                <tr>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">
                                        {t.invoiceId}
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">
                                        {t.amountPaid}
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">
                                        {t.paymentDate}
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">
                                        {t.paymentMethod}
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">
                                        {t.receivedBy}
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">
                                        {t.actions}
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                                {filteredPaymentRecords.map((payment) => (
                                    <tr key={payment.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900 dark:text-white">
                                            {payment.invoiceId.substring(0, 8)}...
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-300">
                                            ৳{payment.amount.toFixed(2)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-300">
                                            {new Date(payment.paymentDate).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-300">
                                            {payment.method}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-300">
                                            {payment.receivedBy}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <button
                                                onClick={() => handleEditPayment(payment)}
                                                className="text-primary-600 hover:text-primary-900 dark:text-primary-400 dark:hover:text-primary-300 mr-3"
                                                title={t.edit}
                                            >
                                                <IconEdit className="w-5 h-5" />
                                            </button>
                                            <button
                                                onClick={() => openDeleteConfirmation(payment.id, 'payment')}
                                                className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
                                                title={t.delete}
                                            >
                                                <IconTrash className="w-5 h-5" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            )}

            <ConfirmationModal
                isOpen={isConfirmationModalOpen}
                onClose={() => setIsConfirmationModalOpen(false)}
                onConfirm={invoiceToDelete ? handleDeleteInvoice : handleDeletePaymentRecord}
                title={t.confirmDelete}
                message={invoiceToDelete ? t.confirmDeleteInvoice : t.confirmDeletePaymentRecord}
                confirmText={t.delete}
                cancelText={t.cancel}
                loading={state.loading}
            />
        </div>
    );
};

export default Finance;
