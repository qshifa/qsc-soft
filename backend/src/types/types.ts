


export enum UserRole {
  PATIENT = 'PATIENT',
  RECEPTIONIST = 'RECEPTIONIST',
  PRACTITIONER = 'PRACTITIONER',
  ADMIN = 'ADMIN',
  ACCOUNTANT = 'ACCOUNTANT',
  ASSISTANT = 'ASSISTANT',
}

export enum View {
  // Common
  LOGIN,
  LOGIN_FORM,
  // Patient Views
  PATIENT_DASHBOARD,
  PATIENT_REGISTRATION,
  APPOINTMENT_BOOKING,
  PATIENT_PROFILE,
  EDUCATIONAL_CONTENT,
  FOLLOW_UP,
  PATIENT_EDIT,
  // Admin & Reception Views
  ADMIN_DASHBOARD,
  RECEPTION_DASHBOARD,
  APPOINTMENTS,
  ADMIN_PATIENTS, // Added for Admin Patients Management
  ADMIN_APPOINTMENTS, // Added for Admin Appointments Management
  PATIENT_MANAGEMENT, // Keep for backward compatibility if needed, but AdminPatients is preferred
  CHECKIN_VERIFICATION,
  PATIENT_DETAILS,
  SERIAL_MANAGEMENT,
  FINANCE,
  INVENTORY,
  REPORTS,
  SYSTEM_SETTINGS,
  USER_ROLE_MANAGEMENT,
  AUDIT_LOG,
  PATIENT_CALLING,
  FINANCE_MANAGEMENT, // New for Finance Management
  INVENTORY_MANAGEMENT, // New for Inventory Management
  AUDIT_LOG_VIEW, // New for Audit Log View
  // Practitioner Views
  DIAGNOSIS_FORM,
  PRESCRIPTION_GENERATOR,
  PRACTITIONER_DASHBOARD,
  PRACTITIONER_PROFILE,
  PRACTITIONER_EDIT, // Added for consistency with patient edit flow
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: 'Active' | 'Inactive';
  patientId?: string; // Added optional patientId for users with PATIENT role
}

export interface Practitioner {
  id: string;
  name: string;
  specialty: string;
  email: string;
  phone: string;
  profilePictureUrl: string;
}

export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  mobile: string;
  email?: string;
  address: string;
  emergencyContact: string;
  country: 'Bangladesh' | 'Abroad';
  hasPreviousRuqyah: boolean;
  previousExperience?: string;
  profilePictureUrl: string;
  missedAppointmentCount?: number;
  passportNumber?: string; // Added for abroad patients
  userId?: string; // Link to the User who created this patient profile
  dateOfBirth: Date; // Added as required for Patient
  nid: string; // Added as required for Patient
  registrationDate: Date; // Added as required for Patient
  status: 'Active' | 'Inactive'; // Added as required for Patient
  bloodGroup: string; // Added as required for Patient
}

export interface AdditionalMember {
  id: string;
  name: string;
  age: number;
  relation: string;
  status: 'Pending' | 'Approved' | 'Rejected';
}

export interface Medication {
    name: string;
    dosage: string;
    duration: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  date: Date;
  slot?: number; /* Made optional */
  time: string;
  status: 'Pending' | 'Confirmed' | 'Verified' | 'Checked-in' | 'In Progress' | 'Completed' | 'Cancelled';
  notes?: string;
  qrCodeData?: string;
  serialNumber?: number;
  paymentStatus?: 'Pending' | 'Paid' | 'Partial';
  additionalMembers?: AdditionalMember[];
  consultationFee?: number;
  treatmentFee?: number;
  amountPaid?: number;
  treatmentStatus?: 'Not Required' | 'Pending Decision' | 'Incomplete' | 'Completed';
  practitionerInstructions?: string[];
  isAbroadPatient?: boolean;
  representativeName?: string;
  representativeRelation?: string;
  representativeMobile?: string;
  practitionerId?: string;
  practitionerName?: string;
  medications?: Medication[];
  chiefComplaints?: string;
  selectedChiefComplaints?: string[];
  diagnosis?: string;
  // New fields for calling logic
  callCount?: 0 | 1 | 2;
  missedTurn?: boolean;
  cancellationReason?: 'No-show' | string;
  reasonForRebooking?: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  stock: number;
  status: 'In Stock' | 'Low Stock' | 'Out of Stock';
  lowStockThreshold: number;
}

export interface Invoice {
  id: string;
  patientId: string;
  patientName: string;
  appointmentId?: string;
  date: Date;
  totalAmount: number;
  amountPaid: number;
  dueAmount: number;
  status: 'Pending' | 'Paid' | 'Partial' | 'Cancelled';
  items: { description: string; quantity: number; unitPrice: number; total: number }[];
  paymentRecords?: PaymentRecord[];
}

export interface PaymentRecord {
  id: string;
  invoiceId: string;
  amount: number;
  paymentDate: Date;
  method: 'Cash' | 'Card' | 'Mobile Banking';
  receivedBy: string; // User ID or Name of receptionist/accountant
}

export interface AuditLogEntry {
  id: string;
  timestamp: Date;
  userId: string; // ID of the user who performed the action
  userName: string; // Name of the user
  actionType: string; // e.g., 'CREATE', 'UPDATE', 'DELETE', 'LOGIN'
  entityType: string; // e.g., 'Patient', 'Appointment', 'InventoryItem'
  entityId?: string; // ID of the entity affected
  details: string; // Description of the action
  ipAddress?: string;
}

export interface Task {
  id: string;
  text: string;
  isCompleted: boolean;
  role: UserRole.PRACTITIONER | UserRole.RECEPTIONIST;
  createdAt: Date;
}

export type TokenComponentType = 
    | 'logo' 
    | 'header' 
    | 'serialNumber' 
    | 'patientName' 
    | 'patientId' 
    | 'dateTime' 
    | 'qrCodeAndFee'
    | 'customText' 
    | 'divider'
    | 'footer'
    | 'softwareCredit';

export interface TokenComponent {
    id: string;
    type: TokenComponentType;
    enabled: boolean;
    text?: string;
    style?: 'solid' | 'dashed' | 'dotted';
    fontSize?: number;
    fontWeight?: 'normal' | 'bold';
}

export interface TokenSettings {
    // Styling
    headerColor: string;
    serialColor: string;
    fontFamily: string;
    baseFontSize: number;
    serialFontSize: number;
    serialFontWeight: string;
    borderWidth: number;
    borderStyle: string;
    borderColor: string;
    borderRadius: number;
    textAlign: 'left' | 'center' | 'right';
    
    // Content & Layout
    logoUrl: string;
    logoWidth: number;
    layout: TokenComponent[];

    // Printer
    paperWidth: number;
    marginTop: number;
    marginBottom: number;
    marginLeft: number;
    marginRight: number;
    printScale: number;
}

export interface BrandingSettings {
    softwareLogoUrl: string;
    loginLogoUrl: string;
    faviconUrl: string;
}

export interface AnnouncementSettings {
  enablePush: boolean;
  enableVoice: boolean;
  enablePublicDisplay: boolean;
  callNextVoiceUrl: string;
  prayerBreakVoiceUrl: string;
  generalBreakVoiceUrl: string;
}

export interface EducationalArticle {
  id: string;
  title: string;
  content: string; // The full article content, can be markdown or plain text.
  author: string; // e.g., "Admin"
  publishedDate: Date;
  tags: string[];
}

export type FormFieldType = 
    | 'text' 
    | 'textarea'
    | 'phone'
    | 'select'
    | 'radio'
    | 'checkbox'
    | 'heading'
    | 'email'
    | 'number'
    | 'date';

export interface FormFieldOption {
    id: string;
    label: string;
}

export interface FormField {
    id:string;
    type: FormFieldType;
    label: string;
    placeholder?: string;
    required?: boolean;
    options?: FormFieldOption[];
}


// Anti-Phishing Armor Utilities

const SAFE_DOMAINS = ['shifa.center', 'google.com', 'pravatar.cc', 'imgur.com'];
const URL_REGEX = /(https?:\/\/[^\s]+)/g;
const IP_REGEX = /^(https?:\/\/)?(\d{1,3}\.){3}\d{1,3}/;

/**
 * SECURITY NOTE: This utility is an anti-phishing measure for user experience, NOT a comprehensive XSS shield.
 * It helps identify potentially malicious links to warn users. All user-generated content MUST be properly
 * sanitized on the backend before being stored and should be encoded correctly on the frontend upon rendering
 * to prevent Cross-Site Scripting (XSS) attacks.
 */

/**
 * Checks if a given URL is potentially suspicious.
 * @param url The URL to check.
 * @returns true if the URL is suspicious, false otherwise.
 */
export function isSuspiciousUrl(url: string): boolean {
    try {
        const urlObject = new URL(url);
        const hostname = urlObject.hostname;

        // Rule 1: Disallow direct IP addresses in links.
        if (IP_REGEX.test(url)) {
            return true;
        }

        // Rule 2: Check against a list of known safe domains.
        const isSafe = SAFE_DOMAINS.some(safeDomain => hostname.endsWith(`.${safeDomain}`) || hostname === safeDomain);
        if (!isSafe) {
            return true; // If the domain is not in the safelist, flag it.
        }

    } catch (error) {
        // If the URL is malformed, it might be suspicious or just an error. We treat it as non-suspicious here.
        return false;
    }
    return false;
}

/**
 * Scans a block of text for suspicious URLs based on the `isSuspiciousUrl` function.
 * @param text The text to scan.
 * @returns An array of suspicious URLs found in the text.
 */
export function scanTextForSuspiciousUrls(text: string): string[] {
    if (!text) {
        return [];
    }
    const urls = text.match(URL_REGEX) || [];
    return urls.filter(isSuspiciousUrl);
}

// Web Bluetooth API Type Definitions (simplified for demonstration)
// These interfaces are minimal and might need to be expanded based on actual usage
// For full types, consider installing `@types/web-bluetooth` if available or creating more comprehensive declarations.
interface BluetoothDevice extends EventTarget {
    readonly id: string;
    readonly name?: string;
    readonly gatt?: BluetoothRemoteGATTServer;
    // Add other properties as needed
    // connectGATT?(): Promise<BluetoothRemoteGATTServer>; // This method is typically on the device object returned by requestDevice
}

interface BluetoothRemoteGATTServer {
    readonly device: BluetoothDevice;
    readonly connected: boolean;
    connect(): Promise<BluetoothRemoteGATTServer>;
    disconnect(): void;
    getPrimaryService(service: BluetoothServiceUUID): Promise<BluetoothRemoteGATTService>;
    getPrimaryServices?(service?: BluetoothServiceUUID): Promise<BluetoothRemoteGATTService[]>;
}

interface BluetoothRemoteGATTService {
    readonly uuid: string;
    readonly isPrimary: boolean;
    readonly device: BluetoothDevice;
    getCharacteristic(characteristic: BluetoothCharacteristicUUID): Promise<BluetoothRemoteGATTCharacteristic>;
    getCharacteristics?(characteristic?: BluetoothCharacteristicUUID): Promise<BluetoothRemoteGATTCharacteristic[]>;
}

interface BluetoothRemoteGATTCharacteristic extends EventTarget {
    readonly uuid: string;
    readonly service: BluetoothRemoteGATTService;
    readonly properties: BluetoothCharacteristicProperties;
    value?: DataView;
    readValue(): Promise<DataView>;
    writeValue(value: BufferSource): Promise<void>;
    // Add other methods/properties like startNotifications, stopNotifications, etc.
}

interface BluetoothCharacteristicProperties {
    readonly broadcast: boolean;
    readonly read: boolean;
    readonly writeWithoutResponse: boolean;
    readonly write: boolean;
    readonly notify: boolean;
    readonly indicate: boolean;
    readonly authenticatedSignedWrites: boolean;
    readonly reliableWrite: boolean;
    readonly writableAuxiliaries: boolean;
}

type BluetoothServiceUUID = number | string;
type BluetoothCharacteristicUUID = number | string;

interface Bluetooth {
    requestDevice(options?: RequestDeviceOptions): Promise<BluetoothDevice>;
    // Add other methods like getAvailability, getDevices, etc.
}

interface RequestDeviceOptions {
    filters?: BluetoothLEScanFilter[];
    optionalServices?: BluetoothServiceUUID[];
    acceptAllDevices?: boolean;
}

interface BluetoothLEScanFilter {
    services?: BluetoothServiceUUID[];
    name?: string;
    namePrefix?: string;
    // Add other filter properties as needed, e.g., manufacturerData, dataPrefix
}

interface Navigator {
    bluetooth: Bluetooth;
}
