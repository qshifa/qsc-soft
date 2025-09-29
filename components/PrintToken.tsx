

import React, { useState } from 'react';
import { Appointment, Patient, TokenSettings, TokenComponent } from '../types';
import { IconPrinter, IconXCircle, IconDownload, IconSpinner, IconShare2, IconBluetooth } from './Icons';
import { ToastType } from './Toast';
import { useAppContext } from '../context/useAppContext';
import { TranslationKeys } from '../lib/translations';

// Declarations for global libraries from CDN
declare const html2canvas: any;
declare const jspdf: any;

interface PrintTokenProps {
    appointment: Appointment;
    patient: Patient;
    settings: TokenSettings;
    onClose: () => void;
    showToast: (message: string, type: ToastType) => void;
    t: TranslationKeys; // Add t to props
}

const QRCode: React.FC<{ data: string }> = ({ data }) => {
    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?data=${encodeURIComponent(
        data
    )}&size=150x150&margin=0&bgcolor=ffffff`;
    
    return (
         <div className="bg-white p-1 rounded-sm shadow-inner border w-full h-full">
            <img src={qrCodeUrl} alt="Appointment QR Code" className="w-full h-full object-contain" />
        </div>
    );
};

const TokenComponentRenderer: React.FC<{
    component: TokenComponent;
    appointment: Appointment;
    patient: Patient;
    settings: TokenSettings;
    t: TranslationKeys; // Add t to props
}> = ({ component, appointment, patient, settings, t }) => {
    if (!component.enabled) return null;

    const headerStyle: React.CSSProperties = { color: settings.headerColor };
    const serialStyle: React.CSSProperties = {
        color: settings.serialColor,
        fontSize: `${settings.serialFontSize}px`,
        fontWeight: settings.serialFontWeight as React.CSSProperties['fontWeight'],
    };
    
    const textStyle: React.CSSProperties = {
        fontSize: component.fontSize ? `${component.fontSize}px` : undefined,
        fontWeight: (component.fontWeight as React.CSSProperties['fontWeight']) || undefined,
    };
    
    const isReturningForTreatment = appointment.treatmentStatus === 'Incomplete' && !appointment.serialNumber;

    switch (component.type) {
        case 'logo':
            return settings.logoUrl ? <img src={settings.logoUrl} alt="Logo" style={{ width: `${settings.logoWidth}px`, height: 'auto' }} className={`mb-2 object-contain ${settings.textAlign === 'center' ? 'mx-auto' : ''}`} /> : null;
        case 'header':
            return <h2 className="text-lg font-bold" style={{...headerStyle, ...textStyle}}>{component.text}</h2>;
        case 'serialNumber':
            return (
                <div className="my-2">
                    <p className="text-center text-sm">{isReturningForTreatment ? 'অসম্পূর্ণ চিকিৎসার জন্য' : 'রোগীর সিরিয়াল টোকেন'}</p>
                    {isReturningForTreatment ? (
                        <p className="text-4xl font-bold text-center my-2 leading-none" style={{ color: settings.serialColor }}>চিকিৎসার জন্য</p>
                    ) : (
                        <p className="text-center my-2 leading-none" style={serialStyle}>
                            {appointment.serialNumber?.toLocaleString('bn-BD')}
                        </p>
                    )}
                </div>
            );
        case 'patientName':
            return <p style={textStyle}><strong>রোগী:</strong> <span className="font-extrabold">{patient.name}</span></p>;
        case 'patientId':
            return <p style={textStyle}><strong>ID:</strong> {patient.id}</p>;
        case 'dateTime':
            return (
                <div style={textStyle}>
                    <p><strong>তারিখ:</strong> {new Date(appointment.date).toLocaleDateString('bn-BD', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                    <p><strong>সময়:</strong> {appointment.time}</p>
                </div>
            );
        case 'qrCodeAndFee':
            return appointment.qrCodeData ? (
                <div className="mt-4">
                    <div className="flex justify-between items-center">
                        <div className="text-sm space-y-1">
                            <p>অ্যাপয়েন্টমেন্ট ফি:</p>
                            <p className="text-2xl font-bold">৳{appointment.consultationFee?.toLocaleString('bn-BD') || 500}</p>
                        </div>
                        <div className="text-center">
                            <div className="inline-block w-20 h-20">
                                <QRCode data={appointment.qrCodeData} />
                            </div>
                        </div>
                    </div>
                    <p className="text-xs mt-2 text-center">পেমেন্ট করতে বা বিস্তারিত জানতে স্ক্যান করুন</p>
                </div>
            ) : null;
        case 'customText':
            return <p className="my-2" style={textStyle}>{component.text}</p>;
        case 'divider':
            return <div className="my-2 w-full border-t" style={{ borderTopStyle: component.style || 'dashed', borderTopColor: 'black' }} />;
        case 'softwareCredit':
            return <p className="text-center text-xs mt-2 opacity-75" style={textStyle}>{component.text}</p>;
        case 'footer':
            return <p className="text-center text-xs mt-4" style={textStyle}>{component.text}</p>;
        default:
            return null;
    }
};


const PrintToken: React.FC<PrintTokenProps> = ({ appointment, patient, settings, onClose, showToast }) => {
    const [isDownloading, setIsDownloading] = useState(false);
    const [isPrintingBluetooth, setIsPrintingBluetooth] = useState(false);

    const handlePrint = () => {
        window.print();
    };

    const generateEscPosCommands = (tokenHtml: string): Uint8Array => {
        // This is a highly simplified example. A real implementation would parse the HTML
        // and convert it into appropriate ESC/POS commands for text, images, QR codes, etc.
        // For Rongta RP328-BU, you'd need to consult its ESC/POS command manual.

        let commands: number[] = [];

        // Initialize printer (ESC @)
        commands.push(0x1B, 0x40);

        // Center alignment (ESC a 1)
        commands.push(0x1B, 0x61, 0x01);

        // Example: Print a header
        commands.push(...new TextEncoder().encode("--- Appointment Token ---\n\n"));

        // Example: Print Serial Number
        const serialNumber = appointment.serialNumber?.toLocaleString('bn-BD') || 'N/A';
        commands.push(...new TextEncoder().encode(`Serial: ${serialNumber}\n`));

        // Example: Print Patient Name
        commands.push(...new TextEncoder().encode(`Patient: ${patient.name}\n`));

        // Example: Print Date and Time
        const date = new Date(appointment.date).toLocaleDateString('bn-BD', { day: 'numeric', month: 'long', year: 'numeric' });
        commands.push(...new TextEncoder().encode(`Date: ${date}\n`));
        commands.push(...new TextEncoder().encode(`Time: ${appointment.time}\n\n`));

        // Cut paper (GS V 0) - full cut
        commands.push(0x1D, 0x56, 0x00);

        return new Uint8Array(commands);
    };

    const handleBluetoothPrint = async () => {
        if (!navigator.bluetooth) {
            showToast('আপনার ব্রাউজার ওয়েব ব্লুটুথ সমর্থন করে না।', 'error');
            return;
        }

        setIsPrintingBluetooth(true);
        try {
            // Request Bluetooth device
            const device = await navigator.bluetooth.requestDevice({
                filters: [{ services: ['000018f0-0000-1000-8000-00805f9b34fb'] }], // Example: Printer Service UUID (often custom or standard)
                optionalServices: ['000018f0-0000-1000-8000-00805f9b34fb'] // Add any other services needed
            });

            if (!device || !device.gatt) {
                showToast('ব্লুটুথ ডিভাইস পাওয়া যায়নি বা সংযোগ করা যায়নি।', 'error');
                setIsPrintingBluetooth(false);
                return;
            }

            const server = await device.gatt.connect();
            const service = await server.getPrimaryService('000018f0-0000-1000-8000-00805f9b34fb'); // Printer Service
            const characteristic = await service.getCharacteristic('00002af1-0000-1000-8000-00805f9b34fb'); // Printer Data Characteristic (example)

            // Generate ESC/POS commands from the token content
            const tokenElement = document.getElementById('printable-token');
            if (!tokenElement) {
                showToast('প্রিন্ট করার জন্য টোকেন উপাদান পাওয়া যায়নি।', 'error');
                setIsPrintingBluetooth(false);
                return;
            }
            const escPosCommands = generateEscPosCommands(tokenElement.innerHTML);

            // Send commands to the printer
            await characteristic.writeValue(escPosCommands);

            showToast('ব্লুটুথ প্রিন্ট কমান্ড পাঠানো হয়েছে।', 'success');
        } catch (error) {
            console.error('ব্লুটুথ প্রিন্ট ত্রুটি:', error);
            showToast(`ব্লুটুথ প্রিন্ট করতে সমস্যা হয়েছে: ${error instanceof Error ? error.message : String(error)}. নিশ্চিত করুন যে প্রিন্টার চালু আছে এবং পেয়ার করা আছে। Rongta RP328-BU এর মতো ক্লাসিক ব্লুটুথ প্রিন্টারগুলি সরাসরি ওয়েব ব্লুটুথ API দ্বারা সমর্থিত নাও হতে পারে।`, 'error');
        } finally {
            setIsPrintingBluetooth(false);
        }
    };

    const handleDownloadPdf = async () => {
        const tokenElement = document.getElementById('printable-token');
        if (!tokenElement || typeof jspdf === 'undefined' || typeof html2canvas === 'undefined') {
            showToast('PDF তৈরির জন্য প্রয়োজনীয় লাইব্রেরি লোড হয়নি।', 'error');
            return;
        }

        setIsDownloading(true);

        try {
            const canvas = await html2canvas(tokenElement, {
                scale: 3, // Increase scale for better quality
                useCORS: true, // For external images like the QR code
                backgroundColor: '#ffffff'
            });

            const imgData = canvas.toDataURL('image/png');
            
            const pdfWidth = settings.paperWidth;
            const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
            
            const { jsPDF } = jspdf;
            const pdf = new jsPDF({ // Note: jspdf v2 uses .default
                orientation: 'portrait',
                unit: 'mm',
                format: [pdfWidth, pdfHeight]
            });
            
            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
            pdf.save(`Shifa-Token-${appointment.serialNumber || appointment.id}.pdf`);
        } catch (error) {
            console.error("Error generating PDF:", error);
            showToast("দুঃখিত, PDF তৈরি করতে একটি সমস্যা হয়েছে।", 'error');
        } finally {
            setIsDownloading(false);
        }
    };

    const handleShare = async () => {
        const isReturning = appointment.treatmentStatus === 'Incomplete' && !appointment.serialNumber;
        const shareText = isReturning 
            ? `রোগী: ${patient.name}\nস্ট্যাটাস: অসম্পূর্ণ চিকিৎসার জন্য এসেছেন\nতারিখ: ${new Date(appointment.date).toLocaleDateString('bn-BD')}`
            : `রোগী: ${patient.name}\nসিরিয়াল: ${appointment.serialNumber?.toLocaleString('bn-BD') || 'N/A'}\nতারিখ: ${new Date(appointment.date).toLocaleDateString('bn-BD')}\nসময়: ${appointment.time}`;

        const shareData = {
            title: 'শিফা সেন্টারের অ্যাপয়েন্টমেন্ট টোকেন',
            text: shareText,
        };

        try {
            if (navigator.share) {
                await navigator.share(shareData);
            } else {
                await navigator.clipboard.writeText(shareData.text);
                showToast("টোকেনের বিবরণ ক্লিপবোর্ডে কপি করা হয়েছে।", "success");
            }
        } catch (err) {
            console.error('Error sharing:', err);
            showToast("শেয়ার করার সময় একটি সমস্যা হয়েছে।", "error");
        }
    };
    
    const tokenContainerStyle: React.CSSProperties = {
        fontFamily: settings.fontFamily === 'monospace' ? 'monospace' : '"Hind Siliguri", sans-serif',
        fontSize: `${settings.baseFontSize}px`,
        border: `${settings.borderWidth}px ${settings.borderStyle} ${settings.borderColor}`,
        borderRadius: `${settings.borderRadius}px`,
        textAlign: settings.textAlign,
    };

    const printStyles = `
        @page {
            size: ${settings.paperWidth}mm auto;
            margin: ${settings.marginTop}mm ${settings.marginRight}mm ${settings.marginBottom}mm ${settings.marginLeft}mm;
        }
        @media print {
            body * {
                visibility: hidden;
            }
            #printable-token, #printable-token * {
                visibility: visible;
            }
            #printable-token {
                position: absolute;
                left: 0;
                top: 0;
                width: ${settings.paperWidth}mm; /* Explicitly set width for print */
                margin: ${settings.marginTop}mm ${settings.marginRight}mm ${settings.marginBottom}mm ${settings.marginLeft}mm; /* Apply custom margins */
                padding: 0; /* Keep padding at 0 for print */
                transform: scale(${settings.printScale});
                transform-origin: top left;
            }
        }
    `;

    return (
        <>
            <style>{printStyles}</style>
            <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-50 p-4" aria-modal="true" role="dialog">
                <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-lg transform transition-all">
                    <div className="flex justify-between items-center p-4 border-b dark:border-slate-700">
                        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">টোকেন প্রিভিউ ও প্রিন্ট</h3>
                        <button onClick={onClose} className="p-1 rounded-full text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 focus:outline-none" aria-label="Close modal">
                           <IconXCircle className="w-6 h-6" />
                        </button>
                    </div>
                    
                    {/* Token Preview */}
                    <div className="p-6 bg-slate-100 dark:bg-slate-900/50 overflow-y-auto max-h-[60vh]">
                        <div id="printable-token" className="bg-white text-black p-4 w-[300px] mx-auto shadow-lg" style={tokenContainerStyle}>
                             <div className="space-y-2">
                                {settings.layout.map(component => (
                                    <TokenComponentRenderer
                                        key={component.id}
                                        component={component}
                                        appointment={appointment}
                                        patient={patient}
                                        settings={settings}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="p-4 flex flex-col sm:flex-row flex-wrap sm:justify-center items-center gap-3 bg-slate-50 dark:bg-slate-800/50 rounded-b-lg">
                        <button onClick={onClose} className="w-full sm:w-auto px-6 py-2.5 bg-slate-200 text-slate-800 font-semibold rounded-lg hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600 transition-colors text-sm">
                            বন্ধ করুন
                        </button>
                        <button onClick={handleDownloadPdf} disabled={isDownloading} className="w-full sm:w-auto flex items-center justify-center px-6 py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 transition-colors disabled:opacity-70 disabled:cursor-not-allowed text-sm">
                            {isDownloading ? <IconSpinner className="w-5 h-5 mr-2" /> : <IconDownload className="w-5 h-5 mr-2" />}
                            <span>PDF ডাউনলোড</span>
                        </button>
                        <button onClick={handleShare} className="w-full sm:w-auto flex items-center justify-center px-6 py-2.5 bg-violet-500 text-white font-semibold rounded-lg hover:bg-violet-600 dark:bg-violet-600 dark:hover:bg-violet-700 transition-colors text-sm">
                            <IconShare2 className="w-5 h-5 mr-2" />
                            <span>শেয়ার</span>
                        </button>
                        <button onClick={handleBluetoothPrint} disabled={isPrintingBluetooth} className="w-full sm:w-auto flex items-center justify-center px-6 py-2.5 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 transition-colors disabled:opacity-70 disabled:cursor-not-allowed text-sm">
                            {isPrintingBluetooth ? <IconSpinner className="w-5 h-5 mr-2" /> : <IconBluetooth className="w-5 h-5 mr-2" />}
                            <span>ব্লুটুথ প্রিন্ট</span>
                        </button>
                        <button onClick={handlePrint} className="w-full sm:w-auto flex items-center justify-center px-6 py-2.5 bg-primary-700 text-white font-semibold rounded-lg hover:bg-primary-800 dark:bg-primary-600 dark:hover:bg-primary-700 transition-colors text-sm">
                            <IconPrinter className="w-5 h-5 mr-2" />
                            <span>প্রিন্ট করুন</span>
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
};

export default PrintToken;
