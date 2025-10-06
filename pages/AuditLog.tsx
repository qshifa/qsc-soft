import React, { useState, useEffect, useMemo } from 'react';
import { useAppContext } from '../context/useAppContext';
import { AuditLogEntry, UserRole } from '../types.ts';
import { IconSearch, IconFilter, IconXCircle, IconShield } from '../components/Icons';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';

const ITEMS_PER_PAGE = 10;

const AuditLog: React.FC = () => {
    const { state, dispatch, t, showToast } = useAppContext();
    const { user } = useAuth();
    const [filters, setFilters] = useState({
        userId: '',
        actionType: '',
        entityType: '',
        startDate: '',
        endDate: '',
    });
    const [currentPage, setCurrentPage] = useState(1);
    const [totalLogs, setTotalLogs] = useState(0);
    const [loadingLogs, setLoadingLogs] = useState(false);

    const isAdmin = user?.role === UserRole.ADMIN;

    useEffect(() => {
        const fetchLogs = async () => {
            if (!isAdmin) return;

            setLoadingLogs(true);
            try {
                const response = await api.fetchAuditLogs({
                    ...filters,
                    page: currentPage,
                    limit: ITEMS_PER_PAGE,
                });
                dispatch({ type: 'SET_AUDIT_LOGS', payload: response.logs });
                setTotalLogs(response.total);
            } catch (error) {
                console.error('Failed to fetch audit logs:', error);
                showToast('Failed to fetch audit logs.', 'error');
            } finally {
                setLoadingLogs(false);
            }
        };
        fetchLogs();
    }, [filters, currentPage, isAdmin, dispatch, showToast]);

    const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
        setCurrentPage(1); // Reset to first page on filter change
    };

    const handleClearFilters = () => {
        setFilters({
            userId: '',
            actionType: '',
            entityType: '',
            startDate: '',
            endDate: '',
        });
        setCurrentPage(1);
    };

    const totalPages = Math.ceil(totalLogs / ITEMS_PER_PAGE);

    if (!isAdmin) {
        return (
            <div className="flex items-center justify-center h-full text-slate-500 dark:text-slate-400 text-lg">
                {t.unauthorizedAccess}
            </div>
        );
    }

    return (
        <div className="p-6">
            <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-6">{t.auditLogView}</h1>

            <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-md mb-6">
                <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-4">{t.filter}</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                        <label htmlFor="userId" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                            {t.user}
                        </label>
                        <select
                            id="userId"
                            name="userId"
                            value={filters.userId}
                            onChange={handleFilterChange}
                            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 dark:bg-slate-700 dark:text-white"
                        >
                            <option value="">{t.all}</option>
                            {state.users.map(u => (
                                <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="actionType" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                            {t.actionType}
                        </label>
                        <input
                            type="text"
                            id="actionType"
                            name="actionType"
                            value={filters.actionType}
                            onChange={handleFilterChange}
                            placeholder={t.actionType}
                            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 dark:bg-slate-700 dark:text-white"
                        />
                    </div>
                    <div>
                        <label htmlFor="entityType" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                            {t.entityType}
                        </label>
                        <input
                            type="text"
                            id="entityType"
                            name="entityType"
                            value={filters.entityType}
                            onChange={handleFilterChange}
                            placeholder={t.entityType}
                            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-slate-700 dark:text-white"
                        />
                    </div>
                    <div>
                        <label htmlFor="startDate" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                            {t.startDate}
                        </label>
                        <input
                            type="date"
                            id="startDate"
                            name="startDate"
                            value={filters.startDate}
                            onChange={handleFilterChange}
                            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 dark:bg-slate-700 dark:text-white"
                        />
                    </div>
                    <div>
                        <label htmlFor="endDate" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                            {t.endDate}
                        </label>
                        <input
                            type="date"
                            id="endDate"
                            name="endDate"
                            value={filters.endDate}
                            onChange={handleFilterChange}
                            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 dark:bg-slate-700 dark:text-white"
                        />
                    </div>
                </div>
                <div className="flex justify-end mt-4">
                    <button
                        onClick={handleClearFilters}
                        className="flex items-center px-4 py-2 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors"
                    >
                        <IconXCircle className="w-5 h-5 mr-2" />
                        {t.clearFilters}
                    </button>
                </div>
            </div>

            {loadingLogs ? (
                <p className="text-center text-slate-500 dark:text-slate-400">{t.loading}</p>
            ) : state.auditLogs.length === 0 ? (
                <div className="text-center py-12 text-slate-500 dark:text-slate-400">
                    <IconShield className="w-16 h-16 mx-auto mb-4" />
                    <p className="text-xl font-semibold">{t.noAuditLogsFound}</p>
                </div>
            ) : (
                <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md overflow-hidden">
                    <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
                        <thead className="bg-slate-50 dark:bg-slate-700">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">
                                    {t.timestamp}
                                </th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">
                                    {t.user}
                                </th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">
                                    {t.actionType}
                                </th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">
                                    {t.entityType}
                                </th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">
                                    {t.entityId}
                                </th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">
                                    {t.details}
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                            {state.auditLogs.map((log) => (
                                <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900 dark:text-white">
                                        {new Date(log.timestamp).toLocaleString()}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-300">
                                        {log.userName} ({log.userId.substring(0, 4)}...)
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-300">
                                        {log.actionType}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-300">
                                        {log.entityType}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-300">
                                        {log.entityId ? log.entityId.substring(0, 8) + '...' : 'N/A'}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-slate-500 dark:text-slate-300">
                                        {log.details}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    <div className="flex justify-between items-center p-4 border-t border-slate-200 dark:border-slate-700">
                        <button
                            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                            disabled={currentPage === 1 || loadingLogs}
                            className="px-4 py-2 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {t.previous}
                        </button>
                        <span className="text-sm text-slate-700 dark:text-slate-300">
                            {t.page} {currentPage} {t.of} {totalPages}
                        </span>
                        <button
                            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                            disabled={currentPage === totalPages || loadingLogs}
                            className="px-4 py-2 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {t.next}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AuditLog;
