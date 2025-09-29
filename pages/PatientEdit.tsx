import React, { useState, useRef } from 'react';
import { View, Patient } from '../types';
import { IconCamera, IconCheckCircle, IconArrowLeft, IconSpinner, IconAlertTriangle } from '../components/Icons';
import { scanTextForSuspiciousUrls } from '../types';

interface PatientEditProps {
    patient: Patient;
    onUpdatePatient: (updatedPatient: Patient) => void;
    navigate: (view: View) => void;
}

const PatientEdit: React.FC<PatientEditProps> = ({ patient, onUpdatePatient, navigate }) => {
    const [formData, setFormData] = useState({
        ...patient,
        age: String(patient.age), // form inputs need strings
        email: patient.email || '',
    });

    const [errors, setErrors] = useState({
        mobile: '',
        email: '',
        'emergencyContact': '',
    });
    
    const [touched, setTouched] = useState<{ [key: string]: boolean }>({});

    const [hasPreviousRuqyah, setHasPreviousRuqyah] = useState(patient.hasPreviousRuqyah);
    const [profileImage, setProfileImage] = useState<string | null>(patient.profilePictureUrl);
    const [isDragging, setIsDragging] = useState(false);
    const [uploadSuccess, setUploadSuccess] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const validatePhoneNumber = (phone: string) => {
        const phoneRegex = /^01[3-9]\d{8}$/;
        return phoneRegex.test(phone);
    };

    const validateEmail = (email: string) => {
        if (!email) return ''; // Optional
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email) ? '' : 'অনুগ্রহ করে একটি বৈধ ইমেইল ঠিকানা লিখুন।';
    };

    const runValidation = (name: string, value: string) => {
        if (name === 'mobile') {
            if (!value) {
                setErrors(prev => ({ ...prev, mobile: 'মোবাইল নম্বর আবশ্যক।' }));
            } else if (!validatePhoneNumber(value)) {
                setErrors(prev => ({ ...prev, mobile: 'অনুগ্রহ করে একটি ১১-সংখ্যার বৈধ বাংলাদেশী মোবাইল নম্বর লিখুন (e.g., 01xxxxxxxxx)।' }));
            } else {
                setErrors(prev => ({ ...prev, mobile: '' }));
            }
        }

        if (name === 'emergencyContact') {
            if (value && !validatePhoneNumber(value)) {
                setErrors(prev => ({ ...prev, 'emergencyContact': 'অনুগ্রহ করে একটি ১১-সংখ্যার বৈধ বাংলাদেশী মোবাইল নম্বর লিখুন (e.g., 01xxxxxxxxx)।' }));
            } else {
                setErrors(prev => ({ ...prev, 'emergencyContact': '' }));
            }
        }
        
        if (name === 'email') {
            setErrors(prev => ({...prev, email: validateEmail(value)}));
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (touched[name]) {
            runValidation(name, value);
        }
    };

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setTouched(prev => ({ ...prev, [name]: true }));
        runValidation(name, value);
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        let formIsValid = true;
        const newErrors = { mobile: '', email: '', emergencyContact: '' };

        if (!formData.mobile) {
            newErrors.mobile = 'মোবাইল নম্বর আবশ্যক।';
            formIsValid = false;
        } else if (!validatePhoneNumber(formData.mobile)) {
            newErrors.mobile = 'অনুগ্রহ করে একটি ১১-সংখ্যার বৈধ বাংলাদেশী মোবাইল নম্বর লিখুন (e.g., 01xxxxxxxxx)।';
            formIsValid = false;
        }
        
        if (formData.emergencyContact && !validatePhoneNumber(formData.emergencyContact)) {
            newErrors.emergencyContact = 'অনুগ্রহ করে একটি ১১-সংখ্যার বৈধ বাংলাদেশী মোবাইল নম্বর লিখুন (e.g., 01xxxxxxxxx)।';
            formIsValid = false;
        }
        
        const emailError = validateEmail(formData.email || '');
        if (emailError) {
            newErrors.email = emailError;
            formIsValid = false;
        }
        
        setErrors(newErrors);

        if (formIsValid) {
            setIsSubmitting(true);
            const updatedPatient: Patient = {
                ...formData,
                age: Number(formData.age),
                hasPreviousRuqyah,
                profilePictureUrl: profileImage || patient.profilePictureUrl,
                email: formData.email.trim() || undefined,
            };
            // Simulate API call
            setTimeout(() => {
                onUpdatePatient(updatedPatient);
                setIsSubmitting(false);
            }, 1500);
        }
    };

    const handleImageClick = () => {
        fileInputRef.current?.click();
    };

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

    const suspiciousUrls = scanTextForSuspiciousUrls(formData.previousExperience || '');
    
    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
            <div className="sm:mx-auto sm:w-full sm:max-w-md">
                <button onClick={() => navigate(View.PATIENT_MANAGEMENT)} className="flex items-center text-sm font-medium text-primary-600 dark:text-primary-400 hover:underline mb-4">
                    <IconArrowLeft className="w-4 h-4 mr-2" />
                    রোগী ব্যবস্থাপনায় ফিরে যান
                </button>
                <h2 className="text-center text-3xl font-extrabold text-slate-900 dark:text-white">
                    রোগীর তথ্য সম্পাদনা
                </h2>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-2xl">
                <div className="bg-white dark:bg-slate-900 py-8 px-4 shadow-lg sm:rounded-xl sm:px-10 border border-slate-200 dark:border-slate-800">
                    <form className="space-y-6" onSubmit={handleSubmit}>
                         <div
                            className={`w-full p-6 border-2 border-dashed rounded-lg text-center cursor-pointer transition-colors duration-200 ease-in-out ${isDragging ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-slate-300 dark:border-slate-700 hover:border-primary-400'}`}
                            onDragEnter={handleDragEnter} onDragLeave={handleDragLeave} onDragOver={handleDragOver} onDrop={handleDrop} onClick={handleImageClick}
                        >
                            <div className="flex flex-col items-center justify-center space-y-3">
                                <div className="relative group">
                                     <img
                                        className="w-32 h-32 rounded-full object-cover border-4 border-slate-200 dark:border-slate-700"
                                        src={profileImage || "https://i.pravatar.cc/128"}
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
                                        <p className="text-sm font-semibold">ছবি আপলোড হয়েছে!</p>
                                    </div>
                                ) : (
                                    <div className="text-center">
                                        <p className="text-sm text-slate-600 dark:text-slate-400">নতুন ছবি আপলোড করতে ক্লিক করুন বা টেনে আনুন</p>
                                    </div>
                                )}
                            </div>
                        </div>
                        
                        <div>
                            <label htmlFor="country" className="label-class">দেশ</label>
                            <select id="country" name="country" value={formData.country} onChange={handleInputChange} className="input-class">
                                <option>Bangladesh</option>
                                <option>Abroad</option>
                            </select>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label htmlFor="name" className="label-class">রোগীর নাম</label>
                                <input type="text" name="name" id="name" required value={formData.name} onChange={handleInputChange} className="input-class" />
                            </div>
                            <div>
                                <label htmlFor="age" className="label-class">বয়স</label>
                                <input type="number" name="age" id="age" required value={formData.age} onChange={handleInputChange} className="input-class" />
                            </div>
                        </div>

                         <div>
                            <label htmlFor="gender" className="label-class">লিঙ্গ</label>
                            <select id="gender" name="gender" value={formData.gender} onChange={handleInputChange} className="input-class">
                                <option>Male</option>
                                <option>Female</option>
                                <option>Other</option>
                            </select>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label htmlFor="mobile" className="label-class">মোবাইল নম্বর</label>
                                <input type="tel" name="mobile" id="mobile" required value={formData.mobile} onChange={handleInputChange} onBlur={handleBlur} className="input-class" />
                                {errors.mobile && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.mobile}</p>}
                            </div>
                             <div>
                                <label htmlFor="emergencyContact" className="label-class">জরুরি যোগাযোগের নম্বর</label>
                                <input type="tel" name="emergencyContact" id="emergencyContact" value={formData.emergencyContact} onChange={handleInputChange} onBlur={handleBlur} className="input-class" />
                                {errors.emergencyContact && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.emergencyContact}</p>}
                            </div>
                        </div>

                         <div>
                            <label htmlFor="email" className="label-class">ইমেইল</label>
                            <input type="email" name="email" id="email" value={formData.email} onChange={handleInputChange} onBlur={handleBlur} className="input-class" />
                            {errors.email && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.email}</p>}
                        </div>

                        <div>
                            <label htmlFor="address" className="label-class">ঠিকানা</label>
                            <textarea id="address" name="address" rows={3} value={formData.address} onChange={handleInputChange} className="input-class"></textarea>
                        </div>
                        
                        <fieldset className="space-y-2">
                            <legend className="label-class">রোগী কি পূর্বে রুকইয়াহ করেছেন?</legend>
                            <div className="flex items-center space-x-4">
                               <div className="flex items-center">
                                    <input id="ruqyah-yes" name="ruqyah-history" type="radio" className="focus:ring-primary-500 h-4 w-4 text-primary-600 border-slate-300 dark:border-slate-500" onChange={() => setHasPreviousRuqyah(true)} checked={hasPreviousRuqyah} />
                                    <label htmlFor="ruqyah-yes" className="ml-2 block text-sm text-slate-900 dark:text-slate-200">হ্যাঁ</label>
                                </div>
                                <div className="flex items-center">
                                    <input id="ruqyah-no" name="ruqyah-history" type="radio" className="focus:ring-primary-500 h-4 w-4 text-primary-600 border-slate-300 dark:border-slate-500" onChange={() => setHasPreviousRuqyah(false)} checked={!hasPreviousRuqyah}/>
                                    <label htmlFor="ruqyah-no" className="ml-2 block text-sm text-slate-900 dark:text-slate-200">না</label>
                                </div>
                            </div>
                        </fieldset>

                        {hasPreviousRuqyah && (
                             <div>
                                <label htmlFor="previousExperience" className="label-class">পূর্ব অভিজ্ঞতা সম্পর্কে লিখুন</label>
                                <textarea id="previousExperience" name="previousExperience" rows={4} value={formData.previousExperience} onChange={handleInputChange} className="input-class"></textarea>
                                {suspiciousUrls.length > 0 && (
                                    <div className="mt-2 p-3 bg-amber-50 dark:bg-amber-900/50 border-l-4 border-amber-400 text-amber-800 dark:text-amber-300">
                                        <div className="flex">
                                            <div className="flex-shrink-0">
                                                <IconAlertTriangle className="h-5 w-5" />
                                            </div>
                                            <div className="ml-3">
                                                <p className="text-sm font-semibold">সতর্কতা: সন্দেহজনক লিঙ্ক সনাক্ত হয়েছে!</p>
                                                <ul className="text-xs list-disc list-inside mt-1">
                                                    {suspiciousUrls.map((url, index) => <li key={index} className="truncate font-mono">{url}</li>)}
                                                </ul>
                                                <p className="text-xs mt-1">অপরিচিত লিঙ্কগুলিতে ক্লিক করা থেকে বিরত থাকুন।</p>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        <div className="flex space-x-4">
                            <button type="button" onClick={() => navigate(View.PATIENT_MANAGEMENT)} className="w-full flex justify-center py-3 px-4 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-700 hover:bg-slate-50 dark:hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500">
                                বাতিল করুন
                            </button>
                            <button type="submit" className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:bg-slate-400 dark:disabled:bg-slate-600" disabled={isSubmitting}>
                                {isSubmitting ? (
                                    <>
                                        <IconSpinner className="w-5 h-5 mr-3" />
                                        সংরক্ষণ করা হচ্ছে...
                                    </>
                                ) : (
                                    <>
                                        <IconCheckCircle className="w-5 h-5 mr-2" />
                                        পরিবর্তন সংরক্ষণ করুন
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default PatientEdit;