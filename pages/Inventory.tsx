import React, { useState, useEffect, useMemo } from 'react';
import { useAppContext } from '../context/useAppContext';
import { InventoryItem, UserRole } from '../types.ts';
import { IconPlus, IconEdit, IconTrash, IconSearch, IconBox } from '../components/Icons';
import ConfirmationModal from '../components/ConfirmationModal';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';

interface InventoryFormProps {
    item?: InventoryItem | null;
    onSave: (item: Omit<InventoryItem, 'id'>) => void;
    onCancel: () => void;
    loading: boolean;
}

const InventoryForm: React.FC<InventoryFormProps> = ({ item, onSave, onCancel, loading }) => {
    const { t } = useAppContext();
    const [formData, setFormData] = useState<Omit<InventoryItem, 'id'>>(
        item || { name: '', stock: 0, lowStockThreshold: 0, status: 'In Stock' }
    );
    const [errors, setErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        if (item) {
            setFormData(item);
        } else {
            setFormData({ name: '', stock: 0, lowStockThreshold: 0, status: 'In Stock' });
        }
        setErrors({});
    }, [item]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: name === 'stock' || name === 'lowStockThreshold' ? parseInt(value) : value }));
        setErrors(prev => ({ ...prev, [name]: '' }));
    };

    const validate = () => {
        const newErrors: Record<string, string> = {};
        if (!formData.name.trim()) newErrors.name = t.itemName + ' ' + t.isRequired;
        if (formData.stock < 0) newErrors.stock = t.enterValid + ' ' + t.stock;
        if (formData.lowStockThreshold < 0) newErrors.lowStockThreshold = t.enterValid + ' ' + t.lowStockThreshold;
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
                {item ? t.editItem : t.addNewItem}
            </h2>
            <form onSubmit={handleSubmit}>
                <div className="mb-4">
                    <label htmlFor="name" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                        {t.itemName}
                    </label>
                    <input
                        type="text"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        className={`w-full px-3 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 dark:bg-slate-700 dark:border-slate-600 dark:text-white ${
                            errors.name ? 'border-red-500' : 'border-slate-300 dark:border-slate-600'
                        }`}
                        placeholder={t.itemName}
                        disabled={loading}
                    />
                    {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                </div>
                <div className="mb-4">
                    <label htmlFor="stock" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                        {t.stock}
                    </label>
                    <input
                        type="number"
                        id="stock"
                        name="stock"
                        value={formData.stock}
                        onChange={handleChange}
                        className={`w-full px-3 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 dark:bg-slate-700 dark:border-slate-600 dark:text-white ${
                            errors.stock ? 'border-red-500' : 'border-slate-300 dark:border-slate-600'
                        }`}
                        disabled={loading}
                    />
                    {errors.stock && <p className="text-red-500 text-xs mt-1">{errors.stock}</p>}
                </div>
                <div className="mb-4">
                    <label htmlFor="lowStockThreshold" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                        {t.lowStockThreshold}
                    </label>
                    <input
                        type="number"
                        id="lowStockThreshold"
                        name="lowStockThreshold"
                        value={formData.lowStockThreshold}
                        onChange={handleChange}
                        className={`w-full px-3 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 dark:bg-slate-700 dark:border-slate-600 dark:text-white ${
                            errors.lowStockThreshold ? 'border-red-500' : 'border-slate-300 dark:border-slate-600'
                        }`}
                        disabled={loading}
                    />
                    {errors.lowStockThreshold && <p className="text-red-500 text-xs mt-1">{errors.lowStockThreshold}</p>}
                </div>
                <div className="mb-4">
                    <label htmlFor="status" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                        {t.status}
                    </label>
                    <select
                        id="status"
                        name="status"
                        value={formData.status}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 dark:bg-slate-700 dark:text-white"
                        disabled={loading}
                    >
                        <option value="In Stock">{t.statusInStock}</option>
                        <option value="Low Stock">{t.statusLowStock}</option>
                        <option value="Out of Stock">{t.statusOutOfStock}</option>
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

const Inventory: React.FC = () => {
    const { state, dispatch, t, showToast } = useAppContext();
    const { user } = useAuth();
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
    const [isConfirmationModalOpen, setIsConfirmationModalOpen] = useState(false);
    const [itemToDelete, setItemToDelete] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    const isAdmin = user?.role === UserRole.ADMIN;

    const filteredInventory = useMemo(() => {
        if (!searchTerm.trim()) return state.inventory;
        return state.inventory.filter(item =>
            item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.status.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [state.inventory, searchTerm]);

    const handleAddItem = () => {
        setEditingItem(null);
        setIsFormOpen(true);
    };

    const handleEditItem = (item: InventoryItem) => {
        setEditingItem(item);
        setIsFormOpen(true);
    };

    const handleSaveItem = async (itemData: Omit<InventoryItem, 'id'>) => {
        dispatch({ type: 'SET_LOADING', payload: true });
        try {
            if (editingItem) {
                const updatedItem = await api.updateInventoryItem({ ...itemData, id: editingItem.id });
                dispatch({ type: 'UPDATE_INVENTORY_ITEM', payload: updatedItem });
                showToast(t.itemUpdatedSuccess, 'success');
            } else {
                const newItem = await api.createInventoryItem(itemData);
                dispatch({ type: 'ADD_INVENTORY_ITEM', payload: newItem });
                showToast(t.itemAddedSuccess, 'success');
            }
            setIsFormOpen(false);
        } catch (error) {
            console.error('Failed to save inventory item:', error);
            showToast(editingItem ? t.itemUpdateFailed : t.itemAddFailed, 'error');
        } finally {
            dispatch({ type: 'SET_LOADING', payload: false });
        }
    };

    const handleDeleteItem = async () => {
        if (!itemToDelete) return;
        dispatch({ type: 'SET_LOADING', payload: true });
        try {
            await api.deleteInventoryItem(itemToDelete);
            dispatch({ type: 'DELETE_INVENTORY_ITEM', payload: itemToDelete });
            showToast(t.itemDeletedSuccess, 'success');
            setIsConfirmationModalOpen(false);
            setItemToDelete(null);
        } catch (error) {
            console.error('Failed to delete inventory item:', error);
            showToast(t.itemDeleteFailed, 'error');
        } finally {
            dispatch({ type: 'SET_LOADING', payload: false });
        }
    };

    const openDeleteConfirmation = (itemId: string) => {
        setItemToDelete(itemId);
        setIsConfirmationModalOpen(true);
    };

    if (!isAdmin) {
        return (
            <div className="flex items-center justify-center h-full text-slate-500 dark:text-slate-400 text-lg">
                {t.unauthorizedAccess} {/* Assuming you'll add this translation */}
            </div>
        );
    }

    return (
        <div className="p-6">
            <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-6">{t.inventoryManagement}</h1>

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
                <button
                    onClick={handleAddItem}
                    className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors shadow-md"
                >
                    <IconPlus className="w-5 h-5 mr-2" />
                    {t.addNewItem}
                </button>
            </div>

            {isFormOpen && (
                <div className="mb-6">
                    <InventoryForm
                        item={editingItem}
                        onSave={handleSaveItem}
                        onCancel={() => setIsFormOpen(false)}
                        loading={state.loading}
                    />
                </div>
            )}

            {state.loading && (
                <p className="text-center text-slate-500 dark:text-slate-400">{t.loading}</p>
            )}

            {!state.loading && filteredInventory.length === 0 ? (
                <div className="text-center py-12 text-slate-500 dark:text-slate-400">
                    <IconBox className="w-16 h-16 mx-auto mb-4" />
                    <p className="text-xl font-semibold">{t.noInventoryItemsFound}</p>
                </div>
            ) : (
                <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md overflow-hidden">
                    <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
                        <thead className="bg-slate-50 dark:bg-slate-700">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">
                                    {t.itemName}
                                </th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">
                                    {t.stock}
                                </th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">
                                    {t.lowStockThreshold}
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
                            {filteredInventory.map((item) => (
                                <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900 dark:text-white">
                                        {item.name}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-300">
                                        {item.stock}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-300">
                                        {item.lowStockThreshold}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                            item.status === 'In Stock' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                                            item.status === 'Low Stock' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' :
                                            'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                                        }`}>
                                            {item.status === 'In Stock' ? t.statusInStock :
                                             item.status === 'Low Stock' ? t.statusLowStock :
                                             t.statusOutOfStock}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <button
                                            onClick={() => handleEditItem(item)}
                                            className="text-primary-600 hover:text-primary-900 dark:text-primary-400 dark:hover:text-primary-300 mr-3"
                                            title={t.edit}
                                        >
                                            <IconEdit className="w-5 h-5" />
                                        </button>
                                        <button
                                            onClick={() => openDeleteConfirmation(item.id)}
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
                </div>
            )}

            <ConfirmationModal
                isOpen={isConfirmationModalOpen}
                onClose={() => setIsConfirmationModalOpen(false)}
                onConfirm={handleDeleteItem}
                title={t.confirmDelete}
                message={t.confirmDeleteItem}
                confirmText={t.delete}
                cancelText={t.cancel}
                loading={state.loading}
            />
        </div>
    );
};

export default Inventory;
