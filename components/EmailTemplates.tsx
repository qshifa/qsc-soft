import React from 'react';
import { Appointment, Patient } from '../types';

// QR Code component for email (uses external API for image generation)
const QRCodeEmail = ({ data, size = 120 }: { data: string; size?: number }) => {
    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?data=${encodeURIComponent(
        data
    )}&size=${size}x${size}&margin=10&bgcolor=ffffff`;
    return <img src={qrCodeUrl} alt="Appointment QR Code" width={size} height={size} style={{ margin: '0 auto' }} />;
};

interface EmailProps {
  patient: Patient;
  appointment?: Appointment;
}

// Main component for the Appointment Confirmation Email
export const AppointmentConfirmationEmail: React.FC<EmailProps> = ({ patient, appointment }) => {
  if (!appointment) return null;

  const emailContainer: React.CSSProperties = {
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    backgroundColor: '#f8fafc',
    margin: '0',
    padding: '20px',
    color: '#334155'
  };
  const contentWrapper: React.CSSProperties = {
    backgroundColor: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '12px',
    maxWidth: '600px',
    margin: '0 auto',
    padding: '32px',
    overflow: 'hidden'
  };
  const header: React.CSSProperties = {
    textAlign: 'center',
    borderBottom: '1px solid #e2e8f0',
    paddingBottom: '24px',
    marginBottom: '24px'
  };
  const footer: React.CSSProperties = {
    textAlign: 'center',
    marginTop: '32px',
    paddingTop: '24px',
    borderTop: '1px solid #e2e8f0',
    fontSize: '12px',
    color: '#64748b'
  };

  return (
    <div style={emailContainer}>
      <div style={contentWrapper}>
        <div style={header}>
            <img src="https://i.imgur.com/22ZUe74.png" alt="Shifa Center Logo" width="60" style={{ marginBottom: '16px' }} />
            <h1 style={{ fontSize: '24px', fontWeight: 'bold', margin: '0', color: '#1e293b' }}>অ্যাপয়েন্টমেন্ট নিশ্চিতকরণ</h1>
        </div>
        
        <p style={{ fontSize: '16px', lineHeight: '1.5', marginBottom: '16px' }}>
            আসসালামু আলাইকুম, {patient.name},
        </p>
        <p style={{ fontSize: '16px', lineHeight: '1.5', marginBottom: '24px' }}>
            আপনার অ্যাপয়েন্টমেন্ট সফলভাবে নিশ্চিত করা হয়েছে। অনুগ্রহ করে বিশদ বিবরণ নিচে দেখুন।
        </p>

        <div style={{ backgroundColor: '#f1f5f9', borderRadius: '8px', padding: '20px', marginBottom: '24px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 'bold', margin: '0 0 16px 0', color: '#1e293b' }}>অ্যাপয়েন্টমেন্ট বিবরণ</h2>
            <p style={{ margin: '0 0 8px 0' }}><strong>তারিখ:</strong> {new Date(appointment.date).toLocaleDateString('bn-BD', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
            <p style={{ margin: '0' }}><strong>সময়:</strong> {appointment.time}</p>
        </div>

        <div style={{ textAlign: 'center' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 'bold', margin: '0 0 16px 0', color: '#1e293b' }}>আপনার QR কোড</h2>
            <p style={{ margin: '0 0 16px 0', fontSize: '14px' }}>
                চেক-ইন করার জন্য রিসেপশনে এই কোডটি দেখান।
            </p>
            {appointment.qrCodeData && <QRCodeEmail data={appointment.qrCodeData} />}
        </div>
        
        <div style={footer}>
            <p>কুরআনিক শিফা সেন্টার</p>
            <p>আপনার সুস্থতা আমাদের কাম্য।</p>
        </div>
      </div>
    </div>
  );
};
