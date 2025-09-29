import React, { useState, useEffect } from 'react';
import { Appointment, Patient, View } from '../types';
import { IconArrowLeft, IconCheckCircle, IconDollarSign, IconFileText, IconAlertTriangle, IconSpinner, IconStethoscope } from '../components/Icons';

interface DiagnosisFormProps {
    appointment: Appointment;
    patient: Patient;
    instructionsList: string[];
    chiefComplaintsList: string[];
    diagnosesList: string[];
    onSave: (data: {
        appointmentId: string;
        chiefComplaints: string;
        diagnosis: string;
        instructions: string[];
        treatmentStatus: Appointment['treatmentStatus'];
        treatmentFee?: number;
        amountPaidToday?: number;
    }) => void;
    navigate: (view: View) => void;
}

const QuickAddList: React.FC<{ title: string; items: string[]; onSelect: (item: string) => void; }> = ({ title, items, onSelect }) => {
    if (items.length === 0) return null;
    return (
        <div>
            <h4 className="text-sm font-semibold text-slate-600 dark:text-slate-400 mb-2">{title}</h4>
            <div className="flex flex-wrap gap-2">
                {items.map((item, index) => (
                    <button
                        key={index}
                        type="button"
                        onClick={() => onSelect(item)}
                        className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-sm rounded-full hover:bg-primary-100 dark:hover:bg-primary-900/50 hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
                    >
                        + {item}
                    </button>
                ))}
            </div>
        </div>
    );
};

const DiagnosisForm: React.FC<DiagnosisFormProps> = ({ appointment, patient, instructionsList, chiefComplaintsList, diagnosesList, onSave, navigate }) => {
    const [chiefComplaints, setChiefComplaints] = useState('');
    const [diagnosis, setDiagnosis] = useState(appointment.diagnosis || '');
    const [selectedInstructions, setSelectedInstructions] = useState<string[]>(appointment.practitionerInstructions || []);
    const [requiresSpecialTreatment, setRequiresSpecialTreatment] = useState(!!appointment.treatmentFee);
    const [treatmentFee, setTreatmentFee] = useState<string>(appointment.treatmentFee?.toString() || '');
    const [amountPaidToday, setAmountPaidToday] = useState<string>('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        const selected = appointment.selectedChiefComplaints || [];
        const existing = appointment.chiefComplaints || '';
        
        const formattedSelected = selected.map(c => `- ${c}`).join('\n');
        
        // Combine selected complaints with existing manually entered text
        const combined = [formattedSelected, existing].filter(Boolean).join('\n\n');
        
        setChiefComplaints(combined);
    }, [appointment]);

    const handleInstructionToggle = (instruction: string) => {
        setSelectedInstructions(prev => 
            prev.includes(instruction) ? prev.filter(i => i !== instruction) : [...prev, instruction]
        );
    };

    const handleAddComplaint = (complaint: string) => {
        setChiefComplaints(prev => prev ? `${prev}\n- ${complaint}` : `- ${complaint}`);
    };
    const handleAddDiagnosis = (diag: string) => {
        setDiagnosis(prev => prev ? `${prev}\n- ${diag}` : `- ${diag}`);
    };

    const handleSave = (treatmentStatus: Appointment['treatmentStatus']) => {
        setIsSubmitting(true);
        // Simulate API call
        setTimeout(() => {
            onSave({
                appointmentId: appointment.id,
                chiefComplaints,
                diagnosis,
                instructions: selectedInstructions,
                treatmentStatus: treatmentStatus,
                treatmentFee: requiresSpecialTreatment && treatmentFee ? parseFloat(treatmentFee) : undefined,
                amountPaidToday: requiresSpecialTreatment && amountPaidToday ? parseFloat(amountPaidToday) : undefined,
            });
            // No need to set isSubmitting to false, as we navigate away.
        }, 1500);
    };

    const fee = parseFloat(treatmentFee) || 0;
    const paid = parseFloat(amountPaidToday) || 0;
    const remaining = fee - paid;
    
    return (
        <div>
            <div className="mb-6">
                 <button onClick={() => navigate(View.PRACTITIONER_DASHBOARD)} className="flex items-center text-sm font-medium text-primary-600 dark:text-primary-400 hover:underline">
                    <IconArrowLeft className="w-4 h-4 mr-2" />
                    ড্যাশবোর্ডে ফিরে যান
                </button>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 mb-6 flex items-center space-x-6">
                <img src={patient.profilePictureUrl} alt={patient.name} className="w-20 h-20 rounded-full border-4 border-primary-300 object-cover" />
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 dark:text-white">{patient.name}</h1>
                    <p className="text-md text-slate-500 dark:text-slate-400">রোগীর আইডি: {patient.id} | বয়স: {patient.age}</p>
                </div>
            </div>

            <div className="space-y-6">
                <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 space-y-4">
                    <h3 className="text-lg font-bold flex items-center"><IconStethoscope className="w-5 h-5 mr-2 text-rose-500"/>রোগীর সমস্যা ও রোগ নির্ণয়</h3>
                    <div>
                        <label htmlFor="chiefComplaints" className="label-class">প্রধান সমস্যা (Chief Complaints)</label>
                        <textarea id="chiefComplaints" value={chiefComplaints} onChange={e => setChiefComplaints(e.target.value)} rows={4} className="input-class"></textarea>
                        <div className="mt-3">
                            <QuickAddList title="দ্রুত যোগ করুন" items={chiefComplaintsList} onSelect={handleAddComplaint} />
                        </div>
                    </div>
                    <div>
                        <label htmlFor="diagnosis" className="label-class">রোগ নির্ণয় (Diagnosis)</label>
                        <textarea id="diagnosis" value={diagnosis} onChange={e => setDiagnosis(e.target.value)} rows={4} className="input-class"></textarea>
                        <div className="mt-3">
                            <QuickAddList title="দ্রুত যোগ করুন" items={diagnosesList} onSelect={handleAddDiagnosis} />
                        </div>
                    </div>
                </div>
            
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 space-y-4">
                        <h3 className="text-lg font-bold flex items-center"><IconFileText className="w-5 h-5 mr-2 text-primary-500"/>সাধারণ পরামর্শ</h3>
                         <div className="space-y-2">
                            {instructionsList.map((inst, index) => (
                                <label key={index} className="flex items-center p-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                                        checked={selectedInstructions.includes(inst)}
                                        onChange={() => handleInstructionToggle(inst)}
                                    />
                                    <span className="ml-3 text-slate-700 dark:text-slate-300">{inst}</span>
                                </label>
                            ))}
                        </div>
                    </div>
                     <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 space-y-4">
                        <h3 className="text-lg font-bold flex items-center"><IconDollarSign className="w-5 h-5 mr-2 text-emerald-500"/>বিশেষ চিকিৎসা ও পেমেন্ট</h3>
                         <label className="flex items-center p-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer text-lg">
                            <input
                                type="checkbox"
                                className="h-5 w-5 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                                checked={requiresSpecialTreatment}
                                onChange={() => setRequiresSpecialTreatment(!requiresSpecialTreatment)}
                            />
                            <span className="ml-3 font-semibold text-slate-800 dark:text-slate-200">বিশেষ চিকিৎসা প্রয়োজন</span>
                        </label>

                        {requiresSpecialTreatment && (
                            <div className="p-4 border-t dark:border-slate-700 space-y-4">
                                <div>
                                    <label className="label-class">চিকিৎসা ফি (BDT)</label>
                                    <input type="number" value={treatmentFee} onChange={e => setTreatmentFee(e.target.value)} className="input-class" placeholder="2000" />
                                </div>
                                 <div>
                                    <label className="label-class">আজ পেমেন্ট করেছেন (BDT)</label>
                                    <input type="number" value={amountPaidToday} onChange={e => setAmountPaidToday(e.target.value)} className="input-class" placeholder="1000" />
                                </div>
                                <div className="mt-4 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg text-sm space-y-1 border dark:border-slate-700">
                                    <div className="flex justify-between">
                                        <span className="text-slate-600 dark:text-slate-400">মোট ফি:</span>
                                        <span className="font-semibold">BDT {fee.toLocaleString('bn-BD')}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-slate-600 dark:text-slate-400">আজ পরিশোধিত:</span>
                                        <span className="font-semibold">BDT {paid.toLocaleString('bn-BD')}</span>
                                    </div>
                                    <hr className="border-slate-200 dark:border-slate-600 my-1"/>
                                    <div className={`flex justify-between font-bold ${remaining > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                                        <span>{remaining > 0 ? 'বকেয়া:' : 'অবশিষ্ট:'}</span>
                                        <span>BDT {remaining.toLocaleString('bn-BD')}</span>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="mt-6 bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 flex flex-col md:flex-row justify-end items-center gap-4">
                 <button onClick={() => handleSave('Incomplete')} disabled={isSubmitting} className="w-full md:w-auto flex items-center justify-center px-4 py-2 bg-amber-500 text-white font-semibold rounded-lg hover:bg-amber-600 dark:bg-amber-600 dark:hover:bg-amber-700 transition-colors disabled:bg-slate-400 dark:disabled:bg-slate-600">
                    {isSubmitting ? <IconSpinner className="w-5 h-5 mr-2" /> : <IconAlertTriangle className="w-5 h-5 mr-2" />}
                    {isSubmitting ? 'সংরক্ষণ করা হচ্ছে...' : 'চিকিৎসা অসম্পূর্ণ রাখুন'}
                </button>
                <button onClick={() => handleSave('Completed')} disabled={isSubmitting} className="w-full md:w-auto flex items-center justify-center px-6 py-2 bg-emerald-600 text-white font-semibold rounded-lg hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600 transition-colors disabled:bg-slate-400 dark:disabled:bg-slate-600">
                    {isSubmitting ? <IconSpinner className="w-5 h-5 mr-2" /> : <IconCheckCircle className="w-5 h-5 mr-2" />}
                    {isSubmitting ? 'সংরক্ষণ করা হচ্ছে...' : 'চিকিৎসা সম্পন্ন করুন ও সংরক্ষণ করুন'}
                </button>
            </div>
        </div>
    );
};

export default DiagnosisForm;