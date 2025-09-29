import React, { useState, useMemo, useRef, useEffect } from 'react';
import { FormField, FormFieldType, FormFieldOption } from '../types';
import { IconType, IconAlignLeft, IconPhone, IconChevronDown, IconCheckSquare, IconCircle, IconHeading, IconGripVertical, IconTrash, IconPlus, IconX, IconCheckCircle, IconMail, IconHash, IconAlertTriangle } from '../components/Icons';

const paletteItems: { type: FormFieldType; label: string; icon: React.FC<{ className?: string }> }[] = [
    { type: 'heading', label: 'শিরোনাম', icon: IconHeading },
    { type: 'text', label: 'টেক্সট ইনপুট', icon: IconType },
    { type: 'email', label: 'ইমেইল', icon: IconMail },
    { type: 'number', label: 'সংখ্যা', icon: IconHash },
    { type: 'textarea', label: 'টেক্সট Area', icon: IconAlignLeft },
    { type: 'phone', label: 'ফোন নম্বর', icon: IconPhone },
    { type: 'select', label: 'সিলেক্ট ড্রপডাউন', icon: IconChevronDown },
    { type: 'radio', label: 'রেডিও বাটন', icon: IconCircle },
    { type: 'checkbox', label: 'চেকবক্স', icon: IconCheckSquare },
];

interface CustomFormBuilderProps {
    formStructures: { local: FormField[], abroad: FormField[] };
    onUpdateFormStructures: (formStructures: { local: FormField[], abroad: FormField[] }) => void;
}


const CustomFormBuilder: React.FC<CustomFormBuilderProps> = ({ formStructures, onUpdateFormStructures }) => {
    const [formType, setFormType] = useState<'local' | 'abroad'>('local');
    const [forms, setForms] = useState(formStructures);
    const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null);
    const [draggedItem, setDraggedItem] = useState<{ type: 'new'; fieldType: FormFieldType } | { type: 'move'; id: string } | null>(null);
    const [dropIndex, setDropIndex] = useState<number | null>(null);
    const [previewValues, setPreviewValues] = useState<Record<string, string>>({});
    const [formErrors, setFormErrors] = useState<Record<string, string | null>>({});

    useEffect(() => {
        setForms(formStructures);
    }, [formStructures]);

    const currentFields = forms[formType];
    const selectedField = useMemo(() => currentFields.find(f => f.id === selectedFieldId), [currentFields, selectedFieldId]);

    const validateFieldValue = (field: FormField, value: string): string | null => {
        if (field.required && !value.trim()) {
            return `${field.label} আবশ্যক।`;
        }
        if (!value) return null; // Don't validate optional empty fields

        switch (field.type) {
            case 'email':
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(value)) return 'অনুগ্রহ করে একটি বৈধ ইমেইল ঠিকানা লিখুন।';
                break;
            case 'phone':
                const phoneRegex = /^(?:\+88)?01[3-9]\d{8}$/;
                if (!phoneRegex.test(value)) return 'অনুগ্রহ করে একটি ১১-সংখ্যার বৈধ বাংলাদেশী মোবাইল নম্বর লিখুন।';
                break;
            case 'number':
                if (isNaN(Number(value))) return 'অনুগ্রহ করে একটি বৈধ সংখ্যা লিখুন।';
                break;
        }
        return null;
    };

    const handlePreviewChange = (fieldId: string, value: string) => {
        const field = currentFields.find(f => f.id === fieldId);
        if (!field) return;

        setPreviewValues(prev => ({ ...prev, [fieldId]: value }));
        const error = validateFieldValue(field, value);
        setFormErrors(prev => ({ ...prev, [fieldId]: error }));
    };

    const updateField = (id: string, updates: Partial<FormField>) => {
        setForms(prev => ({
            ...prev,
            [formType]: prev[formType].map(f => f.id === id ? { ...f, ...updates } : f)
        }));
    };

    const addField = (fieldType: FormFieldType, index: number) => {
        const newField: FormField = {
            id: `${fieldType}-${Date.now()}`,
            type: fieldType,
            label: 'নতুন ফিল্ড',
            required: false,
            ...(fieldType === 'select' || fieldType === 'radio' || fieldType === 'checkbox' ? { options: [{ id: `opt-${Date.now()}`, label: 'অপশন ১' }] } : {}),
            ...(fieldType === 'heading' ? { label: 'নতুন শিরোনাম' } : {}),
            ...(fieldType === 'email' ? { label: 'ইমেইল ফিল্ড', placeholder: 'example@email.com' } : {}),
            ...(fieldType === 'number' ? { label: 'সংখ্যা ফিল্ড', placeholder: '123' } : {}),
        };
        const newFields = [...currentFields];
        newFields.splice(index, 0, newField);
        setForms(prev => ({ ...prev, [formType]: newFields }));
    };
    
    const removeField = (id: string) => {
        if (selectedFieldId === id) setSelectedFieldId(null);
        setForms(prev => ({ ...prev, [formType]: prev[formType].filter(f => f.id !== id) }));
    };

    const handleDragStart = (item: { type: 'new'; fieldType: FormFieldType } | { type: 'move'; id: string }) => {
        setDraggedItem(item);
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>, index: number) => {
        e.preventDefault();
        setDropIndex(index);
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        if (!draggedItem) return;

        const targetIndex = dropIndex ?? currentFields.length;
        if (draggedItem.type === 'new') {
            addField(draggedItem.fieldType, targetIndex);
        } else {
            const draggedIndex = currentFields.findIndex(f => f.id === draggedItem.id);
            if (draggedIndex === -1) return;
            const newFields = [...currentFields];
            const [movedField] = newFields.splice(draggedIndex, 1);
            newFields.splice(targetIndex, 0, movedField);
            setForms(prev => ({ ...prev, [formType]: newFields }));
        }
        setDraggedItem(null);
        setDropIndex(null);
    };

    const handleSaveForm = () => {
        onUpdateFormStructures(forms);
        alert("ফর্মের কাঠামো সেভ করা হয়েছে।");
    };

    const renderPreviewInput = (field: FormField) => {
        const commonProps = {
            value: previewValues[field.id] || '',
            onChange: (e: React.ChangeEvent<any>) => handlePreviewChange(field.id, e.target.value),
            placeholder: field.placeholder,
            className: `w-full p-2 border rounded-md text-sm bg-white dark:bg-slate-700 border-slate-300 dark:border-slate-600 focus:ring-1 focus:ring-primary-500 focus:outline-none ${formErrors[field.id] ? 'border-red-500 ring-red-500' : ''}`
        };
    
        switch (field.type) {
            case 'heading':
                return null;
            case 'text':
            case 'email':
            case 'phone':
            case 'number':
                const inputType = field.type === 'phone' ? 'tel' : field.type;
                return <input type={inputType} {...commonProps} />;
            case 'textarea':
                return <textarea {...commonProps} rows={3} />;
            case 'select':
                return (
                    <select {...commonProps}>
                        <option value="">{field.placeholder || 'Select...'}</option>
                        {field.options?.map(opt => <option key={opt.id} value={opt.label}>{opt.label}</option>)}
                    </select>
                );
            case 'radio':
                return (
                    <div className="flex flex-col gap-1 text-slate-700 dark:text-slate-300">
                        {field.options?.map(opt => (
                            <label key={opt.id} className="flex items-center text-sm p-1">
                                <input type="radio" name={field.id} value={opt.label} className="focus:ring-primary-500" />
                                <span className="ml-2">{opt.label}</span>
                            </label>
                        ))}
                    </div>
                );
            case 'checkbox':
                 return (
                    <div className="flex flex-col gap-1 text-slate-700 dark:text-slate-300">
                        {field.options?.map(opt => (
                            <label key={opt.id} className="flex items-center text-sm p-1">
                                <input type="checkbox" value={opt.label} className="rounded focus:ring-primary-500" />
                                <span className="ml-2">{opt.label}</span>
                            </label>
                        ))}
                    </div>
                );
            default:
                return <input type="text" {...commonProps} />;
        }
    };

    return (
        <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 h-full flex flex-col">
            <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
                <div className="flex items-center gap-4">
                    <h3 className="text-xl font-bold text-slate-800 dark:text-white">রোগী নিবন্ধন ফর্ম বিল্ডার</h3>
                    <select value={formType} onChange={e => { setFormType(e.target.value as any); setSelectedFieldId(null); setFormErrors({}); setPreviewValues({}); }} className="input-class">
                        <option value="local">স্থানীয় রোগী</option>
                        <option value="abroad">বিদেশী রোগী</option>
                    </select>
                </div>
                <button onClick={handleSaveForm} className="px-4 py-2 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 transition-colors flex items-center gap-2">
                    <IconCheckCircle className="w-5 h-5"/>ফর্ম সংরক্ষণ করুন
                </button>
            </div>
            <div className="grid grid-cols-12 gap-1 flex-grow overflow-hidden">
                {/* Palette */}
                <div className="col-span-3 p-4 border-r border-slate-200 dark:border-slate-700 overflow-y-auto">
                    <h4 className="font-semibold mb-3">উপাদানসমূহ</h4>
                    <div className="grid grid-cols-2 gap-2">
                        {paletteItems.map(item => (
                            <div key={item.type} draggable onDragStart={() => handleDragStart({ type: 'new', fieldType: item.type })} className="p-3 border rounded-lg flex flex-col items-center justify-center cursor-grab bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 hover:border-primary-500 transition-all">
                                <item.icon className="w-6 h-6 mb-2 text-slate-600 dark:text-slate-400" />
                                <span className="text-xs text-center">{item.label}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Canvas */}
                <div className="col-span-5 p-4 overflow-y-auto" onDragOver={e => e.preventDefault()} onDrop={handleDrop}>
                    <div className="space-y-2" onDragLeave={() => setDropIndex(null)}>
                        {currentFields.map((field, index) => (
                            <React.Fragment key={field.id}>
                                {dropIndex === index && <div className="h-2 bg-primary-300 dark:bg-primary-700 rounded-full my-1 transition-all"></div>}
                                <div draggable onDragStart={() => handleDragStart({ type: 'move', id: field.id })} onDragOver={e => handleDragOver(e, index)} onClick={() => setSelectedFieldId(field.id)} className={`p-3 border-2 rounded-lg cursor-pointer flex items-start gap-3 transition-all ${selectedFieldId === field.id ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-transparent hover:border-slate-300 dark:hover:border-slate-600'}`}>
                                    <IconGripVertical className="w-5 h-5 text-slate-400 cursor-grab mt-1"/>
                                    <div className="flex-grow">
                                        <label className={`font-semibold ${field.type === 'heading' ? 'text-lg' : ''} text-slate-800 dark:text-slate-200`}>{field.label} {field.required && <span className="text-red-500">*</span>}</label>
                                        
                                        <div className="mt-2">
                                            {renderPreviewInput(field)}
                                        </div>
                                        {formErrors[field.id] && (
                                            <div className="mt-1 text-xs text-red-500 flex items-center">
                                                <IconAlertTriangle className="w-3 h-3 mr-1"/>
                                                {formErrors[field.id]}
                                            </div>
                                        )}
                                    </div>
                                    <button onClick={(e) => { e.stopPropagation(); removeField(field.id); }} className="p-1 text-slate-400 hover:text-red-500 hover:bg-red-100 dark:hover:bg-red-900/50 rounded-full"><IconTrash className="w-4 h-4"/></button>
                                </div>
                            </React.Fragment>
                        ))}
                        {dropIndex === currentFields.length && <div className="h-2 bg-primary-300 dark:bg-primary-700 rounded-full my-1 transition-all"></div>}
                    </div>
                </div>

                {/* Properties Editor */}
                <div className="col-span-4 p-4 border-l border-slate-200 dark:border-slate-700 overflow-y-auto">
                    {selectedField ? (
                        <div className="space-y-4">
                            <h4 className="font-semibold">ফিল্ড বৈশিষ্ট্য</h4>
                            <div>
                                <label className="label-class">লেবেল</label>
                                <input type="text" value={selectedField.label} onChange={e => updateField(selectedField.id, { label: e.target.value })} className="input-class mt-1"/>
                            </div>
                            { selectedField.type !== 'heading' &&
                                <>
                                    <div>
                                        <label className="label-class">প্লেসহোল্ডার</label>
                                        <input type="text" value={selectedField.placeholder || ''} onChange={e => updateField(selectedField.id, { placeholder: e.target.value })} className="input-class mt-1"/>
                                    </div>
                                    <label className="flex items-center"><input type="checkbox" checked={selectedField.required} onChange={e => updateField(selectedField.id, { required: e.target.checked })} className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"/> <span className="ml-2">আবশ্যক</span></label>
                                </>
                            }
                            { (selectedField.type === 'select' || selectedField.type === 'radio' || selectedField.type === 'checkbox') &&
                                <div>
                                    <label className="label-class">অপশনসমূহ</label>
                                    <div className="space-y-2 mt-2">
                                        {selectedField.options?.map((opt, index) => (
                                            <div key={opt.id} className="flex items-center gap-2">
                                                <input type="text" value={opt.label} onChange={e => {
                                                    const newOptions = [...(selectedField.options || [])];
                                                    newOptions[index] = {...newOptions[index], label: e.target.value};
                                                    updateField(selectedField.id, {options: newOptions});
                                                }} className="input-class flex-grow"/>
                                                <button onClick={() => updateField(selectedField.id, {options: selectedField.options?.filter(o => o.id !== opt.id)})} className="p-2 text-slate-400 hover:text-red-500"><IconTrash className="w-4 h-4"/></button>
                                            </div>
                                        ))}
                                    </div>
                                    <button onClick={() => updateField(selectedField.id, {options: [...(selectedField.options || []), {id: `opt-${Date.now()}`, label: `অপশন ${ (selectedField.options?.length || 0) + 1}`}]})} className="mt-2 text-sm flex items-center gap-1 text-primary-600"><IconPlus className="w-4 h-4"/> অপশন যোগ করুন</button>
                                </div>
                            }
                        </div>
                    ) : <div className="text-center text-slate-500 pt-10">বৈশিষ্ট্য সম্পাদনা করতে একটি ফিল্ড নির্বাচন করুন</div>}
                </div>
            </div>
        </div>
    );
};

export default CustomFormBuilder;