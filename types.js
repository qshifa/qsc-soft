"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.View = exports.UserRole = void 0;
exports.isSuspiciousUrl = isSuspiciousUrl;
exports.scanTextForSuspiciousUrls = scanTextForSuspiciousUrls;
var UserRole;
(function (UserRole) {
    UserRole["PATIENT"] = "PATIENT";
    UserRole["RECEPTIONIST"] = "RECEPTIONIST";
    UserRole["PRACTITIONER"] = "PRACTITIONER";
    UserRole["ADMIN"] = "ADMIN";
    UserRole["ACCOUNTANT"] = "ACCOUNTANT";
    UserRole["ASSISTANT"] = "ASSISTANT";
})(UserRole || (exports.UserRole = UserRole = {}));
var View;
(function (View) {
    // Common
    View[View["LOGIN"] = 0] = "LOGIN";
    View[View["LOGIN_FORM"] = 1] = "LOGIN_FORM";
    // Patient Views
    View[View["PATIENT_DASHBOARD"] = 2] = "PATIENT_DASHBOARD";
    View[View["PATIENT_REGISTRATION"] = 3] = "PATIENT_REGISTRATION";
    View[View["APPOINTMENT_BOOKING"] = 4] = "APPOINTMENT_BOOKING";
    View[View["PATIENT_PROFILE"] = 5] = "PATIENT_PROFILE";
    View[View["EDUCATIONAL_CONTENT"] = 6] = "EDUCATIONAL_CONTENT";
    View[View["FOLLOW_UP"] = 7] = "FOLLOW_UP";
    View[View["PATIENT_EDIT"] = 8] = "PATIENT_EDIT";
    // Admin & Reception Views
    View[View["ADMIN_DASHBOARD"] = 9] = "ADMIN_DASHBOARD";
    View[View["RECEPTION_DASHBOARD"] = 10] = "RECEPTION_DASHBOARD";
    View[View["APPOINTMENTS"] = 11] = "APPOINTMENTS";
    View[View["ADMIN_PATIENTS"] = 12] = "ADMIN_PATIENTS";
    View[View["ADMIN_APPOINTMENTS"] = 13] = "ADMIN_APPOINTMENTS";
    View[View["PATIENT_MANAGEMENT"] = 14] = "PATIENT_MANAGEMENT";
    View[View["CHECKIN_VERIFICATION"] = 15] = "CHECKIN_VERIFICATION";
    View[View["PATIENT_DETAILS"] = 16] = "PATIENT_DETAILS";
    View[View["SERIAL_MANAGEMENT"] = 17] = "SERIAL_MANAGEMENT";
    View[View["FINANCE"] = 18] = "FINANCE";
    View[View["INVENTORY"] = 19] = "INVENTORY";
    View[View["REPORTS"] = 20] = "REPORTS";
    View[View["SYSTEM_SETTINGS"] = 21] = "SYSTEM_SETTINGS";
    View[View["USER_ROLE_MANAGEMENT"] = 22] = "USER_ROLE_MANAGEMENT";
    View[View["AUDIT_LOG"] = 23] = "AUDIT_LOG";
    View[View["PATIENT_CALLING"] = 24] = "PATIENT_CALLING";
    View[View["FINANCE_MANAGEMENT"] = 25] = "FINANCE_MANAGEMENT";
    View[View["INVENTORY_MANAGEMENT"] = 26] = "INVENTORY_MANAGEMENT";
    View[View["AUDIT_LOG_VIEW"] = 27] = "AUDIT_LOG_VIEW";
    // Practitioner Views
    View[View["DIAGNOSIS_FORM"] = 28] = "DIAGNOSIS_FORM";
    View[View["PRESCRIPTION_GENERATOR"] = 29] = "PRESCRIPTION_GENERATOR";
    View[View["PRACTITIONER_DASHBOARD"] = 30] = "PRACTITIONER_DASHBOARD";
    View[View["PRACTITIONER_PROFILE"] = 31] = "PRACTITIONER_PROFILE";
    View[View["PRACTITIONER_EDIT"] = 32] = "PRACTITIONER_EDIT";
})(View || (exports.View = View = {}));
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
function isSuspiciousUrl(url) {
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
    }
    catch (error) {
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
function scanTextForSuspiciousUrls(text) {
    if (!text) {
        return [];
    }
    const urls = text.match(URL_REGEX) || [];
    return urls.filter(isSuspiciousUrl);
}
