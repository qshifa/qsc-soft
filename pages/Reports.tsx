import React, { useState, useMemo, useEffect } from 'react';
import { Appointment, Patient, InventoryItem } from '../types';
import { IconBarChart, IconDollarSign, IconUsers, IconBox, IconArrowLeft, IconDownload } from '../components/Icons';

type ReportType = 'appointments' | 'finance' | 'patients' | 'inventory';

// Tooltip component for charts
const ChartTooltip: React.FC<{ content: string; position: { x: number; y: number } | null }> = ({ content, position }) => {
    if (!position) return null;
    return (
        <div
            className="fixed z-10 p-2 text-xs font-semibold text-white bg-slate-800/80 rounded-md shadow-lg pointer-events-none"
            style={{ left: position.x + 15, top: position.y + 15, transition: 'opacity 0.2s', opacity: 1 }}
            dangerouslySetInnerHTML={{ __html: content }}
        />
    );
};

// A simple reusable bar chart component using divs
const BarChart = ({ data, title }: { data: { label: string; value: number; color: string }[], title: string }) => {
    const maxValue = Math.max(...data.map(d => d.value), 1);
    const [tooltip, setTooltip] = useState<{ content: string; position: { x: number; y: number } } | null>(null);

    return (
        <div className="w-full">
            <ChartTooltip content={tooltip?.content || ''} position={tooltip?.position || null} />
            <h4 className="text-md font-semibold text-slate-700 dark:text-slate-300 mb-4">{title}</h4>
            <div className="space-y-3">
                {data.map((item, index) => (
                    <div key={item.label} className="flex items-center group">
                        <span className="w-28 text-sm text-slate-500 dark:text-slate-400 truncate">{item.label}</span>
                        <div className="flex-1 bg-slate-200 dark:bg-slate-700 rounded-full h-7">
                             <div 
                                onMouseMove={(e) => setTooltip({ content: `<strong>${item.label}</strong>: ${item.value.toLocaleString('bn-BD')}`, position: { x: e.clientX, y: e.clientY } })}
                                onMouseLeave={() => setTooltip(null)}
                                className={`${item.color} h-7 rounded-full flex items-center justify-end pr-2 transition-all duration-300 ease-out group-hover:opacity-80`} 
                                style={{ 
                                    width: `${(item.value / maxValue) * 100}%`, 
                                    minWidth: '24px',
                                    animation: `slide-in-left 0.5s ${index * 0.05}s ease-out forwards`,
                                    transformOrigin: 'left center',
                                    transform: 'scaleX(0)'
                                 }}
                             >
                                <span className="text-xs font-bold text-white text-shadow-sm">{item.value.toLocaleString('bn-BD')}</span>
                             </div>
                        </div>
                    </div>
                ))}
            </div>
             <style>{`
                @keyframes slide-in-left {
                    from { transform: scaleX(0); }
                    to { transform: scaleX(1); }
                }
            `}</style>
        </div>
    );
};

// Stat Card component
const StatCard = ({ title, value, icon: Icon, color }: { title: string, value: string | number, icon: React.FC<{className?: string}>, color: string }) => (
    <div className="bg-white dark:bg-slate-800/50 p-5 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50 flex items-center overflow-hidden hover:-translate-y-1 transition-transform duration-300">
        <div className={`flex-shrink-0 flex items-center justify-center h-14 w-14 rounded-full ${color.replace('text-', 'bg-').replace('600', '100')} dark:bg-opacity-20`}>
            <Icon className={`h-7 w-7 ${color}`} />
        </div>
        <div className="ml-4">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400 truncate">{title}</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white">{value}</p>
        </div>
    </div>
);


// Report Components
const AppointmentReport = ({ appointments }: { appointments: Appointment[] }) => {
    const stats = useMemo(() => {
        const statusCounts = appointments.reduce((acc, app) => {
            acc[app.status] = (acc[app.status] || 0) + 1;
            return acc;
        }, {} as Record<Appointment['status'], number>);
        
        const last7Days = Array.from({ length: 7 }, (_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - i);
            return d.toDateString();
        });

        const appointmentsLast7Days = last7Days.map(dateStr => {
            const count = appointments.filter(a => new Date(a.date).toDateString() === dateStr).length;
            return { label: new Date(dateStr).toLocaleDateString('bn-BD', { weekday: 'short'}), value: count, color: 'bg-primary-500' };
        }).reverse();

        return { total: appointments.length, statusCounts, appointmentsLast7Days };
    }, [appointments]);

    const statusChartData = Object.entries(stats.statusCounts).map(([status, value]) => ({
        label: status,
        value: value as number, // Explicitly cast to number
        color: {
            'Pending': 'bg-amber-500', 'Confirmed': 'bg-primary-500', 'Verified': 'bg-sky-500',
            'Checked-in': 'bg-blue-500', 'Completed': 'bg-emerald-500', 'Cancelled': 'bg-rose-500', 'In Progress': 'bg-violet-500'
        }[status] || 'bg-slate-500'
    }));

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                <StatCard title="মোট অ্যাপয়েন্টমেন্ট" value={stats.total.toLocaleString('bn-BD')} icon={IconBarChart} color="text-primary-600" />
                <StatCard title="সম্পন্ন" value={(stats.statusCounts.Completed || 0).toLocaleString('bn-BD')} icon={IconUsers} color="text-emerald-600" />
                <StatCard title="পেন্ডিং" value={(stats.statusCounts.Pending || 0).toLocaleString('bn-BD')} icon={IconUsers} color="text-amber-600" />
            </div>
            <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
                <BarChart data={statusChartData} title="স্ট্যাটাস অনুযায়ী অ্যাপয়েন্টমেন্ট" />
            </div>
            <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
                <BarChart data={stats.appointmentsLast7Days} title="শেষ ৭ দিনের অ্যাপয়েন্টমেন্ট" />
            </div>
        </div>
    );
};

const VerticalBarChart = ({ data, title }: { data: { label: string; value: number; color: string }[], title: string }) => {
    const maxValue = Math.max(...data.map(d => d.value), 1);
    const [tooltip, setTooltip] = useState<{ content: string; position: { x: number; y: number } } | null>(null);
    
    return (
        <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50 h-full">
             <ChartTooltip content={tooltip?.content || ''} position={tooltip?.position || null} />
            <h4 className="text-lg font-bold text-slate-800 dark:text-white mb-4">{title}</h4>
            <div className="flex justify-around items-end h-64 pt-4 border-b-2 border-slate-200 dark:border-slate-700">
                {data.map((item, index) => (
                    <div key={index} className="flex flex-col items-center h-full justify-end group w-1/5"
                        onMouseMove={(e) => setTooltip({ content: `<strong>${item.label}</strong>: ৳${item.value.toLocaleString('bn-BD')}`, position: { x: e.clientX, y: e.clientY } })}
                        onMouseLeave={() => setTooltip(null)}
                    >
                        <div className="relative flex items-end h-full w-10">
                            <div 
                                className={`${item.color} w-full rounded-t-md group-hover:opacity-80 transition-all duration-300 ease-out`}
                                style={{ 
                                    height: `${(item.value / maxValue) * 100}%`,
                                    transform: 'scaleY(0)',
                                    transformOrigin: 'bottom',
                                    animation: `growUp 0.5s ${index * 0.1}s ease-out forwards` 
                                }}
                            >
                                <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-sm font-bold text-slate-700 dark:text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity">
                                    {item.value.toLocaleString('bn-BD')}
                                </span>
                            </div>
                        </div>
                        <span className="mt-2 text-xs text-slate-500 dark:text-slate-400 text-center">{item.label}</span>
                    </div>
                ))}
            </div>
            <style>
                {`
                @keyframes growUp {
                    from { transform: scaleY(0); }
                    to { transform: scaleY(1); }
                }
                `}
            </style>
        </div>
    );
};

const FinanceReport = ({ appointments }: { appointments: Appointment[] }) => {
    const stats = useMemo(() => {
        const completed = appointments.filter(a => a.status === 'Completed' || a.status === 'Checked-in');
        const totalRevenue = completed.reduce((sum, a) => sum + (a.amountPaid || 0), 0);
        const potentialRevenue = completed.reduce((sum, a) => sum + (a.consultationFee || 0) + (a.treatmentFee || 0), 0);
        const outstanding = Math.max(0, potentialRevenue - totalRevenue);
        return { totalRevenue, potentialRevenue, outstanding };
    }, [appointments]);

    const financeChartData = [
        { label: "মোট আয়", value: stats.totalRevenue, color: 'bg-emerald-500' },
        { label: "সম্ভাব্য আয়", value: stats.potentialRevenue, color: 'bg-sky-500' },
        { label: "বকেয়া", value: stats.outstanding, color: 'bg-rose-500' },
    ];

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <StatCard title="মোট আয়" value={`৳${stats.totalRevenue.toLocaleString('bn-BD')}`} icon={IconDollarSign} color="text-emerald-600" />
                <StatCard title="সম্ভাব্য আয়" value={`৳${stats.potentialRevenue.toLocaleString('bn-BD')}`} icon={IconDollarSign} color="text-sky-600" />
                <StatCard title="বকেয়া" value={`৳${stats.outstanding.toLocaleString('bn-BD')}`} icon={IconDollarSign} color="text-rose-600" />
            </div>
            <VerticalBarChart data={financeChartData} title="আর্থিক অবস্থার চিত্র" />
        </div>
    );
};


const DonutChart = ({ data, title }: { data: { label: string; value: number; color: string }[], title:string }) => {
    const total = data.reduce((acc, item) => acc + item.value, 0);
    const radius = 80;
    const circumference = 2 * Math.PI * radius;
    let accumulatedPercentage = 0;
    const [tooltip, setTooltip] = useState<{ content: string; position: { x: number; y: number } } | null>(null);

    return (
        <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
             <ChartTooltip content={tooltip?.content || ''} position={tooltip?.position || null} />
            <h4 className="text-lg font-bold text-slate-800 dark:text-white mb-4 text-center">{title}</h4>
            <div className="relative flex items-center justify-center w-48 h-48 mx-auto group">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 200 200">
                    <circle cx="100" cy="100" r={radius} fill="transparent" strokeWidth="25" className="text-slate-200 dark:text-slate-700" />
                    {data.map((item, index) => {
                        const percentage = total > 0 ? (item.value / total) * 100 : 0;
                        const rotation = accumulatedPercentage * 3.6;
                        accumulatedPercentage += percentage;
                        return (
                            <circle
                                key={index}
                                cx="100" cy="100" r={radius}
                                fill="transparent"
                                strokeWidth="25"
                                strokeDasharray={`${circumference} ${circumference}`}
                                className={`${item.color.replace('bg-', 'stroke-')} transition-all duration-300 group-hover:opacity-80 hover:!opacity-100 cursor-pointer`}
                                onMouseMove={(e) => setTooltip({ content: `<strong>${item.label}</strong>: ${item.value.toLocaleString('bn-BD')} (${percentage.toFixed(1)}%)`, position: { x: e.clientX, y: e.clientY } })}
                                onMouseLeave={() => setTooltip(null)}
                                style={{ 
                                    strokeDashoffset: circumference,
                                    transform: `rotate(${rotation}deg)`, 
                                    transformOrigin: '50% 50%',
                                    animation: `donut-fill 1s ${index * 0.1}s ease-out forwards`,
                                    '--final-offset': circumference - (percentage / 100) * circumference,
                                } as React.CSSProperties}
                            />
                        );
                    })}
                </svg>
                <div className="absolute flex flex-col items-center justify-center">
                    <span className="text-3xl font-bold text-slate-800 dark:text-white">{total.toLocaleString('bn-BD')}</span>
                    <span className="text-sm text-slate-500 dark:text-slate-400">মোট</span>
                </div>
            </div>
            <div className="mt-6 flex justify-center flex-wrap gap-x-4 gap-y-2">
                {data.map((item, index) => (
                    <div key={index} className="flex items-center text-sm">
                        <span className={`w-3 h-3 rounded-full mr-2 ${item.color}`}></span>
                        <span className="text-slate-600 dark:text-slate-400">{item.label}:</span>
                        <span className="font-semibold text-slate-800 dark:text-slate-200 ml-1">
                            {item.value.toLocaleString('bn-BD')}
                        </span>
                    </div>
                ))}
            </div>
            <style>{`
                @keyframes donut-fill {
                    from { stroke-dashoffset: ${circumference}; }
                    to { stroke-dashoffset: var(--final-offset); }
                }
            `}</style>
        </div>
    );
};

const PatientDemographicsReport = ({ patients }: { patients: Patient[] }) => {
    const stats = useMemo(() => {
        if (patients.length === 0) {
            return {
                total: 0,
                avgAge: 0,
                maleCount: 0,
                femaleCount: 0,
                genderCounts: {},
                countryCounts: {},
                ageBrackets: { '০-১৮': 0, '১৯-৪০': 0, '৪১-৬০': 0, '৬০+': 0 }
            };
        }

        const totalAge = patients.reduce((sum, p) => sum + p.age, 0);
        const genderCounts = patients.reduce((acc, p) => {
            acc[p.gender] = (acc[p.gender] || 0) + 1;
            return acc;
        }, {} as Record<Patient['gender'], number>);

        const countryCounts = patients.reduce((acc, p) => {
            acc[p.country] = (acc[p.country] || 0) + 1;
            return acc;
        }, {} as Record<Patient['country'], number>);

        const ageBrackets = { '০-১৮': 0, '১৯-৪০': 0, '৪১-৬০': 0, '৬০+': 0 };
        patients.forEach(p => {
            if (p.age <= 18) ageBrackets['০-১৮']++;
            else if (p.age <= 40) ageBrackets['১৯-৪০']++;
            else if (p.age <= 60) ageBrackets['৪১-৬০']++;
            else ageBrackets['৬০+']++;
        });

        return {
            total: patients.length,
            avgAge: Math.round(totalAge / patients.length),
            maleCount: genderCounts['Male'] || 0,
            femaleCount: genderCounts['Female'] || 0,
            genderCounts,
            countryCounts,
            ageBrackets
        };
    }, [patients]);

    const genderChartData = [
        { label: 'পুরুষ', value: stats.genderCounts['Male'] || 0, color: 'bg-sky-500' },
        { label: 'মহিলা', value: stats.genderCounts['Female'] || 0, color: 'bg-rose-500' },
        { label: 'অন্যান্য', value: stats.genderCounts['Other'] || 0, color: 'bg-slate-500' }
    ].filter(d => d.value > 0);

    const countryChartData = [
        { label: 'বাংলাদেশ', value: stats.countryCounts['Bangladesh'] || 0, color: 'bg-emerald-500' },
        { label: 'বিদেশ', value: stats.countryCounts['Abroad'] || 0, color: 'bg-primary-500' }
    ].filter(d => d.value > 0);
    
    const ageChartData = Object.entries(stats.ageBrackets).map(([label, value], i) => ({ 
        label, 
        value: value as number, // Explicitly cast to number
        color: ['bg-primary-500', 'bg-sky-500', 'bg-emerald-500', 'bg-violet-500'][i] 
    }));

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <StatCard title="মোট রোগী" value={stats.total.toLocaleString('bn-BD')} icon={IconUsers} color="text-primary-600" />
                    <StatCard title="গড় বয়স" value={`${stats.avgAge.toLocaleString('bn-BD')} বছর`} icon={IconUsers} color="text-violet-600" />
                    <StatCard title="পুরুষ : মহিলা" value={`${stats.maleCount}:${stats.femaleCount}`} icon={IconUsers} color="text-teal-600" />
                </div>
                <VerticalBarChart data={ageChartData} title="বয়স অনুযায়ী রোগী" />
            </div>
            <div className="lg:col-span-1 space-y-6">
                <DonutChart data={genderChartData} title="লিঙ্গ অনুযায়ী বন্টন" />
                <DonutChart data={countryChartData} title="অবস্থান অনুযায়ী বন্টন" />
            </div>
        </div>
    );
};


const InventoryReport = ({ inventoryItems }: { inventoryItems: InventoryItem[] }) => {
    const stats = useMemo(() => {
        return {
            total: inventoryItems.length,
            inStock: inventoryItems.filter(i => i.status === 'In Stock').length,
            lowStock: inventoryItems.filter(i => i.status === 'Low Stock').length,
            outOfStock: inventoryItems.filter(i => i.status === 'Out of Stock').length,
        };
    }, [inventoryItems]);

    const stockStatusData = [
        { label: 'স্টকে আছে', value: stats.inStock, color: 'bg-emerald-500' },
        { label: 'স্টক কম', value: stats.lowStock, color: 'bg-amber-500' },
        { label: 'স্টক নেই', value: stats.outOfStock, color: 'bg-rose-500' },
    ];

     const handleExportCSV = () => {
        const csvHeaders = ['"ID"', '"Name"', '"Stock"', '"Status"'];
        const csvRows = inventoryItems.map(i => [ `"${i.id}"`, `"${i.name}"`, i.stock, `"${i.status}"` ].join(','));
        const csvContent = [csvHeaders.join(','), ...csvRows].join('\n');
        const blob = new Blob([`\uFEFF${csvContent}`], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'inventory_report.csv';
        link.click();
        URL.revokeObjectURL(link.href);
    };

    return (
        <div className="space-y-6">
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-6">
                 <DonutChart data={stockStatusData} title="ইনভেন্টরি স্ট্যাটাস" />
                 <div className="space-y-6">
                    <StatCard title="মোট আইটেম" value={stats.total} icon={IconBox} color="text-primary-600" />
                    <StatCard title="স্টক কম" value={stats.lowStock} icon={IconBox} color="text-amber-600" />
                    <StatCard title="স্টক নেই" value={stats.outOfStock} icon={IconBox} color="text-rose-600" />
                 </div>
            </div>
            <div className="bg-white dark:bg-slate-800/50 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50 overflow-hidden">
                <div className="p-4 flex justify-between items-center">
                    <h3 className="text-lg font-bold">ইনভেন্টরি তালিকা</h3>
                     <button onClick={handleExportCSV} className="px-4 py-2 bg-emerald-600 text-white text-sm font-semibold rounded-lg hover:bg-emerald-700 flex items-center gap-2">
                        <IconDownload className="w-4 h-4" />
                        CSV ডাউনলোড
                    </button>
                </div>
                 <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
                         {/* table content... */}
                    </table>
                </div>
            </div>
        </div>
    );
};


const Reports = ({ appointments, patients, inventoryItems }: { appointments: Appointment[]; patients: Patient[]; inventoryItems: InventoryItem[] }) => {
    const [activeReport, setActiveReport] = useState<ReportType | null>(null);

    const reportTypes = [
        { id: 'appointments', icon: IconBarChart, title: 'অ্যাপয়েন্টমেন্ট বিশ্লেষণ', description: 'মাসিক, সাপ্তাহিক অ্যাপয়েন্টমেন্টের সংখ্যা, স্ট্যাটাস এবং ট্রেন্ড দেখুন।' },
        { id: 'finance', icon: IconDollarSign, title: 'আর্থিক সারসংক্ষেপ', description: 'নির্দিষ্ট সময়ের মধ্যে আয়, ব্যয় এবং লাভের বিস্তারিত রিপোর্ট জেনারেট করুন।' },
        { id: 'patients', icon: IconUsers, title: 'রোগীর ডেমোগ্রাফিক্স', description: 'বয়স, লিঙ্গ এবং অবস্থান অনুযায়ী রোগীদের ডেটা বিশ্লেষণ করুন।' },
        { id: 'inventory', icon: IconBox, title: 'ইনভেন্টরি স্টক লেভেল', description: 'বর্তমান স্টক, কম স্টক এবং স্টক শেষ হওয়া আইটেমগুলির রিপোর্ট দেখুন।' },
    ];
    
    const renderActiveReport = () => {
        switch(activeReport) {
            case 'appointments': return <AppointmentReport appointments={appointments} />;
            case 'finance': return <FinanceReport appointments={appointments} />;
            case 'patients': return <PatientDemographicsReport patients={patients} />;
            case 'inventory': return <InventoryReport inventoryItems={inventoryItems} />;
            default: return null;
        }
    };
    
    const activeReportDetails = reportTypes.find(r => r.id === activeReport);

    if (activeReport) {
        return (
            <div className="animate-fade-in-up">
                 <button onClick={() => setActiveReport(null)} className="flex items-center text-sm font-medium text-primary-600 dark:text-primary-400 hover:underline mb-4">
                    <IconArrowLeft className="w-4 h-4 mr-2" />
                    সকল রিপোর্টে ফিরে যান
                </button>
                <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-6">{activeReportDetails?.title}</h1>
                {renderActiveReport()}
            </div>
        )
    }

    return (
        <div className="animate-fade-in-up">
            <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-6">রিপোর্ট এবং অ্যানালিটিক্স</h1>
            <p className="mb-8 text-slate-600 dark:text-slate-400">আপনার প্রয়োজনীয় রিপোর্ট নির্বাচন করুন। প্রতিটি রিপোর্ট বিস্তারিত ডেটা এবং ভিজ্যুয়ালাইজেশন প্রদান করে।</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {reportTypes.map(report => (
                    <div 
                        key={report.id} 
                        onClick={() => setActiveReport(report.id as ReportType)}
                        className="bg-white dark:bg-slate-800/50 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50 p-6 flex flex-col items-start hover:shadow-lg hover:-translate-y-1 transition-all cursor-pointer group"
                    >
                        <div className="p-3 bg-primary-100 dark:bg-primary-500/20 rounded-full mb-4 group-hover:bg-primary-200 dark:group-hover:bg-primary-500/30 transition-colors">
                            <report.icon className="w-7 h-7 text-primary-600 dark:text-primary-400" />
                        </div>
                        <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-2">{report.title}</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400 text-left flex-grow">{report.description}</p>
                        <span className="mt-4 pt-2 text-sm font-semibold text-primary-600 dark:text-primary-400 flex items-center transition-transform duration-300 group-hover:translate-x-1">
                            রিপোর্ট দেখুন <span className="ml-1">&rarr;</span>
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Reports;
