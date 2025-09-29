import React, { useState, useRef, useEffect } from 'react';
import { Appointment, Patient, View, Practitioner } from '../types';
import { IconArrowLeft, IconPrinter, IconDownload, IconSpinner, IconCheckCircle, IconAlertTriangle } from '../components/Icons';
import { scanTextForSuspiciousUrls } from '../types';
import { ToastType } from '../components/Toast';

declare const html2canvas: any;
declare const jspdf: any;

interface PrescriptionGeneratorProps {
    appointment: Appointment;
    patient: Patient;
    practitioner: Practitioner;
    onSave: (updatedAppointment: Appointment) => void;
    navigate: (view: View) => void;
    showToast: (message: string, type: ToastType) => void;
}

const PrescriptionGenerator: React.FC<PrescriptionGeneratorProps> = ({ appointment, patient, practitioner, onSave, navigate, showToast }) => {
    const [complaints, setComplaints] = useState('');
    const [diagnosis, setDiagnosis] = useState(appointment.diagnosis || '');
    const [advice, setAdvice] = useState(appointment.practitionerInstructions?.join('\n') || '');
    const [followUp, setFollowUp] = useState('');
    const [isDownloading, setIsDownloading] = useState(false);
    const prescriptionRef = useRef<HTMLDivElement>(null);

     useEffect(() => {
        const selected = appointment.selectedChiefComplaints || [];
        const existing = appointment.chiefComplaints || '';
        const formattedSelected = selected.map(c => `- ${c}`).join('\n');
        const combined = [formattedSelected, existing].filter(Boolean).join('\n\n');
        setComplaints(combined);
    }, [appointment]);

    const handleSave = () => {
        const updatedAppointment: Appointment = {
            ...appointment,
            medications: [], // Medications are no longer managed here
            chiefComplaints: complaints,
            diagnosis,
            practitionerInstructions: advice.split('\n').filter(line => line.trim() !== ''),
        };
        onSave(updatedAppointment);
    };

     const handleDownloadPdf = async () => {
        if (!prescriptionRef.current || typeof jspdf === 'undefined' || typeof html2canvas === 'undefined') {
            showToast('PDF তৈরির জন্য প্রয়োজনীয় লাইব্রেরি লোড হয়নি।', 'error');
            return;
        }
        setIsDownloading(true);
        try {
            const canvas = await html2canvas(prescriptionRef.current, { scale: 2, useCORS: true, backgroundColor: '#ffffff' });
            const imgData = canvas.toDataURL('image/png');
            const { jsPDF } = jspdf;
            const pdf = new jsPDF('p', 'mm', 'a4');
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = pdf.internal.pageSize.getHeight();
            const imgWidth = canvas.width;
            const imgHeight = canvas.height;
            const ratio = Math.min((pdfWidth - 20) / imgWidth, (pdfHeight - 20) / imgHeight);
            
            const imgX = (pdfWidth - imgWidth * ratio) / 2;
            const imgY = 10;
    
            pdf.addImage(imgData, 'PNG', imgX, imgY, imgWidth * ratio, imgHeight * ratio);
            pdf.save(`Prescription-${patient.name}-${appointment.id}.pdf`);
        } catch (error) {
            console.error("Error generating PDF:", error);
            showToast("দুঃখিত, PDF তৈরি করতে একটি সমস্যা হয়েছে।", "error");
        } finally {
            setIsDownloading(false);
        }
    };

    const suspiciousUrls = scanTextForSuspiciousUrls(advice);
    
    return (
        <div>
            <style>{`
                @media print {
                    body * { visibility: hidden; }
                    #prescription-paper, #prescription-paper * { visibility: visible; }
                    #prescription-paper { 
                        position: absolute; left: 0; top: 0; width: 100%; height: auto; margin: 0; padding: 20px; border: none; box-shadow: none;
                        --tw-bg-opacity: 1 !important; background-color: rgb(255 255 255 / var(--tw-bg-opacity)) !important; color: black !important;
                    }
                    .no-print { display: none !important; }
                    textarea { border-color: transparent !important; resize: none !important; color: black !important; background-color: transparent !important; }
                    input { border-color: transparent !important; color: black !important; background-color: transparent !important; }
                    .print-border-bottom { border-bottom: 1px dotted #94a3b8 !important; }
                    .dark #prescription-paper * { color: black !important; border-color: #94a3b8 !important; }
                }
            `}</style>
            <div className="mb-6 flex justify-between items-center no-print">
                 <button onClick={() => navigate(View.PRACTITIONER_DASHBOARD)} className="flex items-center text-sm font-medium text-primary-600 dark:text-primary-400 hover:underline">
                    <IconArrowLeft className="w-4 h-4 mr-2" />
                    ড্যাশবোর্ডে ফিরে যান
                </button>
                <div className="flex gap-2">
                    <button onClick={handleDownloadPdf} disabled={isDownloading} className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white font-semibold rounded-lg">
                        {isDownloading ? <IconSpinner className="w-5 h-5"/> : <IconDownload className="w-5 h-5"/>} ডাউনলোড
                    </button>
                    <button onClick={() => window.print()} className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600 text-white font-semibold rounded-lg"><IconPrinter className="w-5 h-5"/> প্রিন্ট</button>
                    <button onClick={handleSave} className="flex items-center gap-2 px-6 py-2 bg-primary-600 hover:bg-primary-700 dark:bg-primary-500 dark:hover:bg-primary-600 text-white font-semibold rounded-lg">
                        <IconCheckCircle className="w-5 h-5"/>সংরক্ষণ
                    </button>
                </div>
            </div>

            <div ref={prescriptionRef} id="prescription-paper" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-200 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 max-w-4xl mx-auto p-4 sm:p-8 md:p-12 font-sans">
                <header className="flex justify-between items-start pb-4 border-b-2 border-slate-700 dark:border-slate-500">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">{practitioner.name}</h1>
                        <p className="text-slate-600 dark:text-slate-400">{practitioner.specialty}</p>
                    </div>
                    <div className="text-right">
                         <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">কুরআনিক শিফা সেন্টার</h2>
                        <p className="text-sm text-slate-500 dark:text-slate-400">আপনার সুস্থতা আমাদের কাম্য</p>
                    </div>
                </header>

                <section className="grid grid-cols-3 gap-4 py-3 text-sm border-b border-slate-300 dark:border-slate-700">
                    <div><strong>রোগী:</strong> {patient.name}</div>
                    <div><strong>বয়স:</strong> {patient.age}</div>
                    <div><strong>তারিখ:</strong> {new Date(appointment.date).toLocaleDateString('bn-BD')}</div>
                </section>
                
                 <main className="pt-6 min-h-[500px] space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8">
                        <div>
                            <h3 className="font-bold text-slate-700 dark:text-slate-300">C/C (Chief Complaints)</h3>
                            <textarea value={complaints} onChange={(e) => setComplaints(e.target.value)} rows={4} className="w-full mt-1 p-1 bg-transparent text-sm text-slate-600 dark:text-slate-300 border rounded-md border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-1 focus:ring-primary-500 print-border-bottom"/>
                        </div>
                        <div>
                            <h3 className="font-bold text-slate-700 dark:text-slate-300">Diagnosis</h3>
                            <textarea value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} rows={4} className="w-full mt-1 p-1 bg-transparent text-sm text-slate-600 dark:text-slate-300 border rounded-md border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-1 focus:ring-primary-500 print-border-bottom"/>
                        </div>
                    </div>
                     <div>
                        <h3 className="font-bold text-slate-700 dark:text-slate-300">পরামর্শ (Advice)</h3>
                         <textarea value={advice} onChange={(e) => setAdvice(e.target.value)} rows={6} className="w-full mt-1 p-1 bg-transparent text-sm text-slate-600 dark:text-slate-300 border rounded-md border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-1 focus:ring-primary-500 print-border-bottom"/>
                         {suspiciousUrls.length > 0 && (
                            <div className="no-print mt-2 p-3 bg-amber-50 dark:bg-amber-900/50 border-l-4 border-amber-400 text-amber-800 dark:text-amber-300">
                                <div className="flex">
                                    <div className="flex-shrink-0">
                                        <IconAlertTriangle className="h-5 w-5" />
                                    </div>
                                    <div className="ml-3">
                                        <p className="text-sm font-semibold">সতর্কতা: সন্দেহজনক লিঙ্ক সনাক্ত হয়েছে!</p>
                                        <ul className="text-xs list-disc list-inside mt-1">
                                            {suspiciousUrls.map((url, index) => <li key={index} className="truncate font-mono">{url}</li>)}
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                     <div>
                        <h3 className="font-bold text-slate-700 dark:text-slate-300">ফলো-আপ (Follow-up)</h3>
                        <input type="text" placeholder="e.g., ২ সপ্তাহ পর" value={followUp} onChange={e => setFollowUp(e.target.value)} className="w-full mt-1 p-1 bg-transparent text-sm border-b border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-0 focus:border-primary-500 print-border-bottom"/>
                    </div>
                </main>
                <footer className="mt-16 pt-6 text-right border-t-2 border-slate-700 dark:border-slate-500">
                     <p className="font-bold text-slate-800 dark:text-slate-100">{practitioner.name}</p>
                    <p className="text-sm text-slate-600 dark:text-slate-400">স্বাক্ষর</p>
                </footer>
            </div>
        </div>
    );
};

export default PrescriptionGenerator;