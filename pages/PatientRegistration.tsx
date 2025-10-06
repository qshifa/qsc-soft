import React, { useState, useRef, useEffect } from 'react';
import { View, FormField, FormFieldType } from '../types.ts';
import { IconCamera, IconCheckCircle, IconSpinner, IconUserPlus, IconAlertTriangle } from '../components/Icons';
import { ToastType } from '../components/Toast';
import { scanTextForSuspiciousUrls } from '../types';
import { useAppContext } from '../context/useAppContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';
import { TranslationKeys } from '../lib/translations';
import { UserRole, Patient } from '../types.ts';

interface PatientRegistrationProps {
    navigate: (view: View) => void;
}

const PatientRegistration: React.FC<PatientRegistrationProps> = ({ navigate }) => {
    const { state, t, showToast } = useAppContext();
    const { user, login, token } = useAuth();
    const typedT: TranslationKeys = t;
    const { formStructures } = state;
    const [country, setCountry] = useState<'local' | 'abroad'>('local');
    const [formData, setFormData] = useState<Record<string, any>>({});
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [touched, setTouched] = useState<Record<string, boolean>>({});
    const [profileImage, setProfileImage] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [uploadSuccess, setUploadSuccess] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isEditMode, setIsEditMode] = useState(false);
    const [patientId, setPatientId] = useState<string | null>(null);

    const currentFormFields = country === 'local' ? formStructures.local : formStructures.abroad;

    useEffect(() => {
        const fetchPatientProfile = async () => {
            if (user && user.role === UserRole.PATIENT) {
                try {
                    const response = await api.get('/patients/me');
                    const existingPatient: Patient = response;
                    setIsEditMode(true);
                    setPatientId(existingPatient.id);

                    setFormData({
                        'f-name': existingPatient.name,
                        'f-age': existingPatient.age,
                        'f-gender': existingPatient.gender,
                        'f-mobile': existingPatient.mobile,
                        'f-email': existingPatient.email,
                        'f-address': existingPatient.address,
                        'f-emergency': existingPatient.emergencyContact,
                        'f-ruqyah': existingPatient.hasPreviousRuqyah ? typedT.yes : typedT.no,
                        'f-experience': existingPatient.previousExperience,
                        'f-passport-a': existingPatient.passportNumber,
                        'f-dob': existingPatient.dateOfBirth ? new Date(existingPatient.dateOfBirth).toISOString().split('T')[0] : '',
                        'f-nid': existingPatient.nid,
                        'f-registration-date': existingPatient.registrationDate ? new Date(existingPatient.registrationDate).toISOString().split('T')[0] : '',
                        'f-status': existingPatient.status,
                        'f-blood-group': existingPatient.bloodGroup,
                    });
                    setCountry(existingPatient.country === 'Bangladesh' ? 'local' : 'abroad');
                    setProfileImage(existingPatient.profilePictureUrl || null);
                } catch (err: any) {
                    if (err.response && err.response.status === 404) {
                        setIsEditMode(false);
                        setPatientId(null);
                    } else {
                        console.error('Error fetching patient profile:', err);
                        showToast(err.response?.data?.message || typedT.profileLoadFailed, 'error');
                    }
                }
            }
        };
        fetchPatientProfile();
    }, [user, showToast, typedT.yes, typedT.no, typedT.profileLoadFailed]);

    const validateField = (name: string, value: any): string => {
        const field = currentFormFields.find(f => f.id === name);
        if (!field || !field.required) return '';

        if (typeof value === 'string' && !value.trim()) return `${field.label} ${typedT.isRequired}`;
        if (typeof value === 'number' && value <= 0) return `${typedT.enterValid} ${field.label}.`;
        if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return typedT.validEmail;
        if (field.type === 'phone' && !/^01[3-9]\d{8}$/.test(value)) return typedT.validBdMobile;
        if (field.id === 'f-nid' && !/^\d{10}$|^\d{13}$|^\d{17}$/.test(value)) return typedT.validNid; // Assuming NID can be 10, 13, or 17 digits
        if (field.id === 'f-blood-group' && !['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].includes(value)) return typedT.validBloodGroup;

        return '';
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (touched[name]) {
            setErrors(prev => ({ ...prev, [name]: validateField(name, value) }));
        }
    };

    const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setTouched(prev => ({ ...prev, [name]: true }));
        setErrors(prev => ({ ...prev, [name]: validateField(name, value) }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const newErrors: Record<string, string> = {};
        let formIsValid = true;

        currentFormFields.forEach(field => {
            const error = validateField(field.id, formData[field.id]);
            if (error) {
                formIsValid = false;
                newErrors[field.id] = error;
            }
        });

        setErrors(newErrors);
        setTouched(currentFormFields.reduce((acc, field) => ({ ...acc, [field.id]: true }), {}));

        if (formIsValid) {
            setIsSubmitting(true);
            try {
                const backendPayload: Patient = {
                    id: patientId || '',
                    name: formData['f-name'],
                    age: parseInt(formData['f-age']),
                    gender: formData['f-gender'],
                    mobile: formData['f-mobile'],
                    email: formData['f-email'] || null,
                    address: formData['f-address'],
                    emergencyContact: formData['f-emergency'] || null,
                    country: country === 'local' ? 'Bangladesh' : 'Abroad',
                    hasPreviousRuqyah: formData['f-ruqyah'] === typedT.yes,
                    previousExperience: formData['f-experience'] || null,
                    profilePictureUrl: profileImage || '',
                    userId: user?.id || null,
                    passportNumber: formData['f-passport-a'] || '',
                    dateOfBirth: formData['f-dob'] ? new Date(formData['f-dob']) : new Date(),
                    nid: formData['f-nid'] || '',
                    registrationDate: formData['f-registration-date'] ? new Date(formData['f-registration-date']) : new Date(),
                    status: formData['f-status'] || 'Active',
                    bloodGroup: formData['f-blood-group'] || '',
                };

                if (country === 'abroad') {
                    backendPayload.passportNumber = formData['f-passport-a'];
                    backendPayload.email = formData['f-email-a'];
                    backendPayload.hasPreviousRuqyah = formData['f-ruqyah-a'] === typedT.yes;
                    backendPayload.previousExperience = formData['f-experience-a'] || null;
                }

                if (user && user.role === UserRole.PATIENT && !isEditMode) {
                    backendPayload.userId = user.id;
                }
                
                let response;
                if (isEditMode && patientId) {
                    response = await api.updatePatient({ ...backendPayload, id: patientId });
                    showToast(typedT.profileUpdateSuccess, 'success');
                } else {
                    response = await api.createPatient(backendPayload);
                    showToast(typedT.profile_creation_success, 'success');
                }
                
                if (user && user.role === UserRole.PATIENT) {
                    login(token!, { ...user, patientId: response.id });
                    navigate(View.PATIENT_DASHBOARD);
                } else {
                    navigate(View.ADMIN_PATIENTS);
                }
            } catch (error: any) {
                console.error("Patient profile save failed:", error);
                const errorMessage = error.response?.data?.message || (isEditMode ? typedT.profileUpdateFailed : typedT.profileCreationFailed);
                showToast(errorMessage, 'error');
            } finally {
                setIsSubmitting(false);
            }
        } else {
            showToast(typedT.formErrors, 'error');
        }
    };

    const handleImageClick = () => fileInputRef.current?.click();
    const processFile = (file: File) => {
        if (file && file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setProfileImage(reader.result as string);
                setUploadSuccess(true);
                setTimeout(() => setUploadSuccess(false), 3000);
            };
            reader.readAsDataURL(file);
        }
    };
    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) processFile(file);
    };
    const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => { e.preventDefault(); e.stopPropagation(); setIsDragging(true); };
    const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => { e.preventDefault(); e.stopPropagation(); setIsDragging(false); };
    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => { e.preventDefault(); e.stopPropagation(); };
    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (file) processFile(file);
    };

    const renderField = (field: FormField) => {
        switch (field.type) {
            case 'heading':
                return <h3 key={field.id} className="text-lg font-semibold text-slate-800 dark:text-white pt-4">{field.label}</h3>;
            case 'textarea':
                return (
                    <div key={field.id}>
                        <label htmlFor={field.id} className="label-class">{field.label}</label>
                        <textarea id={field.id} name={field.id} rows={3} onBlur={handleBlur} value={formData[field.id] || ''} onChange={handleInputChange} className="input-class"></textarea>
                        {errors[field.id] && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors[field.id]}</p>}
                    </div>
                );
            case 'select':
                return (
                    <div key={field.id}>
                        <label htmlFor={field.id} className="label-class">{field.label}</label>
                        <select id={field.id} name={field.id} value={formData[field.id] || ''} onChange={handleInputChange} className="input-class">
                            <option value="">{typedT.select}</option>
                            {field.options?.map(opt => <option key={opt.id} value={opt.label}>{opt.label}</option>)}
                        </select>
                        {errors[field.id] && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors[field.id]}</p>}
                    </div>
                );
            case 'radio':
                return (
                    <fieldset key={field.id} className="space-y-2">
                        <legend className="label-class">{field.label}</legend>
                        <div className="flex items-center space-x-4">
                            {field.options?.map(opt => (
                                <div key={opt.id} className="flex items-center">
                                    <input id={opt.id} name={field.id} type="radio" className="focus:ring-primary-500 h-4 w-4 text-primary-600 border-slate-300" value={opt.label} onChange={handleInputChange} checked={formData[field.id] === opt.label} />
                                    <label htmlFor={opt.id} className="ml-2 block text-sm text-slate-900 dark:text-slate-200">{opt.label}</label>
                                </div>
                            ))}
                        </div>
                        {errors[field.id] && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors[field.id]}</p>}
                    </fieldset>
                );
            default:
                return (
                    <div key={field.id}>
                        <label htmlFor={field.id} className="label-class">{field.label}</label>
                        <input type={field.type} name={field.id} id={field.id} onBlur={handleBlur} value={formData[field.id] || ''} onChange={handleInputChange} className="input-class" />
                        {errors[field.id] && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors[field.id]}</p>}
                    </div>
                );
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
            <div className="sm:mx-auto sm:w-full sm:max-w-md">
                <h2 className="text-center text-3xl font-extrabold text-slate-900 dark:text-white">
                    {isEditMode ? typedT.complete_patient_profile : typedT.newPatientRegistration}
                </h2>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-3xl">
                <div className="bg-white dark:bg-slate-900 py-8 px-4 shadow-lg sm:rounded-xl sm:px-10 border border-slate-200 dark:border-slate-800">
                    <form className="space-y-6" onSubmit={handleSubmit}>
                        {/* Image Upload */}
                        <div
                            className={`w-full p-6 border-2 border-dashed rounded-lg text-center cursor-pointer transition-colors duration-200 ease-in-out ${isDragging ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-slate-300 dark:border-slate-700 hover:border-primary-400'}`}
                            onDragEnter={handleDragEnter} onDragLeave={handleDragLeave} onDragOver={handleDragOver} onDrop={handleDrop} onClick={handleImageClick}
                        >
                           <div className="flex flex-col items-center justify-center space-y-3">
                                <div className="relative group">
                                     <img
                                        className="w-32 h-32 rounded-full object-cover border-4 border-slate-200 dark:border-slate-700"
                                        src={profileImage || "https://i.pravatar.cc/128?u=new"}
                                        alt="Profile"
                                    />
                                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 flex items-center justify-center rounded-full transition-opacity duration-200">
                                        <IconCamera className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                                    </div>
                                    <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
                                </div>
                                {uploadSuccess ? (
                                    <div className="flex items-center text-green-600 dark:text-green-400">
                                        <IconCheckCircle className="w-5 h-5 mr-2"/>
                                        <p className="text-sm font-semibold">{typedT.imageUploaded || 'Image uploaded!'}</p>
                                    </div>
                                ) : (
                                    <div className="text-center">
                                        <p className="text-sm text-slate-600 dark:text-slate-400">{typedT.clickOrDragUpload || 'Click or drag & drop to upload a new image'}</p>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">{typedT.imageFormatSize || 'PNG, JPG, GIF up to 10MB'}</p>
                                    </div>
                                )}
                            </div>
                        </div>
                        
                        {/* Form Fields */}
                        <div className="space-y-4">
                            <div>
                                <label htmlFor="country" className="label-class">{t.country}</label>
                                <select id="country" name="country" value={country} onChange={(e) => setCountry(e.target.value as 'local' | 'abroad')} className="input-class">
                                    <option value="local">{t.bangladesh}</option>
                                    <option value="abroad">{t.abroad}</option>
                                </select>
                            </div>

                            {/* Admin-only fields can be conditionally rendered here */}
                            {user && (user.role === UserRole.ADMIN || user.role === UserRole.RECEPTIONIST) && (
                                <div className="col-span-full p-4 bg-blue-50 dark:bg-blue-900/50 rounded-lg border border-blue-200 dark:border-blue-700/20">
                                    <p className="text-sm text-blue-800 dark:text-blue-200">
                                        {typedT.adminOnlyFieldsInfo || 'Admin/Receptionist: Additional fields for patient management can be added here.'}
                                    </p>
                                </div>
                            )}

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {currentFormFields.map(field => renderField(field))}
                                {/* Manually added fields for NID, DOB, Registration Date, Status, Blood Group */}
                                {/* These should ideally come from formStructures, but added here for immediate frontend update */}
                                {country === 'local' && (
                                    <>
                                        {renderField({ id: 'f-nid', type: 'text', label: typedT.nid, required: true })}
                                        {renderField({ id: 'f-dob', type: 'date', label: typedT.dateOfBirth, required: true })}
                                        {renderField({ id: 'f-registration-date', type: 'date', label: typedT.registrationDate, required: true })}
                                        {renderField({ id: 'f-status', type: 'select', label: typedT.status, required: true, options: [{ id: 'active', label: 'Active' }, { id: 'inactive', label: 'Inactive' }] })}
                                        {renderField({ id: 'f-blood-group', type: 'select', label: typedT.bloodGroup, required: true, options: [{ id: 'aplus', label: 'A+' }, { id: 'aminus', label: 'A-' }, { id: 'bplus', label: 'B+' }, { id: 'bminus', label: 'B-' }, { id: 'abplus', label: 'AB+' }, { id: 'abminus', label: 'AB-' }, { id: 'oplus', label: 'O+' }, { id: 'ominus', label: 'O-' }] })}
                                    </>
                                )}
                                {country === 'abroad' && (
                                    <>
                                        {renderField({ id: 'f-dob', type: 'date', label: typedT.dateOfBirth, required: true })}
                                        {renderField({ id: 'f-registration-date', type: 'date', label: typedT.registrationDate, required: true })}
                                        {renderField({ id: 'f-status', type: 'select', label: typedT.status, required: true, options: [{ id: 'active', label: 'Active' }, { id: 'inactive', label: 'Inactive' }] })}
                                        {renderField({ id: 'f-blood-group', type: 'select', label: typedT.bloodGroup, required: true, options: [{ id: 'aplus', label: 'A+' }, { id: 'aminus', label: 'A-' }, { id: 'bplus', label: 'B+' }, { id: 'bminus', label: 'B-' }, { id: 'abplus', label: 'AB+' }, { id: 'abminus', label: 'AB-' }, { id: 'oplus', label: 'O+' }, { id: 'ominus', label: 'O-' }] })}
                                    </>
                                )}
                            </div>

                           <button type="submit" disabled={isSubmitting} className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-lg font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:bg-slate-400 dark:disabled:bg-slate-600 disabled:cursor-not-allowed">
                                {isSubmitting ? (
                                    <><IconSpinner className="w-6 h-6 mr-3" /> {typedT.saving || 'Saving...'}</>
                                ) : (
                                    <><IconUserPlus className="w-6 h-6 mr-2" /> {isEditMode ? typedT.saveProfile : typedT.completeRegistration}</>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default PatientRegistration;
