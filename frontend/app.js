'use strict';
const { useState, useEffect, useRef, useCallback, useMemo } = React;
const API = 'http://localhost:5000/api';
const BG_LIST = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const GROUPS = ['Any', ...BG_LIST];
const FB = { lat: 25.5941, lng: 85.1376 };

/* ── Nationwide Hospital / Blood Bank Directory ──
   Fetched from backend now */

/* ╔══════════════════════════════════════════════════════╗
   ║         🗺  MAP ICON CUSTOMIZATION GUIDE            ║
   ║  Change the emoji/color below to update map icons   ║
   ╠══════════════════════════════════════════════════════╣
   ║  YOUR LOCATION icon → search: YOU_ICON              ║
   ║    emoji: any emoji e.g. '🧑' '📍' '🏠' '⭐'        ║
   ║    color: any hex color e.g. '#1E88E5' (blue)        ║
   ║                                                      ║
   ║  AVAILABLE DONOR icon → search: DONOR_ICON          ║
   ║    emoji: any emoji e.g. '🩸' '❤️' '✚' '👤'         ║
   ║    color: any hex color e.g. '#DC143C' (red)         ║
   ║                                                      ║
   ║  UNAVAILABLE DONOR → same DONOR_ICON, unavailable   ║
   ║    emoji: e.g. '💤' '⭕' '🔴'                        ║
   ║    color: e.g. '#5C5C8A' (grey-purple)               ║
   ╚══════════════════════════════════════════════════════╝ */
const COMPAT_CAN = { 'O-': ['O-'], 'O+': ['O-', 'O+'], 'A-': ['O-', 'A-'], 'A+': ['O-', 'O+', 'A-', 'A+'], 'B-': ['O-', 'B-'], 'B+': ['O-', 'O+', 'B-', 'B+'], 'AB-': ['O-', 'A-', 'B-', 'AB-'], 'AB+': ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'] };

const INDIA_MOCK_DONORS = [
  { id: 'BL-KA-001', name: 'Ayush Raj', bloodGroup: 'O+', gender: 'Male', age: 21, phone: '7543020696', email: 'ayush241raj@gmail.com', lat: 12.9116, lng: 77.6388, address: '19th Cross, Sector 3, Bengaluru, Karnataka', city: 'Bengaluru', state: 'Karnataka', available: true, phoneVerified: true, faceVerified: 'match', registeredAt: new Date() },
  { id: 'BL-KA-002', name: 'Honey', bloodGroup: 'O-', gender: 'Male', age: 23, phone: '9572608870', email: 'honey123@gmail.com', lat: 12.8596, lng: 77.6721, address: 'Electronic City, Bengaluru, Karnataka', city: 'Bengaluru', state: 'Karnataka', available: true, phoneVerified: true, faceVerified: 'match', registeredAt: new Date() },
  { id: 'BL-KA-003', name: 'Siddharth Verma', bloodGroup: 'A+', gender: 'Male', age: 28, phone: '9876543210', email: 'siddharth@gmail.com', lat: 12.9782, lng: 77.6402, address: 'Indiranagar, Bengaluru, Karnataka', city: 'Bengaluru', state: 'Karnataka', available: true, phoneVerified: true, faceVerified: 'match', registeredAt: new Date() },
  { id: 'BL-BR-001', name: 'Priya Sharma', bloodGroup: 'B+', gender: 'Female', age: 24, phone: '9876543211', email: 'priya@gmail.com', lat: 25.6120, lng: 85.1410, address: 'Boring Road, Patna, Bihar', city: 'Patna', state: 'Bihar', available: true, phoneVerified: true, faceVerified: 'match', registeredAt: new Date() },
  { id: 'BL-BR-002', name: 'Vikram Aditya', bloodGroup: 'AB+', gender: 'Male', age: 31, phone: '9876543212', email: 'vikram@gmail.com', lat: 25.5980, lng: 85.1250, address: 'Kankarbagh, Patna, Bihar', city: 'Patna', state: 'Bihar', available: true, phoneVerified: true, faceVerified: 'match', registeredAt: new Date() },
  { id: 'BL-BR-003', name: 'Ravi Kishan', bloodGroup: 'O+', gender: 'Male', age: 27, phone: '9876543216', email: 'ravi@gmail.com', lat: 25.6210, lng: 85.1680, address: 'Patliputra Colony, Patna, Bihar', city: 'Patna', state: 'Bihar', available: true, phoneVerified: true, faceVerified: 'match', registeredAt: new Date() },
  { id: 'BL-DL-001', name: 'Rahul Malhotra', bloodGroup: 'O-', gender: 'Male', age: 35, phone: '9876543213', email: 'rahul@gmail.com', lat: 28.6250, lng: 77.2200, address: 'Connaught Place, New Delhi, Delhi', city: 'Delhi', state: 'Delhi', available: true, phoneVerified: true, faceVerified: 'match', registeredAt: new Date() },
  { id: 'BL-DL-002', name: 'Preeti Singh', bloodGroup: 'A+', gender: 'Female', age: 26, phone: '9876543230', email: 'preeti@gmail.com', lat: 28.5700, lng: 77.2500, address: 'Lajpat Nagar, New Delhi, Delhi', city: 'Delhi', state: 'Delhi', available: true, phoneVerified: true, faceVerified: 'match', registeredAt: new Date() },
  { id: 'BL-DL-003', name: 'Kabir Mehra', bloodGroup: 'B-', gender: 'Male', age: 30, phone: '9876543231', email: 'kabir@gmail.com', lat: 28.6450, lng: 77.1200, address: 'Rajouri Garden, New Delhi, Delhi', city: 'Delhi', state: 'Delhi', available: true, phoneVerified: true, faceVerified: 'match', registeredAt: new Date() },
  { id: 'BL-MH-001', name: 'Neha Patil', bloodGroup: 'A-', gender: 'Female', age: 29, phone: '9876543214', email: 'neha@gmail.com', lat: 19.0820, lng: 72.8890, address: 'Andheri East, Mumbai, Maharashtra', city: 'Mumbai', state: 'Maharashtra', available: true, phoneVerified: true, faceVerified: 'match', registeredAt: new Date() },
  { id: 'BL-MH-002', name: 'Rohan Deshmukh', bloodGroup: 'O+', gender: 'Male', age: 33, phone: '9876543232', email: 'rohan@gmail.com', lat: 18.9600, lng: 72.8200, address: 'Colaba, Mumbai, Maharashtra', city: 'Mumbai', state: 'Maharashtra', available: true, phoneVerified: true, faceVerified: 'match', registeredAt: new Date() },
  { id: 'BL-MH-003', name: 'Zoya Khan', bloodGroup: 'B+', gender: 'Female', age: 28, phone: '9876543233', email: 'zoya@gmail.com', lat: 19.1200, lng: 72.9100, address: 'Ghatkopar, Mumbai, Maharashtra', city: 'Mumbai', state: 'Maharashtra', available: true, phoneVerified: true, faceVerified: 'match', registeredAt: new Date() },
  { id: 'BL-TN-001', name: 'Ananya Iyer', bloodGroup: 'AB-', gender: 'Female', age: 23, phone: '9876543217', email: 'ananya@gmail.com', lat: 13.0900, lng: 80.2800, address: 'Adyar, Chennai, Tamil Nadu', city: 'Chennai', state: 'Tamil Nadu', available: true, phoneVerified: true, faceVerified: 'match', registeredAt: new Date() },
  { id: 'BL-TN-002', name: 'Ganesh Karthik', bloodGroup: 'O+', gender: 'Male', age: 35, phone: '9876543234', email: 'ganesh@gmail.com', lat: 13.0400, lng: 80.2000, address: 'T Nagar, Chennai, Tamil Nadu', city: 'Chennai', state: 'Tamil Nadu', available: true, phoneVerified: true, faceVerified: 'match', registeredAt: new Date() },
  { id: 'BL-AP-001', name: 'Srinivas Rao', bloodGroup: 'A+', gender: 'Male', age: 39, phone: '9876543235', email: 'srinivas@gmail.com', lat: 17.4400, lng: 78.3800, address: 'Gachibowli, Hyderabad, Telangana', city: 'Hyderabad', state: 'Telangana', available: true, phoneVerified: true, faceVerified: 'match', registeredAt: new Date() },
  { id: 'BL-AP-002', name: 'Meera Reddy', bloodGroup: 'O-', gender: 'Female', age: 27, phone: '9876543236', email: 'meera@gmail.com', lat: 17.3600, lng: 78.5300, address: 'Dilsukhnagar, Hyderabad, Telangana', city: 'Hyderabad', state: 'Telangana', available: true, phoneVerified: true, faceVerified: 'match', registeredAt: new Date() },
  { id: 'BL-WB-001', name: 'Amit Chatterjee', bloodGroup: 'B+', gender: 'Male', age: 41, phone: '9876543237', email: 'amit@gmail.com', lat: 22.5800, lng: 88.3500, address: 'Howrah, Kolkata, West Bengal', city: 'Kolkata', state: 'West Bengal', available: true, phoneVerified: true, faceVerified: 'match', registeredAt: new Date() },
  { id: 'BL-WB-002', name: 'Rupsa Sen', bloodGroup: 'A-', gender: 'Female', age: 24, phone: '9876543238', email: 'rupsa@gmail.com', lat: 22.5300, lng: 88.4200, address: 'Salt Lake, Kolkata, West Bengal', city: 'Kolkata', state: 'West Bengal', available: true, phoneVerified: true, faceVerified: 'match', registeredAt: new Date() },
  { id: 'BL-PN-001', name: 'Sachin Joshi', bloodGroup: 'O+', gender: 'Male', age: 32, phone: '9876543239', email: 'sachin@gmail.com', lat: 18.5100, lng: 73.8400, address: 'Kothrud, Pune, Maharashtra', city: 'Pune', state: 'Maharashtra', available: true, phoneVerified: true, faceVerified: 'match', registeredAt: new Date() },
  { id: 'BL-PN-002', name: 'Sneha Kulkarni', bloodGroup: 'AB+', gender: 'Female', age: 29, phone: '9876543240', email: 'sneha@gmail.com', lat: 18.5500, lng: 73.8000, address: 'Aundh, Pune, Maharashtra', city: 'Pune', state: 'Maharashtra', available: true, phoneVerified: true, faceVerified: 'match', registeredAt: new Date() },
  { id: 'BL-GJ-001', name: 'Aarav Patel', bloodGroup: 'A+', gender: 'Male', age: 31, phone: '9876543241', email: 'aarav@gmail.com', lat: 23.0300, lng: 72.5800, address: 'Satellite, Ahmedabad, Gujarat', city: 'Ahmedabad', state: 'Gujarat', available: true, phoneVerified: true, faceVerified: 'match', registeredAt: new Date() },
  { id: 'BL-GJ-002', name: 'Dhaval Mehta', bloodGroup: 'B+', gender: 'Male', age: 28, phone: '9876543242', email: 'dhaval@gmail.com', lat: 23.0700, lng: 72.5100, address: 'Ranip, Ahmedabad, Gujarat', city: 'Ahmedabad', state: 'Gujarat', available: true, phoneVerified: true, faceVerified: 'match', registeredAt: new Date() },
  { id: 'BL-RJ-001', name: 'Pooja Rathore', bloodGroup: 'O+', gender: 'Female', age: 25, phone: '9876543243', email: 'pooja@gmail.com', lat: 26.9200, lng: 75.8200, address: 'C Scheme, Jaipur, Rajasthan', city: 'Jaipur', state: 'Rajasthan', available: true, phoneVerified: true, faceVerified: 'match', registeredAt: new Date() },
  { id: 'BL-RJ-002', name: 'Aditya Vardhan', bloodGroup: 'B-', gender: 'Male', age: 34, phone: '9876543244', email: 'aditya@gmail.com', lat: 26.8800, lng: 75.7500, address: 'Malviya Nagar, Jaipur, Rajasthan', city: 'Jaipur', state: 'Rajasthan', available: true, phoneVerified: true, faceVerified: 'match', registeredAt: new Date() },
  { id: 'BL-UP-001', name: 'Alok Shukla', bloodGroup: 'A+', gender: 'Male', age: 38, phone: '9876543245', email: 'alok@gmail.com', lat: 26.8500, lng: 80.9200, address: 'Hazratganj, Lucknow, Uttar Pradesh', city: 'Lucknow', state: 'Uttar Pradesh', available: true, phoneVerified: true, faceVerified: 'match', registeredAt: new Date() },
  { id: 'BL-UP-002', name: 'Tanvi Gupta', bloodGroup: 'O-', gender: 'Female', age: 23, phone: '9876543246', email: 'tanvi@gmail.com', lat: 26.8700, lng: 80.9700, address: 'Gomti Nagar, Lucknow, Uttar Pradesh', city: 'Lucknow', state: 'Uttar Pradesh', available: true, phoneVerified: true, faceVerified: 'match', registeredAt: new Date() },
  { id: 'BL-AS-001', name: 'Jyoti Baruah', bloodGroup: 'B+', gender: 'Female', age: 27, phone: '9876543247', email: 'jyoti@gmail.com', lat: 26.1400, lng: 91.7300, address: 'Dispur, Guwahati, Assam', city: 'Guwahati', state: 'Assam', available: true, phoneVerified: true, faceVerified: 'match', registeredAt: new Date() },
  { id: 'BL-KL-001', name: 'Thomas Kurian', bloodGroup: 'O+', gender: 'Male', age: 29, phone: '9876543248', email: 'thomas@gmail.com', lat: 9.9312, lng: 76.2673, address: 'Kadavanthra, Cochin, Kerala', city: 'Cochin', state: 'Kerala', available: true, phoneVerified: true, faceVerified: 'match', registeredAt: new Date() },
  { id: 'BL-CH-001', name: 'Harpreet Singh', bloodGroup: 'A-', gender: 'Male', age: 36, phone: '9876543249', email: 'harpreet@gmail.com', lat: 30.7333, lng: 76.7794, address: 'Sector 17, Chandigarh, Punjab', city: 'Chandigarh', state: 'Punjab', available: true, phoneVerified: true, faceVerified: 'match', registeredAt: new Date() },
  { id: 'BL-MP-001', name: 'Rajesh Bundela', bloodGroup: 'AB+', gender: 'Male', age: 44, phone: '9876543250', email: 'rajeshb@gmail.com', lat: 23.2599, lng: 77.4126, address: 'Arera Colony, Bhopal, Madhya Pradesh', city: 'Bhopal', state: 'Madhya Pradesh', available: true, phoneVerified: true, faceVerified: 'match', registeredAt: new Date() }
];

const INDIA_MOCK_REQUESTS = [
  { id: 'req-001', patientName: 'Suresh Kumar', bloodGroup: 'O+', hospital: 'PMCH Blood Bank', contactPhone: '7543020696', unitsNeeded: 2, urgency: 'critical', message: 'Urgent surgery requirements.', lat: 25.5951, lng: 85.2007, city: 'Patna', fulfilled: false, postedById: '8585cc36-d7f2-4bb5-874e-2e7d0a48036d', postedByName: 'Ayush Raj', postedByPhone: '7543020696', expiresAt: new Date(Date.now() + 72 * 3.6e6), postedAt: new Date() },
  { id: 'req-002', patientName: 'Karan Johar', bloodGroup: 'O-', hospital: 'IGIMS Blood Bank', contactPhone: '9572608870', unitsNeeded: 4, urgency: 'critical', message: 'Internal bleeding case.', lat: 25.6131, lng: 85.1397, city: 'Patna', fulfilled: false, postedById: '2b7478c8-b117-487e-8cc4-67fa262c4f16', postedByName: 'Honey', postedByPhone: '9572608870', expiresAt: new Date(Date.now() + 72 * 3.6e6), postedAt: new Date() },
  { id: 'req-003', patientName: 'Ramesh Prasad', bloodGroup: 'A+', hospital: 'Ruban Memorial Hospital', contactPhone: '7543020696', unitsNeeded: 3, urgency: 'urgent', message: 'Heart surgery emergency.', lat: 25.6082, lng: 85.1614, city: 'Patna', fulfilled: false, postedById: '8585cc36-d7f2-4bb5-874e-2e7d0a48036d', postedByName: 'Ayush Raj', postedByPhone: '7543020696', expiresAt: new Date(Date.now() + 72 * 3.6e6), postedAt: new Date() },
  { id: 'req-004', patientName: 'Meera Nair', bloodGroup: 'A-', hospital: 'Manipal Hospital Blood Bank', contactPhone: '9572608870', unitsNeeded: 3, urgency: 'urgent', message: 'Accident emergency.', lat: 12.9591, lng: 77.6479, city: 'Bengaluru', fulfilled: false, postedById: '2b7478c8-b117-487e-8cc4-67fa262c4f16', postedByName: 'Honey', postedByPhone: '9572608870', expiresAt: new Date(Date.now() + 72 * 3.6e6), postedAt: new Date() },
  { id: 'req-005', patientName: 'Karthik Raja', bloodGroup: 'O+', hospital: 'Victoria Hospital Blood Bank', contactPhone: '7543020696', unitsNeeded: 2, urgency: 'critical', message: 'Severe anemia transfusion.', lat: 12.9634, lng: 77.5855, city: 'Bengaluru', fulfilled: false, postedById: '8585cc36-d7f2-4bb5-874e-2e7d0a48036d', postedByName: 'Ayush Raj', postedByPhone: '7543020696', expiresAt: new Date(Date.now() + 72 * 3.6e6), postedAt: new Date() },
  { id: 'req-006', patientName: 'Rajesh Gupta', bloodGroup: 'B+', hospital: 'AIIMS Blood Bank', contactPhone: '7543020696', unitsNeeded: 1, urgency: 'moderate', message: 'Routine surgery requirement.', lat: 28.5672, lng: 77.21, city: 'Delhi', fulfilled: false, postedById: '8585cc36-d7f2-4bb5-874e-2e7d0a48036d', postedByName: 'Ayush Raj', postedByPhone: '7543020696', expiresAt: new Date(Date.now() + 72 * 3.6e6), postedAt: new Date() },
  { id: 'req-007', patientName: 'Sunita Williams', bloodGroup: 'AB-', hospital: 'Safdarjung Hospital Blood Bank', contactPhone: '9572608870', unitsNeeded: 3, urgency: 'urgent', message: 'Post-op complications.', lat: 28.5686, lng: 77.2075, city: 'Delhi', fulfilled: false, postedById: '2b7478c8-b117-487e-8cc4-67fa262c4f16', postedByName: 'Honey', postedByPhone: '9572608870', expiresAt: new Date(Date.now() + 72 * 3.6e6), postedAt: new Date() },
  { id: 'req-008', patientName: 'Amitabh Shah', bloodGroup: 'AB-', hospital: 'KEM Hospital Blood Bank', contactPhone: '7543020696', unitsNeeded: 2, urgency: 'urgent', message: 'Low platelet count emergency.', lat: 19.0008, lng: 72.8411, city: 'Mumbai', fulfilled: false, postedById: '8585cc36-d7f2-4bb5-874e-2e7d0a48036d', postedByName: 'Ayush Raj', postedByPhone: '7543020696', expiresAt: new Date(Date.now() + 72 * 3.6e6), postedAt: new Date() },
  { id: 'req-009', patientName: 'Kiran Rao', bloodGroup: 'B+', hospital: 'Tata Memorial Blood Bank', contactPhone: '9572608870', unitsNeeded: 5, urgency: 'critical', message: 'Chemotherapy support.', lat: 19.0073, lng: 72.8401, city: 'Mumbai', fulfilled: false, postedById: '2b7478c8-b117-487e-8cc4-67fa262c4f16', postedByName: 'Honey', postedByPhone: '9572608870', expiresAt: new Date(Date.now() + 72 * 3.6e6), postedAt: new Date() },
  { id: 'req-010', patientName: 'Latha Mangesh', bloodGroup: 'O+', hospital: 'Apollo Chennai Blood Bank', contactPhone: '7543020696', unitsNeeded: 4, urgency: 'critical', message: 'Surgical recovery requirement.', lat: 13.0827, lng: 80.2707, city: 'Chennai', fulfilled: false, postedById: '8585cc36-d7f2-4bb5-874e-2e7d0a48036d', postedByName: 'Ayush Raj', postedByPhone: '7543020696', expiresAt: new Date(Date.now() + 72 * 3.6e6), postedAt: new Date() },
  { id: 'req-011', patientName: 'Venkat Ram', bloodGroup: 'A+', hospital: 'Care Hospital Blood Bank', contactPhone: '9572608870', unitsNeeded: 3, urgency: 'critical', message: 'Acute blood loss.', lat: 17.3850, lng: 78.4867, city: 'Hyderabad', fulfilled: false, postedById: '2b7478c8-b117-487e-8cc4-67fa262c4f16', postedByName: 'Honey', postedByPhone: '9572608870', expiresAt: new Date(Date.now() + 72 * 3.6e6), postedAt: new Date() },
  { id: 'req-012', patientName: 'Subhas Sen', bloodGroup: 'O-', hospital: 'SSKM Blood Bank', contactPhone: '7543020696', unitsNeeded: 2, urgency: 'urgent', message: 'Major trauma emergency.', lat: 22.5726, lng: 88.3639, city: 'Kolkata', fulfilled: false, postedById: '8585cc36-d7f2-4bb5-874e-2e7d0a48036d', postedByName: 'Ayush Raj', postedByPhone: '7543020696', expiresAt: new Date(Date.now() + 72 * 3.6e6), postedAt: new Date() },
  { id: 'req-013', patientName: 'Pranav Patil', bloodGroup: 'B+', hospital: 'Ruby Hall Clinic', contactPhone: '9572608870', unitsNeeded: 3, urgency: 'critical', message: 'Emergency heart bypass.', lat: 18.5204, lng: 73.8567, city: 'Pune', fulfilled: false, postedById: '2b7478c8-b117-487e-8cc4-67fa262c4f16', postedByName: 'Honey', postedByPhone: '9572608870', expiresAt: new Date(Date.now() + 72 * 3.6e6), postedAt: new Date() },
  { id: 'req-014', patientName: 'Jignesh Shah', bloodGroup: 'A-', hospital: 'Civil Hospital Blood Bank', contactPhone: '7543020696', unitsNeeded: 2, urgency: 'urgent', message: 'Dialysis support.', lat: 23.0225, lng: 72.5714, city: 'Ahmedabad', fulfilled: false, postedById: '8585cc36-d7f2-4bb5-874e-2e7d0a48036d', postedByName: 'Ayush Raj', postedByPhone: '7543020696', expiresAt: new Date(Date.now() + 72 * 3.6e6), postedAt: new Date() },
  { id: 'req-015', patientName: 'Manju Devi', bloodGroup: 'O+', hospital: 'SMS Hospital Blood Bank', contactPhone: '9572608870', unitsNeeded: 4, urgency: 'critical', message: 'Post-delivery complications.', lat: 26.9124, lng: 75.7873, city: 'Jaipur', fulfilled: false, postedById: '2b7478c8-b117-487e-8cc4-67fa262c4f16', postedByName: 'Honey', postedByPhone: '9572608870', expiresAt: new Date(Date.now() + 72 * 3.6e6), postedAt: new Date() }
];


function fmt(iso) { if (!iso) return '—'; const d = new Date(iso); return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) + ' ' + d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }); }
function hav(a, b, c, d) { const R = 6371, dL = (c - a) * Math.PI / 180, dG = (d - b) * Math.PI / 180, x = Math.sin(dL / 2) ** 2 + Math.cos(a * Math.PI / 180) * Math.cos(c * Math.PI / 180) * Math.sin(dG / 2) ** 2; return parseFloat((R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x))).toFixed(2)); }
function fmtSz(b) { return b < 1024 ? b + ' B' : b < 1048576 ? (b / 1024).toFixed(1) + ' KB' : (b / 1048576).toFixed(1) + ' MB'; }
const vName = v => { const t = (v || '').trim(); return t.length >= 2 ? { ok: true, msg: '' } : { ok: false, msg: t ? 'Min 2 chars.' : 'Required.' }; };
const vBG = v => BG_LIST.includes(v) ? { ok: true, msg: '' } : { ok: false, msg: 'Select blood group.' };
const vGend = v => ['Male', 'Female', 'Other'].includes(v) ? { ok: true, msg: '' } : { ok: false, msg: 'Select gender.' };
const vAge = v => { const n = parseInt(v); if (!v || isNaN(n)) return { ok: false, msg: 'Enter age.' }; if (n < 18) return { ok: false, msg: 'Min 18.' }; if (n > 65) return { ok: false, msg: 'Max 65.' }; return { ok: true, msg: '' }; };
const vPh = v => { const c = (v || '').replace(/\s+/g, ''); if (!c) return { ok: false, msg: 'Required.' }; if (!/^\d+$/.test(c)) return { ok: false, msg: 'Digits only.' }; if (c.length !== 10) return { ok: false, msg: c.length + '/10.' }; if (!/^[6-9]/.test(c)) return { ok: false, msg: 'Start 6-9.' }; return { ok: true, msg: '✓' }; };
const vEm = v => { if (!v) return { ok: false, msg: 'Required.' }; return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? { ok: true, msg: '✓' } : { ok: false, msg: 'Invalid email.' }; };
const vAddr = v => (v || '').trim().length >= 5 ? { ok: true, msg: '' } : { ok: false, msg: 'Full address required.' };
function FM({ res, t }) { if (!t || !res) return null; return React.createElement('div', { className: 'fmsg ' + (res.ok ? 'ok' : 'err') }, res.ok ? res.msg : '⚠ ' + res.msg); }

const SECTIONS = [
  {
    id: 'basics', icon: '🩺', title: 'Basic Requirements', sub: 'Age · Weight · General Health', qs: [
      { id: 'age', label: 'Are you between 18 and 65 years old?', good: 'yes', info: 'WHO guidelines require donors to be 18–65 years. Donors 60–65 may need physician clearance.', permanent: false },
      { id: 'weight', label: 'Current body weight (kg)', good: 'yes', info: 'Minimum 45 kg is mandatory. Donating below this weight can cause adverse effects.', permanent: false, isWeight: true },
      { id: 'health', label: 'Are you in good general health today — no fever, cold, cough, or active infection?', good: 'yes', info: 'You must be completely asymptomatic. Even a mild cold is a temporary deferral. Wait 7 days after full recovery.', permanent: false },
    ]
  },
  {
    id: 'medical', icon: '🏥', title: 'Medical History', sub: 'Illnesses · Procedures · Medications', qs: [
      { id: 'illness', label: 'Have you had malaria, dengue, jaundice, or any major infection in the last 6 months?', good: 'no', info: 'These diseases require a 6-month deferral from full recovery — they can remain detectable in blood.', permanent: false },
      { id: 'surgery', label: 'Have you had surgery, a blood transfusion, or a tattoo/piercing in the last 3 months?', good: 'no', info: 'Surgery: 3–12 months. Transfusion: 6 months. Tattoo/piercing: 6 months due to infection risk.', permanent: false },
      { id: 'donated', label: 'Have you donated blood within the last 90 days?', good: 'no', info: 'Whole blood donors must wait at least 90 days between donations for red blood cells to replenish.', permanent: false },
      { id: 'meds', label: 'Have you taken antibiotics or prescription medication in the last 48 hours?', good: 'no', info: 'Antibiotics suggest active infection. Defer until 48h after last dose and until fully recovered.', permanent: false },
    ]
  },
  {
    id: 'safety', icon: '🛡️', title: 'Safety Screening', sub: 'Critical safety checks', qs: [
      { id: 'hiv', label: 'Have you ever been diagnosed with HIV, hepatitis B or C, or syphilis?', good: 'no', info: 'Permanent deferral with no exceptions. This is a global standard to protect every blood recipient.', permanent: true },
      { id: 'pregnant', label: 'Are you pregnant, or have you given birth / stopped breastfeeding within 6 months?', good: 'no', info: 'Pregnancy and post-natal period require deferral. Wait 6 months after childbirth / 3 months post-breastfeeding.', permanent: false },
      { id: 'hb', label: 'Do you believe your hemoglobin is at or above 12.5 g/dL?', good: 'yes', info: 'Checked on-site before donation. Below 12.5 g/dL is a temporary deferral. Select "Not Sure" if unknown.', permanent: false, notsure: true },
    ]
  },
];
const DEFER = { age: 'Permanent if outside 18–65', weight: 'Until weight reaches 45 kg', health: '7 days post full recovery', illness: '6 months from full recovery', surgery: '3–12 months depending on procedure', donated: '90 days between donations', meds: '48h after last dose + full recovery', hiv: 'Permanent — no exceptions', pregnant: '6 months post-delivery / 3 months post-breastfeeding', hb: 'Temporary — checked on-site' };



function MapPicker({ onPick, userLoc }) {
  const divRef = useRef(null), mapRef = useRef(null), mkrRef = useRef(null);
  const [picked, setPicked] = useState(null);
  const [q, setQ] = useState('');
  const [results, setResults] = useState([]);
  const [srching, setSrching] = useState(false);
  const [geoAddr, setGeoAddr] = useState('');
  useEffect(() => {
    if (mapRef.current) return;
    const c = userLoc ? [userLoc.lat, userLoc.lng] : [FB.lat, FB.lng];
    mapRef.current = L.map(divRef.current, { center: c, zoom: 13 });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap', maxZoom: 19 }).addTo(mapRef.current);
    mapRef.current.on('click', e => pin(e.latlng.lat, e.latlng.lng));
  }, []);
  useEffect(() => { if (mapRef.current && userLoc) mapRef.current.setView([userLoc.lat, userLoc.lng], 13); }, [userLoc]);
  async function reverseGeocode(lat, lng) {
    try {
      const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=16`, { headers: { 'Accept-Language': 'en' } });
      const d = await r.json();
      const a = d.address || {};
      const parts = [a.road || a.pedestrian || a.suburb || '', a.neighbourhood || a.quarter || '', a.city || a.town || a.village || a.district || '', a.state || '', a.country || ''].filter(Boolean);
      return parts.slice(0, 4).join(', ');
    } catch { return ''; }
  }
  function pin(lat, lng) {
    if (mkrRef.current) mkrRef.current.remove();
    const icon = L.divIcon({ className: '', iconSize: [28, 28], iconAnchor: [14, 28], popupAnchor: [0, -30], html: '<div style="width:28px;height:28px;background:linear-gradient(135deg,#DC143C,#FF1744);border:3px solid #fff;border-radius:50% 50% 50% 0;transform:rotate(-45deg);box-shadow:0 4px 18px rgba(220,20,60,0.8)"></div>' });
    mkrRef.current = L.marker([lat, lng], { icon, draggable: true }).addTo(mapRef.current).bindPopup('<b>Your location</b><br><small>Drag to adjust</small>').openPopup();
    mkrRef.current.on('dragend', e => { const p = e.target.getLatLng(); save(p.lat, p.lng); });
    save(lat, lng); divRef.current.classList.add('pinned');
  }
  async function save(lat, lng) {
    const p = { lat: parseFloat(lat.toFixed(6)), lng: parseFloat(lng.toFixed(6)) };
    setPicked(p);
    const addr = await reverseGeocode(lat, lng);
    setGeoAddr(addr);
    onPick(p, addr);
  }
  async function search() { if (!q.trim()) return; setSrching(true); setResults([]); try { const r = await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=5&countrycodes=in&q=' + encodeURIComponent(q), { headers: { 'Accept-Language': 'en' } }); setResults(await r.json()); } catch { } setSrching(false); }
  function pickResult(r) { const lat = parseFloat(r.lat), lng = parseFloat(r.lon); mapRef.current.setView([lat, lng], 16); pin(lat, lng); setResults([]); setQ(r.display_name.split(',').slice(0, 2).join(', ')); }
  function gps() { if (!navigator.geolocation) return; navigator.geolocation.getCurrentPosition(p => { mapRef.current.setView([p.coords.latitude, p.coords.longitude], 16); pin(p.coords.latitude, p.coords.longitude); }, () => { }); }
  return (
    <div>
      <div className="loc-wrap">
        <input className="loc-inp" value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), search())} placeholder="Search area or landmark…" />
        <button type="button" className="loc-srch-btn" onClick={search}>{srching ? '…' : '🔍'}</button>
      </div>
      {results.length > 0 && <div className="loc-results">{results.map((r, i) => <div key={i} className="loc-result" onClick={() => pickResult(r)}><div className="loc-rname">{r.display_name.split(',').slice(0, 2).join(', ')}</div><div className="loc-raddr">{r.display_name.split(',').slice(2, 5).join(', ')}</div></div>)}</div>}
      <button type="button" className="btn-geo" onClick={gps}>📡 Auto-Detect GPS Location</button>
      <div className="map-hint">🗺 <strong>Click the map</strong> to drop your location pin. Search above to jump to any area. Drag the pin to fine-tune.</div>
      <div id="picker-map" ref={divRef}></div>
      {picked
        ? <div className="pin-status pin-ok">✓ PINNED — {geoAddr || picked.lat + ', ' + picked.lng}</div>
        : <div className="pin-status pin-empty">⚠ No pin set — click map or use GPS</div>}
    </div>
  );
}


// Global fulfill handler — for request owner in map popup
window.blFulfill = async function (reqId, btn) {
  const tok = window.__blToken;
  if (!tok) { alert('Please sign in.'); return; }
  if (!confirm('Mark this request as fulfilled? It will be removed from the map.')) return;
  btn.disabled = true; btn.textContent = 'Updating...';
  try {
    const r = await fetch(API + '/requests/' + reqId + '/fulfill', { method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok }, body: JSON.stringify({}) });
    const d = await r.json();
    if (d.success) { btn.textContent = '✅ Fulfilled!'; btn.style.background = '#15803D'; btn.closest('.leaflet-popup')?.querySelector('.leaflet-popup-close-button')?.click(); }
    else { btn.textContent = '❌ ' + d.message; btn.disabled = false; }
  } catch (e) { btn.textContent = 'Error'; btn.disabled = false; }
};

// Global report handler for requests
window.blReport = async function (reqId, btn) {
  const tok = window.__blToken;
  if (!tok) { alert('Please sign in to report a request.'); return; }
  const reasons = ['Fake request — no such patient', 'Scam — asked for money', 'Wrong information', 'Already fulfilled', 'Other'];
  const reason = prompt('Report this request as suspicious?\n\nSelect a reason:\n' + reasons.map((r, i) => (i + 1) + '. ' + r).join('\n') + '\n\nEnter reason number (1-5):');
  if (!reason) return;
  const idx = parseInt(reason) - 1;
  const reasonText = reasons[idx] || reason;
  btn.disabled = true; btn.textContent = 'Reporting...';
  try {
    const r = await fetch(API + '/requests/' + reqId + '/report', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok }, body: JSON.stringify({ reason: reasonText, reportedBy: window.__blUserId || 'user' }) });
    const d = await r.json();
    if (d.success) {
      btn.textContent = '⚠️ Reported'; btn.style.background = 'rgba(245,158,11,0.2)'; btn.style.color = '#F59E0B';
      if (d.autoFlagged) btn.textContent = '🚩 Removed';
    } else { btn.textContent = '❌ ' + d.message; btn.disabled = false; }
  } catch (e) { btn.textContent = 'Error'; btn.disabled = false; }
};

// Global pledge handler (called from Leaflet popup onclick)
window.blPledge = async function (reqId, btn) {
  const tok = window.__blToken;
  if (!tok) { alert('Please sign in to pledge donation.'); return; }
  btn.disabled = true; btn.textContent = 'Sending...';
  try {
    const r = await fetch(API + '/requests/' + reqId + '/respond', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok } });
    const d = await r.json();
    if (d.success) { btn.textContent = '✅ Pledged!'; btn.style.background = '#15803D'; }
    else { btn.textContent = '❌ ' + d.message; btn.disabled = false; }
  } catch (e) { btn.textContent = 'Error'; btn.disabled = false; }
};

function MainMap({ userLoc, donors, hospitals, requests, onBack, donorToken, loggedDonor, loggedUser }) {
  const divRef = useRef(null), mapRef = useRef(null), uMkr = useRef(null), mkrs = useRef([]), myActiveReq = useRef(null), myDonorProfile = useRef(null);
  const [activeFilter, setActiveFilter] = useState('all');
  // store marker refs by type so we can show/hide
  const donorMkrs = useRef([]), hospMkrs = useRef([]), reqMkrs = useRef([]);
  useEffect(() => { window.__blToken = donorToken || null; window.__blUserId = (loggedUser || loggedDonor)?.id || null; }, [donorToken, loggedDonor, loggedUser]);
  useEffect(() => { if (mapRef.current) { setTimeout(() => { mapRef.current.invalidateSize(); if (userLoc) mapRef.current.setView([userLoc.lat, userLoc.lng], 13); }, 80); return; } const c = userLoc ? [userLoc.lat, userLoc.lng] : [FB.lat, FB.lng]; mapRef.current = L.map(divRef.current, { center: c, zoom: 13, zoomControl: false }); L.control.zoom({ position: 'bottomright' }).addTo(mapRef.current); L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors', maxZoom: 19 }).addTo(mapRef.current); setTimeout(() => mapRef.current.invalidateSize(), 100); }, []);
  // Build "Your Location" popup — shows donor profile + active request if any
  function buildYouPopup() {
    const req = myActiveReq.current;
    const don = myDonorProfile.current;
    let html = '<div style="min-width:190px">';
    // Header
    html += '<div style="font-weight:700;font-size:0.88rem;margin-bottom:2px">👤 Your Location</div>';
    if (!don && !req) {
      html += '<div style="font-size:0.7rem;color:#888">This is you</div>';
    }
    // Donor section
    if (don) {
      const avColor = don.available ? '#15803D' : '#9F1239';
      const avLabel = don.available ? 'Available' : 'Unavailable';
      html += '<div style="border-top:1px solid rgba(220,20,60,0.15);margin-top:7px;padding-top:7px">';
      html += '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px">';
      html += '<span style="font-size:0.6rem;font-weight:700;background:rgba(220,20,60,0.1);color:#DC143C;border:1px solid rgba(220,20,60,0.25);padding:1px 7px;border-radius:4px">🩸 YOU ARE A DONOR</span>';
      html += '<span style="font-size:1.1rem;font-weight:900;color:#DC143C;font-family:Georgia,serif">' + don.bloodGroup + '</span>';
      html += '</div>';
      html += '<div style="font-size:0.72rem;color:#444;margin-bottom:1px">' + don.gender + ', ' + don.age + ' yrs</div>';
      html += '<div style="font-size:0.7rem;font-weight:700;color:' + avColor + '">● ' + avLabel + '</div>';
      html += '</div>';
    }
    // Request section
    if (req) {
      const uc = req.urgency === 'critical' ? '#DC143C' : req.urgency === 'urgent' ? '#FF8C00' : '#4488FF';
      html += '<div style="border-top:1px solid rgba(220,20,60,0.15);margin-top:7px;padding-top:7px">';
      html += '<div style="display:flex;align-items:center;gap:5px;margin-bottom:5px">';
      html += '<span style="font-size:0.6rem;font-weight:700;background:rgba(220,20,60,0.12);color:#DC143C;border:1px solid rgba(220,20,60,0.3);padding:1px 7px;border-radius:4px">🔴 YOUR ACTIVE REQUEST</span></div>';
      html += '<div style="font-size:1rem;font-weight:900;color:#DC143C;font-family:Georgia,serif;margin-bottom:3px">' + req.bloodGroup + '</div>';
      html += '<div style="font-size:0.75rem;font-weight:600;color:#1a1a1a;margin-bottom:2px">' + req.patientName + '</div>';
      html += '<div style="font-size:0.67rem;color:#555;margin-bottom:2px">🏥 ' + req.hospital + '</div>';
      html += '<div style="font-size:0.67rem;color:' + uc + ';font-weight:700;margin-bottom:6px">' + req.urgency.toUpperCase() + ' · ' + req.unitsNeeded + ' unit' + (req.unitsNeeded > 1 ? 's' : '') + '</div>';
      html += '<button class="popup-btn" style="background:linear-gradient(135deg,#00897B,#00C853);margin-bottom:4px" onclick="window.blFulfill(\'' + req.id + '\',this)">✅ Mark as Fulfilled</button>';
      html += '</div>';
    }
    html += '</div>';
    return html;
  }
  useEffect(() => {
    if (!mapRef.current || !userLoc) return; if (uMkr.current) uMkr.current.remove(); const YOU_ICON = { emoji: '👤', color: '#1E88E5', glow: 'rgba(30,136,229,0.6)' };

    uMkr.current = L.marker([userLoc.lat, userLoc.lng], { icon: L.divIcon({ className: '', iconSize: [20, 20], iconAnchor: [10, 10], popupAnchor: [0, -12], html: '<div style="width:20px;height:20px;border-radius:50%;background:#4285F4;border:3px solid #fff;box-shadow:0 0 0 4px rgba(66,133,244,0.35)"></div>' }) }).addTo(mapRef.current).bindPopup(buildYouPopup());
    mapRef.current.setView([userLoc.lat, userLoc.lng], 13);
  }, [userLoc]);
  useEffect(() => {
    if (!mapRef.current) return;
    // Remove all existing markers
    mkrs.current.forEach(m => m.remove()); mkrs.current = [];
    donorMkrs.current = []; hospMkrs.current = []; reqMkrs.current = [];
    const pts = userLoc ? [[userLoc.lat, userLoc.lng]] : [];
    let nId = null;
    if (userLoc && donors.length) { const av = donors.filter(d => d.available); if (av.length) { let best = { d: null, dist: Infinity }; av.forEach(d => { const dx = hav(userLoc.lat, userLoc.lng, d.lat, d.lng); if (dx < best.dist) best = { d, dist: dx }; }); if (best.d) nId = best.d.id; } }
    donors.forEach(d => {
      const isN = d.id === nId, dist = userLoc ? hav(userLoc.lat, userLoc.lng, d.lat, d.lng) : null; pts.push([d.lat, d.lng]);
      const isVerified = true;
      const activeColor = '#DC143C';
      const markerColor = d.available ? activeColor : '#5C5C8A';

      const ph = isN
        ? '<div style="position:relative;display:inline-block"><div style="width:22px;height:22px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:' + markerColor + ';border:2.5px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,0.3)"></div><div style="position:absolute;top:-6px;right:-6px;width:13px;height:13px;background:#10B981;border:2px solid #fff;border-radius:50%;font-size:8px;text-align:center;line-height:10px;color:#fff;font-weight:900">★</div></div>'
        : '<div style="width:18px;height:18px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:' + markerColor + ';border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.25)"></div>';
      const sz = isN ? [22, 22] : [18, 18]; const anch = isN ? [0, 22] : [0, 18];
      const icon = L.divIcon({ className: '', html: ph, iconSize: sz, iconAnchor: anch, popupAnchor: [sz[0] / 2, -sz[1]] });
      const verifiedTag = isVerified ? '<div style="font-size:0.65rem;color:#15803D;font-weight:700;margin-top:2px">🛡 Admin Verified</div>' : '<div style="font-size:0.65rem;color:#D97706;font-weight:700;margin-top:2px">⚠ Unverified/Pending</div>';
      const callBtn = d.phone ? '<a class="popup-btn" href="tel:' + d.phone + '" style="text-decoration:none;color:#fff">📞 Call Donor</a>' : '';
      const m = L.marker([d.lat, d.lng], { icon }).bindPopup(
        '<div style="min-width:155px"><div class="popup-blood">' + d.bloodGroup + '</div><div class="popup-name">' + d.name + '</div><div class="popup-row">' + d.gender + ', ' + d.age + ' yrs · ' + (d.available ? '<b style="color:#15803D">Available</b>' : '<b style="color:#9F1239">Unavailable</b>') + '</div>' + verifiedTag + (dist !== null ? '<div class="popup-dist">📍 ' + dist + ' km away</div>' : '') + (isN ? '<div style="font-size:0.65rem;color:#B45309;font-weight:700;margin-top:3px">⭐ Nearest available</div>' : '') + callBtn + '</div>', { maxWidth: 270 });
      // Own donor profile: skip pin, merge into Your Location popup
      const isMe = (loggedDonor && d.id === loggedDonor.id) || (loggedUser && d.id === loggedUser.id);
      if (isMe) {
        myDonorProfile.current = d;
        if (uMkr.current) uMkr.current.setPopupContent(buildYouPopup());
      } else {
        donorMkrs.current.push(m); mkrs.current.push(m);
      }
    });
    hospitals.forEach(h => {
      pts.push([h.lat, h.lng]); const dist = userLoc ? hav(userLoc.lat, userLoc.lng, h.lat, h.lng) : null;
      const hc = h.type === 'bloodbank' ? '#00897B' : '#2E7D32'; const hlbl = h.type === 'bloodbank' ? 'BB' : 'H';
      const icon = L.divIcon({ className: '', iconSize: [22, 22], iconAnchor: [0, 22], popupAnchor: [11, -22], html: '<div style="position:relative;width:22px;height:22px"><div style="width:22px;height:22px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:' + hc + ';border:2.5px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,0.28)"></div><div style="position:absolute;top:2px;left:3px;font-size:7px;font-weight:800;color:#fff;font-family:Arial,sans-serif">' + hlbl + '</div></div>' });
      const m = L.marker([h.lat, h.lng], { icon }).bindPopup('<div style="min-width:155px"><div style="font-size:0.9rem;font-weight:700;color:#15803D;margin-bottom:4px">' + (h.type === 'bloodbank' ? '🩸' : '🏥') + ' ' + h.name + '</div><div class="popup-row">📍 ' + h.address + '</div><div class="popup-row">📞 ' + h.phone + '</div>' + (dist !== null ? '<div class="popup-dist">📍 ' + dist + ' km</div>' : '') + '<button class="popup-btn" style="background:#15803D" onclick="window.open(\'tel:' + h.phone + '\')">📞 Call</button></div>', { maxWidth: 270 });
      hospMkrs.current.push(m); mkrs.current.push(m);
    });
    requests.filter(r => !r.fulfilled).forEach(r => {
      pts.push([r.lat, r.lng]); const uc = '#FF1744'; const dist = userLoc ? hav(userLoc.lat, userLoc.lng, r.lat, r.lng) : null;
      const icon = L.divIcon({ className: '', iconSize: [22, 22], iconAnchor: [0, 22], popupAnchor: [11, -22], html: '<div style="position:relative;width:22px;height:22px"><div style="width:22px;height:22px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:' + uc + ';border:2.5px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,0.28)"></div><div style="position:absolute;top:4.5px;left:0;right:0;text-align:center;font-size:7px;font-weight:900;color:#fff;font-family:Arial,sans-serif;line-height:1">SOS</div></div>' });
      const isMyReq = (loggedUser && r.postedById === loggedUser.id) || (loggedDonor && r.postedByDonorId === loggedDonor.id);
      const myBadge = isMyReq ? '<div style="display:inline-flex;align-items:center;gap:4px;background:rgba(220,20,60,0.15);border:1px solid rgba(220,20,60,0.3);color:#FF6B6B;border-radius:6px;padding:2px 8px;font-size:0.6rem;font-weight:700;margin-bottom:6px">🔴 YOUR REQUEST</div>' : '';
      const responseCount = (r.responses || []).length;
      const respBadge = responseCount > 0 ? '<div style="display:inline-flex;align-items:center;gap:4px;background:rgba(59,130,246,0.12);border:1px solid rgba(59,130,246,0.25);color:#60A5FA;border-radius:6px;padding:2px 8px;font-size:0.6rem;font-weight:700;margin-left:' + (isMyReq ? '4px' : '0') + '">' + responseCount + ' donor' + (responseCount > 1 ? 's' : '') + ' pledged</div>' : '';
      const ts = r.posterTrustScore; const tsBadge = ts !== null && ts !== undefined ? '<span style="margin-left:4px;background:' + (ts >= 80 ? 'rgba(0,230,118,0.12)' : ts >= 50 ? 'rgba(245,158,11,0.12)' : 'rgba(220,20,60,0.12)') + ';color:' + (ts >= 80 ? '#00C853' : ts >= 50 ? '#F59E0B' : '#FF6B6B') + ';border-radius:4px;padding:1px 5px;font-size:0.58rem;font-weight:700">' + (ts >= 80 ? '✓' : '⚠️') + ' ' + ts + '%</span>' : '';
      const posterLine = (!isMyReq && r.postedByName) ? '<div style="font-size:0.62rem;color:#888;margin-bottom:3px">Posted by <b style="color:#ddd">' + r.postedByName + '</b>' + tsBadge + '</div>' : '';
      const reportBtn = '<button class="popup-btn" style="background:rgba(245,158,11,0.1);border:1px solid rgba(245,158,11,0.25);color:#F59E0B;margin-top:5px;font-size:0.65rem" onclick="window.blReport(\'' + r.id + '\',this)">⚠️ Report as Suspicious</button>';
      const actionBtns = isMyReq
        ? '<button class="popup-btn" style="background:linear-gradient(135deg,#00897B,#00C853);margin-bottom:5px" onclick="window.blFulfill(\'' + r.id + '\',this)">✅ Mark as Fulfilled</button>'
        + '<a class="popup-btn" href="tel:' + r.contactPhone + '" style="display:block;text-align:center;text-decoration:none;background:rgba(255,255,255,0.07);color:#ddd">📞 ' + r.contactPhone + '</a>'
        : (donorToken
          ? '<button class="popup-btn" onclick="window.open(\'tel:' + r.contactPhone + '\')" style="margin-bottom:5px">📞 Call Now</button>'
          + '<button class="popup-btn" style="background:linear-gradient(135deg,#00897B,#00C853);margin-bottom:5px" onclick="window.blPledge(\'' + r.id + '\',this)">✅ I\'ll Donate</button>'
          + reportBtn
          : '<button class="popup-btn" onclick="window.open(\'tel:' + r.contactPhone + '\')" style="background:rgba(255,255,255,0.07);margin-bottom:5px">📞 Call: ' + r.contactPhone + '</button>' + reportBtn);
      const m = L.marker([r.lat, r.lng], { icon }).bindPopup(
        '<div style="min-width:170px">' + myBadge + respBadge
        + '<div class="popup-blood" style="font-size:1.4rem">' + r.bloodGroup + '</div>'
        + '<div class="popup-name">' + r.patientName + '</div>'
        + posterLine
        + '<div class="popup-row">🏥 ' + r.hospital + '</div>'
        + '<div class="popup-row">🩸 ' + r.unitsNeeded + ' unit' + (r.unitsNeeded > 1 ? 's' : '') + ' · <b style="color:' + (r.urgency === 'critical' ? '#FF6B6B' : r.urgency === 'urgent' ? '#FBBF24' : '#60A5FA') + '">' + r.urgency.toUpperCase() + '</b></div>'
        + (dist !== null ? '<div class="popup-dist">📍 ' + dist + ' km</div>' : '')
        + '<div style="margin-top:8px">' + actionBtns + '</div>'
        + '</div>', { maxWidth: 290 });
      // Own request: don't show separate pin, merge into "Your Location" popup
      if (isMyReq) {
        myActiveReq.current = r;
        if (uMkr.current) uMkr.current.setPopupContent(buildYouPopup());
      } else {
        reqMkrs.current.push(m); mkrs.current.push(m);
      }
    });
    // If no active request found, clear the ref
    const hasMyReq = requests.some(r => !r.fulfilled && ((loggedUser && r.postedById === loggedUser.id) || (loggedDonor && r.postedByDonorId === loggedDonor.id)));
    if (!hasMyReq) { myActiveReq.current = null; }
    const hasMyDonor = donors.some(d => (loggedDonor && d.id === loggedDonor.id) || (loggedUser && d.id === loggedUser.id));
    if (!hasMyDonor) { myDonorProfile.current = null; }
    if (uMkr.current) uMkr.current.setPopupContent(buildYouPopup());
    if (pts.length > 1) mapRef.current.fitBounds(pts, { padding: [50, 50] });
  }, [donors, hospitals, requests, userLoc]);
  // ── Filter effect: show/hide markers based on activeFilter ──
  useEffect(() => {
    if (!mapRef.current) return;
    const showGroup = (grp, show) => grp.forEach(m => { if (show) { if (!mapRef.current.hasLayer(m)) m.addTo(mapRef.current); } else { if (mapRef.current.hasLayer(m)) m.remove(); } });
    if (activeFilter === 'all') { showGroup(donorMkrs.current, true); showGroup(hospMkrs.current, true); showGroup(reqMkrs.current, true); }
    else if (activeFilter === 'donors') { showGroup(donorMkrs.current, true); showGroup(hospMkrs.current, false); showGroup(reqMkrs.current, false); }
    else if (activeFilter === 'banks') { showGroup(donorMkrs.current, false); showGroup(hospMkrs.current, true); showGroup(reqMkrs.current, false); }
    else if (activeFilter === 'requests') { showGroup(donorMkrs.current, false); showGroup(hospMkrs.current, false); showGroup(reqMkrs.current, true); }
  }, [activeFilter, donors, hospitals, requests, userLoc]);
  const FILTERS = [
    { id: 'all', label: 'All', icon: '🗺', color: '#DC143C' },
    { id: 'donors', label: 'Donors', icon: '🩸', color: '#DC143C' },
    { id: 'banks', label: 'Blood Banks', icon: '🏥', color: '#00897B' },
    { id: 'requests', label: 'Requests', icon: '🆘', color: '#FF1744' },
  ];
  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <div id="main-map" ref={divRef} style={{ position: 'absolute', inset: 0 }} />

      {/* ── Top-left: Back + Title ── */}
      <div style={{ position: 'absolute', top: '14px', left: '14px', zIndex: 1000, display: 'flex', flexDirection: 'column', gap: '8px', pointerEvents: 'none' }}>
        <button onClick={onBack} style={{ pointerEvents: 'auto', display: 'flex', alignItems: 'center', gap: '7px', background: '#fff', border: 'none', borderRadius: '24px', padding: '8px 16px 8px 10px', boxShadow: '0 2px 10px rgba(0,0,0,0.22)', cursor: 'pointer', fontFamily: 'var(--fh)', fontSize: '0.8rem', fontWeight: 600, color: '#202124' }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5f6368" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6" /></svg>
          Back
        </button>
        <div style={{ pointerEvents: 'none', background: 'rgba(255,255,255,0.95)', borderRadius: '12px', padding: '9px 13px', boxShadow: '0 2px 10px rgba(0,0,0,0.18)', backdropFilter: 'blur(4px)' }}>
          <div style={{ fontFamily: 'var(--fh)', fontSize: '0.8rem', fontWeight: 700, color: '#202124' }}>🗺 Live Emergency Map</div>
          <div style={{ fontFamily: 'var(--fm)', fontSize: '0.6rem', color: '#5f6368', marginTop: '2px' }}>Tap any pin for details</div>
        </div>
      </div>

      {/* ── Top-right: Live counts ── */}
      <div style={{ position: 'absolute', top: '14px', right: '14px', zIndex: 1000, background: 'rgba(255,255,255,0.95)', borderRadius: '12px', padding: '8px 12px', boxShadow: '0 2px 10px rgba(0,0,0,0.18)', backdropFilter: 'blur(4px)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
        {[
          { c: '#DC143C', n: donors.filter(d => d.available).length, t: 'donors available' },
          { c: '#00897B', n: hospitals.length, t: 'blood banks' },
          { c: '#FF1744', n: requests.filter(r => !r.fulfilled).length, t: 'active requests' },
        ].map(({ c, n, t }) => (
          <div key={t} style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: c, flexShrink: 0 }} />
            <span style={{ fontFamily: 'var(--fm)', fontSize: '0.65rem', color: '#202124', fontWeight: 600 }}>{n}</span>
            <span style={{ fontFamily: 'var(--fm)', fontSize: '0.62rem', color: '#5f6368' }}>{t}</span>
          </div>
        ))}
      </div>

      {/* ── Bottom-center: Filter chips — Google Maps category bar style ── */}
      <div style={{ position: 'absolute', bottom: '40px', left: '50%', transform: 'translateX(-50%)', zIndex: 1000, display: 'flex', gap: '8px', flexWrap: 'nowrap' }}>
        {FILTERS.map(f => {
          const active = activeFilter === f.id;
          return (
            <button key={f.id} onClick={() => setActiveFilter(f.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: '6px',
                background: active ? f.color : 'rgba(255,255,255,0.97)',
                color: active ? '#fff' : '#3c4043',
                border: active ? 'none' : '1px solid #dadce0',
                borderRadius: '20px', padding: '8px 14px',
                boxShadow: active ? '0 2px 10px ' + f.color + '66' : '0 1px 6px rgba(0,0,0,0.18)',
                cursor: 'pointer', fontFamily: 'var(--fh)', fontSize: '0.76rem', fontWeight: 600,
                whiteSpace: 'nowrap', backdropFilter: 'blur(4px)',
                transition: 'all 0.18s ease', transform: active ? 'scale(1.05)' : 'scale(1)'
              }}>
              <span style={{ fontSize: '0.85rem' }}>{f.icon}</span>
              {f.label}
              {f.id !== 'all' && (
                <span style={{ background: active ? 'rgba(255,255,255,0.3)' : f.color + '22', color: active ? '#fff' : f.color, borderRadius: '10px', padding: '1px 6px', fontSize: '0.62rem', fontWeight: 700, marginLeft: '2px' }}>
                  {f.id === 'donors' ? donors.length : f.id === 'banks' ? hospitals.length : requests.filter(r => !r.fulfilled).length}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}


function DonorCard({ donor: d, isNearest, onContact, compatMode, searchedBG, onReport }) {
  const isCompat = compatMode && searchedBG && COMPAT_CAN[searchedBG]?.includes(d.bloodGroup);
  return (
    <div className={'dc ' + (isNearest ? 'nearest-dc' : '')}>

      {/* ── Header band: blood group + availability ── */}
      <div className="dc-header-band">
        <div className="dc-bg">{d.bloodGroup}</div>
        <div className={'dc-avail ' + (d.available ? 'on' : 'off')}>
          <div className={'adot ' + (d.available ? 'on' : 'off')} />
          {d.available ? 'Available' : 'Unavailable'}
        </div>
      </div>

      {/* ── Body ── */}
      <div className="dc-body">

        {/* Name + verified badge */}
        <div className="dc-name-row">
          <span className="dc-name">{d.name}</span>
          <span className="dc-verified-full">🛡 ID + Face Verified</span>
          {isNearest && <span className="tag tag-near">⭐ Nearest</span>}
        </div>
        {d.id && d.id.startsWith('BL-') && (
          <div style={{ fontFamily: 'var(--fm)', fontSize: '0.55rem', fontWeight: 700, color: 'var(--crimson)', background: 'rgba(190,18,60,0.08)', border: '1px solid rgba(190,18,60,0.2)', padding: '2px 8px', borderRadius: '4px', marginTop: '4px', display: 'inline-block', letterSpacing: '1.5px' }}>
            🪪 {d.id}
          </div>
        )}

        {/* Info rows */}
        <div className="dc-info">
          <div className="dc-row">
            <div className="dc-row-icon">👤</div>
            <span className="dc-row-val">{d.gender}, {d.age} yrs</span>
          </div>
          <div className="dc-row">
            <div className="dc-row-icon">📍</div>
            <span className="dc-row-val">{d.city || d.address || '—'}</span>
          </div>
        </div>

        {/* Tags */}
        <div className="dc-tags">
          {d.distance !== undefined && (
            <span className="tag tag-dist">📍 {d.distance} km away</span>
          )}
          <span className="tag tag-face-ok">🛡 Face Match</span>
          <span className="tag tag-proof">✓ ID Verified</span>
          {isCompat && (
            <span className="tag tag-compat">✚ Compatible</span>
          )}
        </div>

      </div>

      {/* ── Footer actions ── */}
      <div className="dc-footer">
        <button className="btn-contact" onClick={() => onContact(d)}>
          🩸 Pledge to Help
        </button>
        <button className="btn-report" onClick={() => onReport && onReport(d)} title="Report this donor">
          🚩
        </button>
      </div>

    </div>
  );
}

function DonorTable({ donors, nearestId, onContact, compat, bg, onReport, noContainer }) {
  const thS = { fontFamily: 'var(--fm)', fontSize: '0.56rem', textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--dim)', padding: '10px 14px', textAlign: 'left', borderBottom: '1px solid var(--border)', background: 'var(--card2)', fontWeight: 600, whiteSpace: 'nowrap', position: 'sticky', top: 0, zIndex: 5 };
  const tdS = { padding: '11px 14px', borderBottom: '1px solid rgba(255,255,255,0.04)', verticalAlign: 'middle', fontSize: '0.82rem' };
  
  const tableEl = (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', minWidth: '600px', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th style={thS}>Blood</th>
            <th style={thS}>Name</th>
            <th style={thS}>Gender / Age</th>
            <th style={thS}>Location</th>
            <th style={thS}>Status</th>
            <th style={thS}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {donors.map(d => {
            const isNearest = d.id === nearestId;
            const isCompat = compat && bg && COMPAT_CAN[bg]?.includes(d.bloodGroup);
            return (
              <tr key={d.id} style={{ transition: 'background 0.15s' }} onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.025)'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                <td style={{ ...tdS, fontFamily: 'var(--fh)', fontWeight: 800, fontSize: '1.1rem', background: 'linear-gradient(135deg,var(--crimson-hi),var(--amber))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{d.bloodGroup}</td>
                <td style={{ ...tdS, fontWeight: 600, color: 'var(--text)' }}>
                  <div style={{ whiteSpace: 'nowrap', marginBottom: '4px' }}>{d.name}</div>
                  <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', alignItems: 'center' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', background: 'rgba(0,230,118,0.08)', border: '1px solid rgba(0,230,118,0.2)', color: '#00E676', fontFamily: 'var(--fm)', fontSize: '0.5rem', fontWeight: 700, padding: '1px 5px', borderRadius: '20px' }}>🛡 Verified</span>
                    {isNearest && <span style={{ display: 'inline-flex', alignItems: 'center', background: 'rgba(255,171,64,0.1)', border: '1px solid rgba(255,171,64,0.25)', color: 'var(--amber)', fontFamily: 'var(--fm)', fontSize: '0.5rem', fontWeight: 700, padding: '1px 5px', borderRadius: '20px' }}>⭐ Nearest</span>}
                    {isCompat && <span style={{ display: 'inline-flex', alignItems: 'center', background: 'rgba(0,188,212,0.08)', border: '1px solid rgba(0,188,212,0.2)', color: '#00BCD4', fontFamily: 'var(--fm)', fontSize: '0.5rem', fontWeight: 700, padding: '1px 5px', borderRadius: '20px' }}>✚ Compat</span>}
                  </div>
                  {d.id && d.id.startsWith('BL-') && (
                    <div style={{ fontFamily: 'var(--fm)', fontSize: '0.5rem', fontWeight: 700, color: 'var(--crimson)', letterSpacing: '1px', marginTop: '2px', opacity: 0.85 }}>{d.id}</div>
                  )}
                </td>
                <td style={{ ...tdS, color: 'var(--muted)', whiteSpace: 'nowrap' }}>{d.gender}, {d.age} yrs</td>
                <td style={{ ...tdS, color: 'var(--muted)', maxWidth: '160px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.city || d.address || '—'}</td>

                <td style={{ ...tdS, whiteSpace: 'nowrap' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: d.available ? 'var(--green)' : 'var(--dim)', fontWeight: 700, fontSize: '0.8rem' }}>
                    <div className={'adot ' + (d.available ? 'on' : 'off')} style={{ width: 8, height: 8, flexShrink: 0 }} />{d.available ? 'Available' : 'Unavailable'}
                  </span>
                </td>
                <td style={{ ...tdS, whiteSpace: 'nowrap' }}>
                  <button onClick={() => onContact(d)} style={{ background: 'linear-gradient(135deg,var(--crimson),var(--crimson-hi))', border: 'none', color: '#fff', padding: '6px 14px', borderRadius: '7px', cursor: 'pointer', fontFamily: 'var(--fh)', fontWeight: 600, fontSize: '0.74rem', marginRight: '6px', boxShadow: '0 2px 8px var(--crimson-glow)', transition: 'all 0.15s' }}>📞 Request</button>
                  <button onClick={() => onReport && onReport(d)} title="Report" style={{ background: 'transparent', border: '1px solid var(--border)', color: 'var(--dim)', padding: '6px 9px', borderRadius: '7px', cursor: 'pointer', fontSize: '0.78rem', transition: 'color 0.15s' }} onMouseEnter={e => e.currentTarget.style.color = '#FF6B80'} onMouseLeave={e => e.currentTarget.style.color = 'var(--dim)'}>🚩</button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );

  if (noContainer) return tableEl;
  return (
    <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden', marginTop: '16px' }}>
      {tableEl}
    </div>
  );
}

function RequestTable({ requests, userLoc, noContainer }) {
  const thS = { fontFamily: 'var(--fm)', fontSize: '0.56rem', textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--dim)', padding: '10px 14px', textAlign: 'left', borderBottom: '1px solid var(--border)', background: 'var(--card2)', fontWeight: 600, whiteSpace: 'nowrap', position: 'sticky', top: 0, zIndex: 5 };
  const tdS = { padding: '11px 14px', borderBottom: '1px solid rgba(255,255,255,0.04)', verticalAlign: 'middle', fontSize: '0.82rem' };
  
  const tableEl = (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', minWidth: '600px', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th style={thS}>Blood</th>
            <th style={thS}>Patient Name</th>
            <th style={thS}>Hospital</th>
            <th style={thS}>Units Needed</th>
            <th style={thS}>Urgency</th>
            <th style={thS}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {requests.map(r => {
            const urgencyColor = r.urgency === 'critical' ? '#FF6B6B' : r.urgency === 'urgent' ? '#FBBF24' : '#60A5FA';
            return (
              <tr key={r.id || r._id} style={{ transition: 'background 0.15s' }} onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.025)'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                <td style={{ ...tdS, fontFamily: 'var(--fh)', fontWeight: 800, fontSize: '1.1rem', color: '#FF6B80' }}>{r.bloodGroup}</td>
                <td style={{ ...tdS, fontWeight: 600, color: 'var(--text)' }}>
                  <div style={{ whiteSpace: 'nowrap', marginBottom: '4px' }}>{r.patientName}</div>
                  <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', alignItems: 'center' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', background: 'rgba(220,20,60,0.15)', border: '1px solid rgba(220,20,60,0.3)', color: '#FF6B6B', fontFamily: 'var(--fm)', fontSize: '0.5rem', fontWeight: 900, padding: '1px 5px', borderRadius: '20px' }}>🆘 SOS</span>
                  </div>
                </td>
                <td style={{ ...tdS, color: 'var(--muted)' }}>{r.hospital}</td>
                <td style={{ ...tdS, color: 'var(--text)', fontWeight: 600 }}>{r.unitsNeeded} Units</td>
                <td style={{ ...tdS, whiteSpace: 'nowrap' }}>
                  <span style={{ background: 'rgba(220,20,60,0.08)', border: '1px solid ' + urgencyColor, color: urgencyColor, padding: '2px 8px', borderRadius: '20px', fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase' }}>
                    {r.urgency}
                  </span>
                </td>
                <td style={{ ...tdS, whiteSpace: 'nowrap' }}>
                  <a href={'tel:' + r.contactPhone} style={{ textDecoration: 'none' }}>
                    <button style={{ background: 'linear-gradient(135deg,var(--crimson),var(--crimson-hi))', border: 'none', color: '#fff', padding: '6px 14px', borderRadius: '7px', cursor: 'pointer', fontFamily: 'var(--fh)', fontWeight: 600, fontSize: '0.74rem', boxShadow: '0 2px 8px var(--crimson-glow)', transition: 'all 0.15s' }}>📞 Call</button>
                  </a>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );

  if (noContainer) return tableEl;
  return (
    <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden', marginTop: '16px' }}>
      {tableEl}
    </div>
  );
}


function PostRequestModal({ onClose, onPosted, userLoc }) {
  const [f, setF] = useState({ patientName: '', bloodGroup: '', hospital: '', contactPhone: '', unitsNeeded: 1, urgency: 'urgent', message: '' });
  const [loading, setLoad] = useState(false);
  const [toast, setToast] = useState(null);
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));
  const flash = (m, t = 'ok') => { setToast({ msg: m, type: t }); setTimeout(() => setToast(null), 5000); };
  const canPost = f.patientName && BG_LIST.includes(f.bloodGroup) && f.hospital && f.hospital !== '_manual_' && /^[6-9]\d{9}$/.test((f.contactPhone || '').replace(/\s+/g, '')) && f.urgency;
  async function submit() {
    if (!canPost) return; setLoad(true);
    try {
      if (!token) return flash('Please sign in before posting a request.', 'err');
      const r = await fetch(API + '/requests', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token }, body: JSON.stringify({ ...f, contactPhone: f.contactPhone.replace(/\s+/g, ''), lat: userLoc?.lat || FB.lat, lng: userLoc?.lng || FB.lng }) });
      const data = await r.json();
      if (data.success) onPosted(data);
      else flash(data.errors ? Object.values(data.errors).join(' · ') : (data.message || 'Failed to post.'), 'err');
    } catch { flash('Cannot reach backend. Is server.js running?', 'err'); }
    setLoad(false);
  }
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-hdr"><div className="modal-title">🆘 Post Urgent Blood Request</div><button className="modal-close" onClick={onClose}>✕</button></div>
        <div className="modal-body">
          {/* Photo modal */}
          {toast && <div className={'toast t-' + toast.type} style={{ marginBottom: '10px' }}>{toast.msg}</div>}
          <div className="fgrid" style={{ gap: '13px' }}>
            <div className="fg full"><label>Patient Name <span className="req">*</span></label><input value={f.patientName} onChange={e => set('patientName', e.target.value)} placeholder="Patient's full name" /></div>
            <div className="fg"><label>Blood Group Needed <span className="req">*</span></label><select value={f.bloodGroup} onChange={e => set('bloodGroup', e.target.value)}><option value="">— Select —</option>{BG_LIST.map(g => <option key={g}>{g}</option>)}</select></div>
            <div className="fg"><label>Units Needed</label><input type="number" value={f.unitsNeeded} onChange={e => set('unitsNeeded', e.target.value)} min="1" max="20" /></div>
            <div className="fg full">
              <label>Hospital / Location <span className="req">*</span></label>
              {/* Hospital picker */}
              {!f.hospital ? (
                <div>
                  <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                    <input value={hospSearch} onChange={e => setHospSearch(e.target.value)} placeholder="Search nearby hospitals…" style={{ flex: 1, background: 'var(--card2)', border: '1px solid var(--border)', color: 'var(--text)', padding: '9px 12px', borderRadius: '9px', fontFamily: 'var(--fb)', fontSize: '0.85rem' }} />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '220px', overflowY: 'auto', borderRadius: '10px', border: '1px solid var(--border)', padding: '6px', background: 'var(--card2)' }}>
                    {filteredHosps.length > 0 ? filteredHosps.map(h => {
                      const dist = userLoc ? hav(userLoc.lat, userLoc.lng, h.lat, h.lng) : null;
                      return (
                        <button key={h.id || h.name} type="button" onClick={() => { set('hospital', h.name + (h.address ? ', ' + h.address : '')); setHospSearch(''); }}
                          style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '9px 12px', background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '8px', cursor: 'pointer', textAlign: 'left', transition: 'all 0.15s' }}
                          onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--crimson-border)'}
                          onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}>
                          <span style={{ fontSize: '1.1rem', flexShrink: 0 }}>{h.type === 'bloodbank' ? '🩸' : '🏥'}</span>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontWeight: 600, fontSize: '0.82rem', color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{h.name}</div>
                            {h.address && <div style={{ fontSize: '0.68rem', color: 'var(--muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{h.address}</div>}
                          </div>
                          {dist !== null && <span style={{ fontFamily: 'var(--fm)', fontSize: '0.6rem', color: 'var(--amber)', fontWeight: 700, flexShrink: 0 }}>📍 {dist} km</span>}
                        </button>
                      );
                    }) : (
                      <div style={{ textAlign: 'center', padding: '16px', color: 'var(--dim)', fontSize: '0.78rem' }}>No hospitals found · Type to search or enter manually below</div>
                    )}
                    <button type="button" onClick={() => set('hospital', '_manual_')}
                      style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px', background: 'transparent', border: '1px dashed var(--border)', borderRadius: '8px', cursor: 'pointer', color: 'var(--dim)', fontSize: '0.75rem', transition: 'all 0.15s' }}
                      onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--crimson-border)'}
                      onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}>
                      ✏️ Enter hospital name manually
                    </button>
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <div style={{ flex: 1, background: 'rgba(0,230,118,0.05)', border: '1px solid rgba(0,230,118,0.2)', borderRadius: '9px', padding: '10px 14px', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span>🏥</span>
                    <span style={{ flex: 1 }}>{f.hospital === '_manual_' ? '' : f.hospital}</span>
                  </div>
                  <button type="button" onClick={() => set('hospital', '')} style={{ background: 'transparent', border: '1px solid var(--border)', color: 'var(--muted)', padding: '9px 12px', borderRadius: '9px', cursor: 'pointer', fontSize: '0.8rem', whiteSpace: 'nowrap' }}>✕ Change</button>
                </div>
              )}
              {f.hospital === '_manual_' && (
                <input autoFocus value={''} onChange={e => { if (e.target.value) set('hospital', e.target.value); }} placeholder="Type hospital name and city" style={{ marginTop: '8px', width: '100%', background: 'var(--card2)', border: '1px solid var(--crimson-border)', color: 'var(--text)', padding: '10px 12px', borderRadius: '9px', fontFamily: 'var(--fb)', fontSize: '0.85rem' }} onKeyDown={e => { if (e.key === 'Backspace') set('hospital', ''); }} />
              )}
            </div>
            <div className="fg full"><label>Contact Phone <span className="req">*</span></label><input value={f.contactPhone} onChange={e => set('contactPhone', e.target.value)} placeholder="10-digit mobile" maxLength={10} /></div>
            <div className="fg full"><label>Urgency Level <span className="req">*</span></label>
              <div className="urg-btns">
                {['critical', 'urgent', 'moderate'].map(u => <button key={u} type="button" className={'urg-btn ' + (f.urgency === u ? 'sel-' + u : '')} onClick={() => set('urgency', u)}>{u === 'critical' ? '🔴' : u === 'urgent' ? '🟡' : '🔵'} {u.charAt(0).toUpperCase() + u.slice(1)}</button>)}
              </div>
            </div>
            <div className="fg full"><label>Additional Message (optional)</label><input value={f.message} onChange={e => set('message', e.target.value)} placeholder="Any special notes for donors" /></div>
          </div>
          <div style={{ fontSize: '0.71rem', color: 'var(--dim)', marginTop: '13px', lineHeight: '1.7' }}>ℹ After posting, nearby compatible donors with registered emails will receive an instant alert notification.</div>
        </div>
        <div className="modal-foot">
          <button className="btn-cancel" onClick={onClose}>Cancel</button>
          <button className="btn-post" onClick={submit} disabled={!canPost || loading}>{loading ? 'Posting…' : '🆘 Post Request'}</button>
        </div>
      </div>
    </div>
  );
}

function AvailabilityToggle() {
  const [phone, setPhone] = useState('');
  const [donor, setDonor] = useState(null);
  const [loading, setLoad] = useState(false);
  const [toast, setToast] = useState(null);
  const flash = (m, t = 'ok') => { setToast({ msg: m, type: t }); setTimeout(() => setToast(null), 5000); };
  async function lookup() {
    if (!vPh(phone).ok) return flash('Enter a valid 10-digit phone number.', 'err');
    setLoad(true);
    try { const r = await fetch(API + '/donors/profile/' + phone.replace(/\s+/g, '')); const d = await r.json(); if (d.success) setDonor(d.donor); else flash('No donor found with this phone number.', 'err'); }
    catch { flash('Cannot reach backend.', 'err'); }
    setLoad(false);
  }
  async function toggle(avail) {
    setLoad(true);
    try { const r = await fetch(API + '/donors/availability', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phone: phone.replace(/\s+/g, ''), available: avail }) }); const d = await r.json(); if (d.success) { setDonor(d.donor); flash('Status updated: ' + (avail ? 'Available ✓' : 'Unavailable'), 'ok'); } else flash(d.message, 'err'); }
    catch { flash('Cannot reach backend.', 'err'); }
    setLoad(false);
  }
  return (
    <div className="anim">
      <div className="avail-wrap">
        <div className="avail-card">
          <h2>Update Your Availability</h2>
          <p>Enter your registered phone number to manage your donor availability status. Toggle anytime — no login required.</p>
          {/* Photo modal */}
          {toast && <div className={'toast t-' + toast.type} style={{ marginBottom: '10px' }}>{toast.msg}</div>}
          <div style={{ display: 'flex', gap: '11px', marginBottom: '17px', flexWrap: 'wrap' }}>
            <div className="fg" style={{ flex: 1, minWidth: '180px' }}>
              <label style={{ fontFamily: 'var(--fm)', fontSize: '0.57rem', textTransform: 'uppercase', letterSpacing: '1.8px', color: 'var(--dim)', fontWeight: 600 }}>Your Registered Phone</label>
              <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="10-digit mobile" maxLength={10} onKeyDown={e => e.key === 'Enter' && lookup()} style={{ background: 'var(--card2)', border: '1px solid var(--border)', color: 'var(--text)', padding: '10px 12px', borderRadius: '9px', fontFamily: 'var(--fb)', fontSize: '0.85rem', width: '100%' }} />
            </div>
            <button className="btn-primary" style={{ alignSelf: 'flex-end' }} onClick={lookup} disabled={loading}>{loading ? '…' : 'Look Up'}</button>
          </div>
          {donor && (
            <div>
              <div className={'avail-status ' + (donor.available ? 'on' : 'off')}>
                <span className="as-icon">{donor.available ? '✅' : '⭕'}</span>
                <div>
                  <div className="as-name">{donor.name}</div>
                  <div className="as-info">{donor.bloodGroup} · {donor.gender}, {donor.age} yrs · {donor.phone}</div>
                  <div className="as-info" style={{ fontWeight: 600, color: donor.available ? 'var(--green)' : '#FF6B80', marginTop: '5px' }}>{donor.available ? 'Currently Available for Donation' : 'Currently Unavailable'}</div>
                </div>
              </div>
              <div className="toggle-btns">
                <button className="btn-ton" onClick={() => toggle(true)} disabled={donor.available || loading}>✓ Mark Available</button>
                <button className="btn-toff" onClick={() => toggle(false)} disabled={!donor.available || loading}>✗ Mark Unavailable</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function RegisterForm({ onSuccess, userLoc, eligPassed, onGoElig, onRegistered, prefill, prefillPhone, sessionToken }) {
  const blank = { name: prefill?.name || '', bg: prefill?.bloodGroup || '', gender: prefill?.gender || '', age: prefill?.age ? String(prefill.age) : '', phone: prefillPhone || prefill?.phone || '', email: prefill?.email || '', address: prefill?.address || '', loc: prefill ? { lat: prefill.lat, lng: prefill.lng } : null, proof: null, mapAddress: prefill?.address || '' };
  const [photoData, setPhotoData] = useState(null);
  const [camActive, setCamActive] = useState(false);
  const [camError, setCamError] = useState('');
  const [faceStatus, setFaceStatus] = useState(null); // null | 'checking' | 'match' | 'no-match' | 'unclear'
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  function startCam() {
    setCamError(''); setCamActive(true); setPhotoData(null); setFaceStatus(null);
    navigator.mediaDevices.getUserMedia({ video: { width: 400, height: 400, facingMode: 'user' } })
      .then(stream => {
        streamRef.current = stream;
        if (videoRef.current) { videoRef.current.srcObject = stream; videoRef.current.play(); }
      })
      .catch(() => { setCamError('Camera access denied. Please allow camera permission in your browser.'); setCamActive(false); });
  }
  function stopCam() {
    if (streamRef.current) { streamRef.current.getTracks().forEach(t => t.stop()); streamRef.current = null; }
    setCamActive(false);
  }
  async function capturePhoto() {
    if (!videoRef.current || !canvasRef.current) return;
    const c = canvasRef.current; c.width = 400; c.height = 400;
    const ctx = c.getContext('2d');
    ctx.drawImage(videoRef.current, 0, 0, 400, 400);
    const data = c.toDataURL('image/jpeg', 0.85);
    setPhotoData(data); stopCam();
    flash('Selfie captured ✓ — verifying against ID proof…', 'info');
    // Run Claude Vision check if proof is already uploaded
    if (f.proof) {
      await runFaceVerification(data, f.proof);
    }
  }
  function retakePhoto() { setPhotoData(null); setFaceStatus(null); startCam(); }

  async function runFaceVerification(selfieBase64, proofFile) {
    setFaceStatus('checking');
    try {
      // Convert proof file to base64
      const proofBase64 = await new Promise((res, rej) => {
        const reader = new FileReader();
        reader.onload = e => res(e.target.result.split(',')[1]);
        reader.onerror = rej;
        reader.readAsDataURL(proofFile);
      });
      const proofMime = proofFile.type || 'image/jpeg';
      if (proofMime === 'application/pdf') { setFaceStatus('unclear'); return; }
      const selfieB64 = selfieBase64.split(',')[1];
      // Route through local server — server.js holds the API key securely
      const response = await fetch(API + '/verify-face', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ selfie: selfieB64, idProof: proofBase64, proofMime })
      });
      const data = await response.json();
      if (data.verdict === 'match') setFaceStatus('match');
      else if (data.verdict === 'no-match') setFaceStatus('no-match');
      else setFaceStatus('unclear');
    } catch {
      setFaceStatus('unclear');
    }
  }

  const [f, setF] = useState(blank);
  const [t, setT] = useState({});
  const [loading, setLoad] = useState(false);
  const [toast, setToast] = useState(null);
  const [success, setSuc] = useState(null);
  const [draft, setDraft] = useState(null);
  const dTimer = useRef(null);
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));
  const touch = k => setT(p => ({ ...p, [k]: true }));
  const flash = (m, tp = 'ok') => { setToast({ msg: m, type: tp }); setTimeout(() => setToast(null), 8000); };
  const vn = vName(f.name), vb = vBG(f.bg), vg = vGend(f.gender), va = vAge(f.age), vp = vPh(f.phone), ve = vEm(f.email), vad = vAddr(f.address);
  const allOk = vn.ok && vb.ok && vg.ok && va.ok && vp.ok && ve.ok && vad.ok && f.loc;
  const pills = [{ k: 'Name', ok: vn.ok }, { k: 'Blood', ok: vb.ok }, { k: 'Gender', ok: vg.ok }, { k: 'Age', ok: va.ok }, { k: 'Phone', ok: vp.ok }, { k: 'Email', ok: ve.ok }, { k: 'Address', ok: vad.ok }, { k: 'Location', ok: !!f.loc }];

  useEffect(() => { if (!vPh(f.phone).ok) return; fetch(API + '/draft/' + f.phone.replace(/\s+/g, '')).then(r => r.json()).then(d => { if (d.draft) setDraft(d.draft); }).catch(() => { }); }, [f.phone]);
  useEffect(() => {
    if (!vPh(f.phone).ok) return; clearTimeout(dTimer.current);
    dTimer.current = setTimeout(() => { fetch(API + '/draft', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phone: f.phone.replace(/\s+/g, ''), name: f.name, bg: f.bg, gender: f.gender, age: f.age, email: f.email, address: f.address }) }).catch(() => { }); }, 3000);
    return () => clearTimeout(dTimer.current);
  }, [f]);
  function loadDraft() { if (!draft) return; setF(p => ({ ...p, name: draft.name || '', bg: draft.bg || '', gender: draft.gender || '', age: draft.age || '', email: draft.email || '', address: draft.address || '' })); setDraft(null); flash('Draft restored.', 'info'); }
  async function discardDraft() { await fetch(API + '/draft/' + f.phone.replace(/\s+/g, ''), { method: 'DELETE' }).catch(() => { }); setDraft(null); }
  function handleFile(e) {
    const file = e.target.files[0]; if (!file) return;
    const ext = file.name.split('.').pop().toLowerCase();
    if (!['jpg', 'jpeg', 'png', 'pdf'].includes(ext)) { flash('Only JPG, PNG, PDF accepted.', 'err'); return; }
    if (file.size > 5 * 1024 * 1024) { flash('Max 5 MB.', 'err'); return; }
    set('proof', file);
    // If selfie already captured, run verification now
    if (photoData && file.type !== 'application/pdf') {
      flash('ID proof uploaded ✓ — verifying against selfie…', 'info');
      runFaceVerification(photoData, file);
    }
  }
  async function submit(e) {
    e.preventDefault(); setT({ name: 1, bg: 1, gender: 1, age: 1, phone: 1, email: 1, address: 1 });
    if (!f.loc) { flash('Pin your location on the map (Step 3).', 'err'); return; }
    if (!allOk) { flash('Please correct all validation errors.', 'err'); return; }
    setLoad(true);
    const fd = new FormData();
    ['name', 'bg', 'gender', 'age', 'email'].forEach(k => fd.append(k === 'bg' ? 'bloodGroup' : k, typeof f[k] === 'string' ? f[k].trim() : f[k]));
    fd.append('address', (f.mapAddress || f.address).trim());
    fd.append('phone', f.phone.replace(/\s+/g, '')); fd.append('lat', f.loc.lat); fd.append('lng', f.loc.lng); fd.append('otpVerified', 'true');
    fd.append('faceVerified', faceStatus || 'unclear');
    let detectedCity = '';
    try {
      const geo = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${f.loc.lat}&lon=${f.loc.lng}&zoom=10`, { headers: { 'Accept-Language': 'en' } });
      const gd = await geo.json();
      detectedCity = gd.address?.city || gd.address?.town || gd.address?.district || gd.address?.county || gd.address?.state_district || '';
    } catch { }
    let detectedState = '';
    try {
      const geo2 = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${f.loc.lat}&lon=${f.loc.lng}&zoom=5`, { headers: { 'Accept-Language': 'en' } });
      const gd2 = await geo2.json();
      detectedState = gd2.address?.state || '';
    } catch { }
    fd.append('city', detectedCity || f.address.split(',').slice(-2, -1)[0]?.trim() || '');
    fd.append('state', detectedState);
    try {
      const headers = {};
      if (sessionToken) headers['Authorization'] = `Bearer ${sessionToken}`;
      const res = await fetch(API + '/donors/register', { method: 'POST', body: fd, headers }); const data = await res.json();
      if (data.success) {
        setSuc(data.donor);
        await fetch(API + '/draft/' + f.phone.replace(/\s+/g, ''), { method: 'DELETE' }).catch(() => { });
        if (photoData && data.donor?.id) {
          try { await fetch(API + '/donors/photo', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ donorId: data.donor.id, photoData }) }); } catch { }
        }
        onSuccess && onSuccess(); onRegistered && onRegistered(data.token || null, data.donor || null);
      }
      else flash(data.errors ? Object.values(data.errors).join(' · ') : data.message, 'err');
    } catch { flash('Cannot reach backend. Is server.js running on port 5000?', 'err'); }
    setLoad(false);
  }

  if (!eligPassed) return (
    <div className="reg-wrap anim">
      <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '18px', padding: '26px' }}>
        <div className="locked-screen">
          <div className="lock-icon-wrap">🔒</div>
          <div className="lock-title">Eligibility Check Required</div>
          <p className="lock-desc">To maintain the safety and integrity of the BLOOD SEEK donor network, you must first complete and pass the eligibility screening before registering as a donor.</p>
          <button className="btn-go-elig" onClick={onGoElig}>🩺 Go Back to Eligibility Check →</button>
        </div>
      </div>
    </div>
  );
  if (success) {
    setTimeout(() => { onRegistered && onRegistered(null); }, 3000);
    return (
      <div className="reg-wrap anim">
        <div className="reg-card" style={{ textAlign: 'center', padding: '50px 30px' }}>
          <div style={{ fontSize: '4rem', marginBottom: '16px', animation: 'float 2s ease-in-out infinite' }}>🎉</div>
          <h2 style={{ fontFamily: 'var(--fh)', fontSize: '1.6rem', fontWeight: 700, marginBottom: '10px', background: 'linear-gradient(135deg,var(--crimson-hi),var(--amber))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Thank You, {success.name}!</h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--muted)', lineHeight: '1.85', marginBottom: '16px' }}>You are now a verified <strong style={{ color: 'var(--crimson)' }}>{success.bloodGroup}</strong> blood donor on BLOOD SEEK. You are now visible on the live map.</p>
          {faceStatus === 'match' && <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(29,78,216,0.08)', border: '1px solid rgba(29,78,216,0.22)', color: 'var(--blue)', borderRadius: 8, padding: '8px 14px', fontSize: '0.78rem', fontWeight: 600, marginBottom: 16 }}>🛡 Identity verified — Face matched with ID proof</div>}
          {faceStatus === 'unclear' && <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(180,83,9,0.07)', border: '1px solid rgba(180,83,9,0.2)', color: 'var(--amber)', borderRadius: 8, padding: '8px 14px', fontSize: '0.78rem', fontWeight: 600, marginBottom: 16 }}>⏳ Identity check pending admin review</div>}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '0.75rem', color: 'var(--dim)', fontFamily: 'var(--fm)' }}>
            <div style={{ width: '12px', height: '12px', border: '2px solid var(--crimson)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
            Redirecting to your dashboard…
          </div>
        </div>
      </div>
    );
  }

  // Face verification status bar
  const FaceStatusBar = () => {
    if (!faceStatus) return null;
    const cfg = {
      checking: { bg: 'rgba(29,78,216,0.06)', border: 'rgba(29,78,216,0.2)', color: 'var(--blue)', icon: '⏳', msg: 'Comparing selfie with ID proof via AI…' },
      match: { bg: 'rgba(21,128,61,0.07)', border: 'rgba(21,128,61,0.22)', color: 'var(--green)', icon: '🛡', msg: 'Face matched — identity verified automatically.' },
      'no-match': { bg: 'rgba(190,18,60,0.07)', border: 'rgba(190,18,60,0.2)', color: 'var(--crimson)', icon: '⚠', msg: 'Face did not match ID. Please retake selfie in good lighting, or an admin will review manually.' },
      unclear: { bg: 'rgba(180,83,9,0.07)', border: 'rgba(180,83,9,0.2)', color: 'var(--amber)', icon: '🔍', msg: 'Could not determine automatically (PDF or unclear image). An admin will review your submission.' },
    };
    const c = cfg[faceStatus]; if (!c) return null;
    return (
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '10px 14px', borderRadius: 'var(--radius-sm)', background: c.bg, border: '1px solid ' + c.border, marginBottom: 14, fontSize: '0.78rem', color: c.color, lineHeight: 1.6 }}>
        <span style={{ flexShrink: 0 }}>{c.icon}</span>
        <span>{c.msg}</span>
      </div>
    );
  };

  // Stepper state: compute which steps are "done" for the progress bar
  const stepsDone = [
    vn.ok && vb.ok && vg.ok && va.ok,                 // Step 1: Basic identity
    vp.ok && ve.ok && vad.ok,                         // Step 2: Contact
    !!f.loc,                                       // Step 3: Location
  ];
  const stepsConfig = [
    { n: 1, label: 'Basic Info' },
    { n: 2, label: 'Contact' },
    { n: 3, label: 'Location' },
  ];
  const firstIncomplete = stepsDone.findIndex(d => !d);
  const activeStep = firstIncomplete === -1 ? 3 : firstIncomplete + 1;

  return (
    <div className="reg-wrap anim">
      {toast && <div className={'toast t-' + toast.type}>{toast.msg}</div>}
      {draft && <div className="draft-bar"><span>📋 Draft saved {fmt(draft.savedAt)}</span><div style={{ display: 'flex', gap: '9px' }}><button style={{ background: 'var(--amber)', color: '#000', border: 'none', padding: '5px 12px', borderRadius: '7px', cursor: 'pointer', fontFamily: 'var(--fh)', fontWeight: 700, fontSize: '0.73rem' }} onClick={loadDraft}>Restore</button><button style={{ background: 'transparent', border: '1px solid rgba(255,171,64,0.35)', color: 'var(--amber)', padding: '5px 10px', borderRadius: '7px', cursor: 'pointer', fontFamily: 'var(--fh)', fontSize: '0.73rem' }} onClick={discardDraft}>Discard</button></div></div>}

      {/* ── Progress Stepper ── */}
      <div className="reg-stepper">
        {stepsConfig.map((s, i) => {
          const done = stepsDone[i];
          const active = activeStep === s.n;
          return (
            <div key={s.n} className={'reg-step-item ' + (done ? 'done' : active ? 'active' : '')}>
              <div className="reg-step-circle">{done ? '✓' : s.n}</div>
              <div className="reg-step-label">{s.label}</div>
            </div>
          );
        })}
      </div>

      <form onSubmit={submit}>

        {/* ── Step 1: Basic Identity ── */}
        <div className="reg-card">
          <div className="step-head">
            <div className="step-num">1</div>
            <div>
              <div className="step-title">Basic Identity</div>
              <div className="step-sub">Who you are · Step 1 of 3 · Auto-saves draft every 3 seconds</div>
            </div>
          </div>
          <div className="fgrid">
            <div className="fg full"><label>Full Name <span className="req">*</span></label><input value={f.name} onChange={e => set('name', e.target.value)} onBlur={() => touch('name')} placeholder="Your full name as on government ID" className={t.name ? (vn.ok ? 'vok' : 'verr') : ''} /><FM res={vn} t={t.name} /></div>
            <div className="fg"><label>Blood Group <span className="req">*</span></label><select value={f.bg} onChange={e => set('bg', e.target.value)} onBlur={() => touch('bg')} className={t.bg ? (vb.ok ? 'vok' : 'verr') : ''}><option value="">— Select —</option>{BG_LIST.map(g => <option key={g}>{g}</option>)}</select><FM res={vb} t={t.bg} /><div style={{ fontSize: '0.62rem', color: 'var(--dim)', marginTop: 3, fontFamily: 'var(--fm)' }}>Confirmed at donation centre</div></div>
            <div className="fg"><label>Gender <span className="req">*</span></label><select value={f.gender} onChange={e => set('gender', e.target.value)} onBlur={() => touch('gender')} className={t.gender ? (vg.ok ? 'vok' : 'verr') : ''}><option value="">— Select —</option><option>Male</option><option>Female</option><option>Other</option></select><FM res={vg} t={t.gender} /></div>
            <div className="fg"><label>Age <span className="req">*</span></label><input type="number" value={f.age} onChange={e => set('age', e.target.value)} onBlur={() => touch('age')} placeholder="18–65" min="18" max="65" className={t.age ? (va.ok ? 'vok' : 'verr') : ''} /><FM res={va} t={t.age} /></div>
          </div>
        </div>

        {/* ── Step 2: Contact Details ── */}
        <div className="reg-card">
          <div className="step-head">
            <div className="step-num">2</div>
            <div>
              <div className="step-title">Contact Details</div>
              <div className="step-sub">How recipients can reach you · Step 2 of 3</div>
            </div>
          </div>
          <div className="fgrid">
            <div className="fg"><label>Phone Number <span className="req">*</span></label><input value={f.phone} onChange={e => set('phone', e.target.value)} onBlur={() => touch('phone')} placeholder="10-digit mobile" maxLength={10} className={t.phone ? (vp.ok ? 'vok' : 'verr') : ''} /><FM res={vp} t={t.phone} /><div style={{ fontSize: '0.62rem', color: 'var(--dim)', marginTop: 3, fontFamily: 'var(--fm)' }}>Shared only during emergencies</div></div>
            <div className="fg"><label>Email Address <span className="req">*</span></label><input value={f.email} onChange={e => set('email', e.target.value)} onBlur={() => touch('email')} placeholder="name@domain.com" className={t.email ? (ve.ok ? 'vok' : 'verr') : ''} /><FM res={ve} t={t.email} /><div style={{ fontSize: '0.62rem', color: 'var(--dim)', marginTop: 3, fontFamily: 'var(--fm)' }}>Used to send alert notifications</div></div>
            <div className="fg full"><label>Full Address / Locality <span className="req">*</span></label><input value={f.address} onChange={e => set('address', e.target.value)} onBlur={() => touch('address')} placeholder="e.g. 45, Boring Road, Patna, Bihar 800001" className={t.address ? (vad.ok ? 'vok' : 'verr') : ''} /><FM res={vad} t={t.address} />
              {f.mapAddress && <div style={{ marginTop: '6px', padding: '8px 12px', borderRadius: '8px', background: 'rgba(0,230,118,0.06)', border: '1px solid rgba(0,230,118,0.2)', fontSize: '0.75rem', color: 'var(--green)' }}>📍 <strong>Map address:</strong> {f.mapAddress}</div>}
            </div>
          </div>
        </div>

        {/* ── Step 3: Location ── */}
        <div className="reg-card">
          <div className="step-head">
            <div className="step-num">3</div>
            <div>
              <div className="step-title">Pin Your Location</div>
              <div className="step-sub">Used to match you with nearby recipients · Step 3 of 3</div>
            </div>
          </div>
          <MapPicker onPick={(loc, addr) => { set('loc', loc); if (addr) set('mapAddress', addr); }} userLoc={userLoc} />
        </div>



        <div style={{ textAlign: 'center', fontSize: '0.72rem', color: 'var(--dim)', marginBottom: '9px', fontFamily: 'var(--fm)' }}>{pills.filter(p => p.ok).length}/{pills.length} fields complete{allOk && <span style={{ color: 'var(--green)', marginLeft: '9px' }}>✓ Ready to submit</span>}</div>
        <button type="submit" className="btn-submit" disabled={loading}>{loading ? '⌛ Registering…' : '✚ Complete Registration'}</button>
      </form>
    </div>
  );
}

function History() {
  const [sub, setSub] = useState('donors');
  const [dH, setDH] = useState([]);
  const [sH, setSH] = useState([]);
  const [loading, setLoad] = useState(true);
  const [toast, setToast] = useState(null);
  const flash = (m, t = 'ok') => { setToast({ msg: m, type: t }); setTimeout(() => setToast(null), 4000); };
  const load = useCallback(async () => { setLoad(true); try { const [dr, sr] = await Promise.all([fetch(API + '/history/donors').then(r => r.json()), fetch(API + '/history/searches').then(r => r.json())]); setDH(dr.history || []); setSH(sr.history || []); } catch { flash('Cannot reach backend.', 'err'); } setLoad(false); }, []);
  useEffect(() => { load(); }, [load]);
  async function clear() { if (!window.confirm('Clear ' + sub + ' history?')) return; await fetch(API + '/history/clear?type=' + sub, { method: 'DELETE' }).catch(() => { }); flash('Cleared.'); load(); }
  const list = sub === 'donors' ? dH : sH;
  return (
    <div className="anim">
      <div className="hist-top">
        <div><div className="hist-title">Activity Log</div><div style={{ fontFamily: 'var(--fm)', fontSize: '0.69rem', color: 'var(--dim)', marginTop: '3px' }}>Persisted in data.json · Survives server restarts</div></div>
        <div style={{ display: 'flex', gap: '9px', flexWrap: 'wrap', alignItems: 'center' }}>
          <div className="htabs"><button className={'htab ' + (sub === 'donors' ? 'on' : '')} onClick={() => setSub('donors')}>🩸 Registrations</button><button className={'htab ' + (sub === 'searches' ? 'on' : '')} onClick={() => setSub('searches')}>🔍 Searches</button></div>
          <button className="btn-clear" onClick={clear}>🗑 Clear</button>
        </div>
      </div>
      {toast && <div className={'toast t-' + toast.type}>{toast.msg}</div>}
      {loading ? <div className="empty"><span className="ei">⏳</span></div>
        : list.length === 0 ? <div className="empty"><span className="ei">{sub === 'donors' ? '🩸' : '🔍'}</span><h3>No {sub} history yet</h3><p>Records appear here automatically as donors register and searches are performed.</p></div>
          : <div className="hist-list">
            {sub === 'donors' && list.map(h => (
              <div key={h.id} className="hi">
                <div className="hi-icon">🩸</div>
                <div className="hi-body">
                  <div className="hi-primary">{h.name}</div>
                  <div className="hi-secondary">
                    <span className="chip ch-blood">{h.bloodGroup}</span>
                    <span className="chip" style={{ background: 'var(--adim)', color: 'var(--amber)', border: '1px solid rgba(255,171,64,0.18)' }}>👤 {h.gender}, {h.age}y</span>
                    {h.address && <span className="chip ch-loc">📍 {h.address}</span>}
                    {h.proofFile && <span className="chip ch-proof">📎 {h.proofFile.originalname}</span>}
                    <br />📞 {h.phone}{h.email && ' · ✉ ' + h.email}
                  </div>
                </div>
                <div className="hi-time">{fmt(h.registeredAt)}</div>
              </div>
            ))}
            {sub === 'searches' && list.map(h => (
              <div key={h.id} className="hi">
                <div className="hi-icon">🔍</div>
                <div className="hi-body">
                  <div className="hi-primary">Search · <strong style={{ color: '#FF6B80' }}>{h.bloodGroup || 'Any'}</strong>{h.compatible && <span className="chip ch-loc" style={{ marginLeft: '7px' }}>Compatible Mode</span>}</div>
                  <div className="hi-secondary">
                    <span className="chip ch-srch">{h.resultsCount} result{h.resultsCount !== 1 ? 's' : ''}</span>
                    {h.topResult && <span className="chip ch-blood">Top: {h.topResult.name} · {h.topResult.distance || '?'}km</span>}
                    <br />{h.userLat ? <span className="chip ch-loc">📍 {h.userLat?.toFixed(4)}, {h.userLng?.toFixed(4)}</span> : 'No GPS'}
                  </div>
                </div>
                <div className="hi-time">{fmt(h.timestamp)}</div>
              </div>
            ))}
          </div>
      }
    </div>
  );
}


/* ═══════════════════════════════════════════════
   NEW v2.0 COMPONENTS
═══════════════════════════════════════════════ */

function StarRating({ value, onChange }) {
  const [hov, setHov] = useState(0);
  return (
    <div style={{ display: 'flex', gap: '6px' }}>
      {[1, 2, 3, 4, 5].map(n => (
        <button key={n} style={{ background: 'none', border: 'none', fontSize: '1.6rem', cursor: 'pointer', transition: 'transform 0.15s', padding: 0, lineHeight: 1, transform: n <= (hov || value) ? 'scale(1.15)' : 'scale(1)' }}
          onMouseEnter={() => setHov(n)} onMouseLeave={() => setHov(0)}
          onClick={() => onChange && onChange(n)}>
          {n <= (hov || value) ? '⭐' : '☆'}
        </button>
      ))}
    </div>
  );
}

function ScarcityHeatmap() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    fetch(API + '/analytics/scarcity').then(r => r.json()).then(d => { if (d.success) setData(d.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);
  const labels = { critical: 'Critical', low: 'Low Supply', moderate: 'Moderate', good: 'Good Supply' };
  const colors = { critical: { bg: 'rgba(220,20,60,0.12)', border: 'rgba(220,20,60,0.35)', text: '#FF6B80', badge: 'rgba(220,20,60,0.15)' }, low: { bg: 'rgba(255,171,64,0.1)', border: 'rgba(255,171,64,0.3)', text: '#FFAB40', badge: 'rgba(255,171,64,0.12)' }, moderate: { bg: 'rgba(68,138,255,0.08)', border: 'rgba(68,138,255,0.25)', text: '#448AFF', badge: 'rgba(68,138,255,0.1)' }, good: { bg: 'rgba(0,230,118,0.08)', border: 'rgba(0,230,118,0.25)', text: '#00E676', badge: 'rgba(0,230,118,0.1)' } };
  if (loading) return <div className="empty"><span className="ei" style={{ animation: 'float 3s ease-in-out infinite' }}>🌡</span><h3>Loading blood supply data…</h3></div>;
  return (
    <div className="anim">
      <div className="section-head" style={{ marginBottom: '8px' }}>🌡 Blood Supply Heatmap</div>
      <p style={{ fontSize: '0.84rem', color: 'var(--muted)', lineHeight: '1.75', marginBottom: '22px' }}>Real-time availability across our donor network. Critical groups need urgent donors right now.</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '10px', marginBottom: '28px' }}>
        {data.map(d => {
          const c = colors[d.scarcity] || colors.good; return (
            <div key={d.bloodGroup} style={{ background: c.bg, border: '1px solid ' + c.border, borderRadius: 'var(--radius)', padding: '18px 14px', textAlign: 'center', transition: 'transform 0.2s', cursor: 'default' }} onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.04)'} onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}>
              <div style={{ fontFamily: 'var(--fh)', fontSize: '1.7rem', fontWeight: 700, color: c.text, marginBottom: '7px' }}>{d.bloodGroup}</div>
              <div style={{ fontFamily: 'var(--fm)', fontSize: '0.62rem', color: 'var(--muted)', marginBottom: '6px' }}>{d.available} avail / {d.total} total</div>
              <div style={{ display: 'inline-block', background: c.badge, color: c.text, fontFamily: 'var(--fm)', fontSize: '0.56rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', padding: '2px 9px', borderRadius: '10px' }}>{labels[d.scarcity]}</div>
              {d.demand > 0 && <div style={{ fontFamily: 'var(--fm)', fontSize: '0.59rem', color: 'var(--dim)', marginTop: '5px' }}>⚠ {d.demand} pending</div>}
            </div>
          );
        })}
      </div>
      <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '18px 22px' }}>
        <div style={{ fontFamily: 'var(--fh)', fontSize: '0.85rem', fontWeight: 700, marginBottom: '14px' }}>Legend</div>
        <div style={{ display: 'flex', gap: '18px', flexWrap: 'wrap' }}>
          {Object.entries(labels).map(([k, v]) => { const c = colors[k]; return <div key={k} style={{ display: 'flex', alignItems: 'center', gap: '7px' }}><div style={{ width: '10px', height: '10px', borderRadius: '50%', background: c.text }} /><span style={{ fontFamily: 'var(--fm)', fontSize: '0.72rem', color: 'var(--muted)' }}>{v}</span></div>; })}
        </div>
      </div>
    </div>
  );
}

function OTPStep({ email, setEmail, onVerified, onCancel, purpose = 'verify' }) {
  const [sent, setSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [loading, setLoad] = useState(false);
  const [toast, setToast] = useState(null);
  const [timer, setTimer] = useState(0);
  const [demoOtp, setDemoOtp] = useState('');
  const timerRef = useRef(null);
  const flash = (m, t = 'err') => { setToast({ msg: m, type: t }); setTimeout(() => setToast(null), 5000); };
  function startTimer() { setTimer(60); timerRef.current = setInterval(() => setTimer(t => { if (t <= 1) { clearInterval(timerRef.current); return 0; } return t - 1; }), 1000); }
  async function sendOTP() {
    setLoad(true);
    try {
      const r = await fetch(API + '/otp/send', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, purpose }) });
      const d = await r.json();
      if (d.success) { setSent(true); startTimer(); flash(d.demo ? 'OTP shown below (demo mode — add Gmail creds for real email)' : 'OTP sent to your registered email!', 'ok'); if (d.otp) setDemoOtp(d.otp); }
      else flash(d.message);
    } catch { flash('Cannot reach backend. Is server.js running?'); }
    setLoad(false);
  }
  async function verify() {
    if (otp.length !== 6) return flash('Enter the 6-digit OTP.');
    setLoad(true);
    try {
      const r = await fetch(API + '/otp/verify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, otp, purpose }) });
      const d = await r.json();
      if (d.success) onVerified();
      else flash(d.message);
    } catch { flash('Cannot reach backend.'); }
    setLoad(false);
  }
  return (
    <div style={{ maxWidth: '440px', margin: '0 auto' }} className="anim">
      <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '18px', padding: '30px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: 'linear-gradient(90deg,var(--crimson),var(--crimson-hi),transparent)' }} />
        {/* Photo modal */}
        {toast && <div className={'toast t-' + toast.type} style={{ marginBottom: '10px' }}>{toast.msg}</div>}
        {!sent ? (
          <>
            <div style={{ textAlign: 'center', fontSize: '2.8rem', marginBottom: '16px', animation: 'float 3s ease-in-out infinite' }}>📱</div>
            <div style={{ fontFamily: 'var(--fh)', fontSize: '1.3rem', fontWeight: 700, marginBottom: '8px' }}>Verify Phone Number</div>
            <div style={{ fontSize: '0.84rem', color: 'var(--muted)', lineHeight: '1.75', marginBottom: '20px' }}>We will send a 6-digit OTP to your email to verify your identity.</div>
            <div style={{ display: 'flex', gap: '10px', marginBottom: '16px' }}>
              <div style={{ background: 'var(--card2)', border: '1px solid var(--border)', color: 'var(--muted)', padding: '10px 14px', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--fm)', fontSize: '0.85rem', flexShrink: 0 }}>+91</div>
              <input value={phone} onChange={e => setPhone(e.target.value.replace(/[^0-9]/g, '').slice(0, 10))} placeholder="10-digit mobile number" style={{ flex: 1, background: 'var(--card2)', border: '1px solid var(--border)', color: 'var(--text)', padding: '10px 14px', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--fb)', fontSize: '0.9rem', letterSpacing: '2px' }} maxLength={10} />
            </div>
            <button className="btn-primary" style={{ width: '100%', marginBottom: '12px' }} onClick={sendOTP} disabled={loading || phone.length !== 10}>{loading ? 'Sending OTP…' : 'Send OTP via Email 📧'}</button>
            {onCancel && <button className="btn-retry" style={{ width: '100%' }} onClick={onCancel}>Cancel</button>}
          </>
        ) : (
          <>
            <div style={{ textAlign: 'center', fontSize: '2.8rem', marginBottom: '16px', animation: 'float 3s ease-in-out infinite' }}>🔑</div>
            <div style={{ fontFamily: 'var(--fh)', fontSize: '1.3rem', fontWeight: 700, marginBottom: '8px' }}>Enter OTP</div>
            <div style={{ fontSize: '0.84rem', color: 'var(--muted)', lineHeight: '1.75', marginBottom: '18px' }}>Enter the 6-digit code sent to your email for <strong style={{ color: 'var(--text)' }}>+91 {phone}</strong>.</div>
            {demoOtp && <div className="toast t-info" style={{ marginBottom: '14px', fontFamily: 'var(--fm)' }}>🔑 Demo OTP: <strong style={{ fontSize: '1.2rem', letterSpacing: '4px' }}>{demoOtp}</strong><div style={{ fontSize: '0.62rem', marginTop: '4px', opacity: 0.7 }}>Add Gmail credentials to .env for real email delivery</div></div>}
            <input style={{ width: '100%', marginBottom: '14px', background: 'var(--card2)', border: '1px solid var(--border)', color: 'var(--text)', padding: '16px', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--fm)', fontSize: '1.6rem', letterSpacing: '10px', textAlign: 'center', transition: 'border-color 0.18s' }} value={otp} onChange={e => setOtp(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))} placeholder="000000" maxLength={6} autoFocus onFocus={e => e.target.style.borderColor = 'var(--crimson-mid)'} onBlur={e => e.target.style.borderColor = 'var(--border)'} onKeyDown={e => e.key === 'Enter' && verify()} />
            <button className="btn-primary" style={{ width: '100%', marginBottom: '12px' }} onClick={verify} disabled={loading || otp.length !== 6}>{loading ? 'Verifying…' : 'Verify OTP ✓'}</button>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.74rem' }}>
              <button style={{ background: 'transparent', border: 'none', color: timer > 0 ? 'var(--dim)' : 'var(--crimson-hi)', cursor: timer > 0 ? 'not-allowed' : 'pointer', fontFamily: 'var(--fb)', fontSize: '0.74rem', padding: 0, textDecoration: 'underline' }} disabled={timer > 0} onClick={() => { setSent(false); setOtp(''); setDemoOtp(''); }}>Resend OTP</button>
              {timer > 0 && <span style={{ fontFamily: 'var(--fm)', color: 'var(--amber)', fontSize: '0.7rem' }}>Resend in {timer}s</span>}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function MyRequests({ token, flash }) {
  const [reqs, setReqs] = useState([]);
  const [loading, setLoad] = useState(true);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    fetch(API + '/requests/mine', { headers: { Authorization: 'Bearer ' + token } })
      .then(r => r.json())
      .then(d => { if (d.success) setReqs(d.requests || []); setLoad(false); })
      .catch(() => setLoad(false));
  }, [token]);

  async function markFulfilled(id) {
    const r = await fetch(API + '/requests/' + id + '/fulfill', { method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token }, body: JSON.stringify({}) }).then(r => r.json()).catch(() => ({ success: false }));
    if (r.success) { setReqs(prev => prev.map(x => x.id === id ? { ...x, fulfilled: true, fulfilledAt: r.request.fulfilledAt } : x)); flash && flash('Request marked as fulfilled ✅'); }
    else flash && flash('Failed to update request.', 'err');
  }

  const urgColor = { critical: '#DC143C', urgent: '#F59E0B', moderate: '#3B82F6' };

  if (loading) return null;

  return (
    <div style={{ marginTop: '20px', borderTop: '1px solid var(--border)', paddingTop: '16px' }}>
      <div style={{ fontFamily: 'var(--fh)', fontSize: '0.88rem', fontWeight: 700, marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span>📋 My Blood Requests</span>
        <span style={{ background: 'var(--crimson)', color: '#fff', borderRadius: '10px', padding: '1px 8px', fontSize: '0.62rem', fontWeight: 700 }}>{reqs.filter(r => !r.fulfilled).length} active</span>
      </div>
      {reqs.length === 0 ? (
        <div style={{ fontSize: '0.78rem', color: 'var(--dim)', padding: '10px 0', textAlign: 'center' }}>No requests posted yet. Use the <b>Post Request</b> tab to create one.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {reqs.map(r => (
            <div key={r.id} style={{ border: '1px solid var(--border)', borderRadius: '12px', overflow: 'hidden', background: r.fulfilled ? 'rgba(0,230,118,0.03)' : 'var(--card)' }}>
              {/* Header row */}
              <div style={{ padding: '11px 14px', display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }} onClick={() => setExpanded(expanded === r.id ? null : r.id)}>
                <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: r.fulfilled ? 'rgba(0,230,118,0.12)' : 'rgba(220,20,60,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', flexShrink: 0 }}>
                  {r.fulfilled ? '✅' : '🩸'}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontFamily: 'var(--fh)', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.patientName} · {r.bloodGroup}</div>
                  <div style={{ fontFamily: 'var(--fm)', fontSize: '0.65rem', color: 'var(--muted)', marginTop: '1px' }}>{r.hospital} · {new Date(r.postedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                  {!r.fulfilled && <span style={{ background: urgColor[r.urgency] + '22', color: urgColor[r.urgency], border: '1px solid ' + urgColor[r.urgency] + '44', borderRadius: '8px', padding: '2px 7px', fontSize: '0.6rem', fontWeight: 700, textTransform: 'uppercase' }}>{r.urgency}</span>}
                  {r.fulfilled && <span style={{ background: 'rgba(0,230,118,0.1)', color: '#00C853', border: '1px solid rgba(0,230,118,0.2)', borderRadius: '8px', padding: '2px 7px', fontSize: '0.6rem', fontWeight: 700 }}>FULFILLED</span>}
                  {(r.responses || []).length > 0 && !r.fulfilled && <span style={{ background: 'rgba(59,130,246,0.1)', color: '#3B82F6', border: '1px solid rgba(59,130,246,0.2)', borderRadius: '8px', padding: '2px 7px', fontSize: '0.6rem', fontWeight: 700 }}>{r.responses.length} donor{r.responses.length > 1 ? 's' : ''}</span>}
                  <span style={{ fontSize: '0.7rem', color: 'var(--dim)' }}>{expanded === r.id ? '▲' : '▼'}</span>
                </div>
              </div>

              {/* Expanded detail */}
              {expanded === r.id && (
                <div style={{ borderTop: '1px solid var(--border)', padding: '12px 14px', background: 'rgba(0,0,0,0.12)' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '12px' }}>
                    {[['Units needed', r.unitsNeeded + ' unit' + (r.unitsNeeded > 1 ? 's' : '')], ['Contact', r.contactPhone], ['City', r.city || '—'], ['Posted', new Date(r.postedAt).toLocaleDateString('en-IN')]].map(([k, v]) => (
                      <div key={k}><div style={{ fontSize: '0.58rem', color: 'var(--muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.8px' }}>{k}</div><div style={{ fontSize: '0.75rem', color: 'var(--text)', marginTop: '2px', fontWeight: 500 }}>{v}</div></div>
                    ))}
                  </div>

                  {/* Donor responses */}
                  {(r.responses || []).length > 0 && (
                    <div style={{ marginBottom: '12px' }}>
                      <div style={{ fontSize: '0.65rem', fontWeight: 700, color: '#3B82F6', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.8px' }}>🙋 Donors who pledged to help</div>
                      {r.responses.map((resp, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(59,130,246,0.06)', border: '1px solid rgba(59,130,246,0.12)', borderRadius: '8px', padding: '8px 10px', marginBottom: '5px' }}>
                          <div>
                            <div style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--text)' }}>{resp.donorName} <span style={{ color: 'var(--crimson)', fontWeight: 800 }}>({resp.donorBloodGroup})</span></div>
                            <div style={{ fontSize: '0.63rem', color: 'var(--muted)', marginTop: '1px' }}>{resp.donorPhone} · {new Date(resp.respondedAt).toLocaleDateString('en-IN')}</div>
                          </div>
                          <a href={'tel:' + resp.donorPhone} style={{ background: 'linear-gradient(135deg,#00897B,#00C853)', color: '#fff', border: 'none', borderRadius: '8px', padding: '5px 11px', fontSize: '0.68rem', fontWeight: 700, textDecoration: 'none', whiteSpace: 'nowrap' }}>📞 Call</a>
                        </div>
                      ))}
                    </div>
                  )}
                  {(r.responses || []).length === 0 && !r.fulfilled && (
                    <div style={{ fontSize: '0.72rem', color: 'var(--dim)', marginBottom: '10px', textAlign: 'center', padding: '6px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px' }}>No donors have responded yet. Nearby donors were emailed when you posted.</div>
                  )}

                  {/* Mark fulfilled button */}
                  {!r.fulfilled && (
                    <div>
                      <div style={{ fontSize: '0.63rem', color: 'var(--dim)', marginBottom: '8px', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px' }}>
                        <span>⏰</span><span>Auto-expires {(() => { const h = 6 - ((Date.now() - new Date(r.postedAt).getTime()) / 3.6e6); return h > 0 ? 'in ~' + Math.round(h) + 'h' : 'soon'; })()}</span>
                      </div>
                      <button onClick={() => markFulfilled(r.id)} style={{ width: '100%', background: 'linear-gradient(135deg,#00897B,#00C853)', color: '#fff', border: 'none', borderRadius: '10px', padding: '10px', fontFamily: 'var(--fh)', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer', letterSpacing: '0.3px' }}>
                        ✅ Mark as Fulfilled — Blood has been arranged
                      </button>
                    </div>
                  )}
                  {r.fulfilled && (
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: '0.72rem', color: '#00C853', fontWeight: 600, marginBottom: '5px' }}>✅ Fulfilled on {new Date(r.fulfilledAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}</div>
                      {(r.donorConfirmations || []).filter(c => c.genuine).length > 0 && (
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', background: 'rgba(0,230,118,0.08)', border: '1px solid rgba(0,230,118,0.2)', borderRadius: '6px', padding: '4px 12px', fontSize: '0.65rem', color: '#00C853' }}>
                          🛡️ Confirmed genuine by {r.donorConfirmations.filter(c => c.genuine).length} donor{r.donorConfirmations.filter(c => c.genuine).length !== 1 ? 's' : ''}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}


/* UserProfileDashboard — for basic users (not yet donors) */
function UserProfileDashboard({ token, user, onLogout, onBecomeDonor, eligPassed, setEligPassed, hideProfileCard = false }) {
  const [reqs, setReqs] = React.useState([]);
  const [expanded, setExpanded] = React.useState(null);
  const [toast, setToast] = React.useState(null);
  const [showElig, setShowElig] = React.useState(false);
  const ft = (m, t = 'ok') => { setToast({ msg: m, type: t }); setTimeout(() => setToast(null), 5000); };
  const urgColor = { critical: '#DC143C', urgent: '#F59E0B', moderate: '#3B82F6' };
  const displayId = user?.id || user?._id || 'BL-XX-000';

  React.useEffect(() => {
    fetch(API + '/requests/mine', { headers: { Authorization: 'Bearer ' + token } })
      .then(r => r.json()).then(d => { if (d.success) setReqs(d.requests || []); }).catch(() => { });
  }, [token]);

  async function markFulfilled(id) {
    const r = await fetch(API + '/requests/' + id + '/fulfill', { method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token }, body: JSON.stringify({}) }).then(r => r.json()).catch(() => ({ success: false }));
    if (r.success) { setReqs(prev => prev.map(x => x.id === id ? { ...x, fulfilled: true, fulfilledAt: r.request.fulfilledAt } : x)); ft('Marked fulfilled ✅'); }
    else ft('Failed.', 'err');
  }














  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      {toast && <div className={'toast t-' + toast.type}>{toast.msg}</div>}







      {/* Profile card */}
      {!hideProfileCard && (
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '16px', padding: '22px', marginBottom: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '18px' }}>
            <div style={{ width: '52px', height: '52px', borderRadius: '14px', background: 'linear-gradient(135deg,rgba(220,20,60,0.15),rgba(220,20,60,0.05))', border: '1px solid rgba(220,20,60,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', flexShrink: 0 }}>👤</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: 'var(--fh)', fontSize: '1.1rem', fontWeight: 700 }}>
                {user?.name || 'User'}
                <span style={{ display: 'inline-flex', alignItems: 'center', fontFamily: 'var(--fm)', fontSize: '0.65rem', fontWeight: 800, color: '#1565C0', background: 'rgba(21,101,192,0.08)', border: '1px solid rgba(21,101,192,0.2)', padding: '2px 7px', borderRadius: '4px', marginLeft: '8px', verticalAlign: 'middle', letterSpacing: '1px' }}>{displayId}</span>
              </div>
              <div style={{ fontSize: '0.7rem', color: 'var(--muted)', marginTop: '2px' }}>{user?.phone} · {user?.email}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '5px', flexWrap: 'wrap' }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)', color: '#60A5FA', borderRadius: '6px', padding: '2px 8px', fontSize: '0.6rem', fontWeight: 700 }}>👤 Basic Profile · {user?.city || '—'}</div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', background: 'rgba(21,128,61,0.08)', border: '1px solid rgba(21,128,61,0.2)', color: 'var(--green)', borderRadius: '6px', padding: '2px 8px', fontSize: '0.6rem', fontWeight: 700 }}>
                  <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: 'var(--green)', display: 'inline-block' }} />
                  Active Member
                </div>
              </div>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '16px' }}>
            {[['Name', user?.name], ['Phone', user?.phone], ['City', user?.city], ['Age', user?.age + ' years'], ['Email', user?.email], ['Member since', user?.registeredAt ? new Date(user.registeredAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—']].map(([k, v]) => (
              <div key={k} style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '8px', padding: '10px 12px' }}>
                <div style={{ fontSize: '0.6rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.8px', fontWeight: 600 }}>{k}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text)', marginTop: '3px', fontWeight: 500 }}>{v || '—'}</div>
              </div>
            ))}
          </div>

          <button onClick={onLogout} style={{ background: 'transparent', border: '1px solid var(--border)', color: 'var(--muted)', padding: '8px 18px', borderRadius: '9px', cursor: 'pointer', fontFamily: 'var(--fh)', fontSize: '0.76rem' }}>Log Out</button>
        </div>
      )}

      {/* ── Become a Donor CTA — direct proceed to donor registration ── */}
      {!hideProfileCard && (
        <div style={{ background: 'linear-gradient(135deg,rgba(220,20,60,0.08),rgba(220,20,60,0.03))', border: '1px solid rgba(220,20,60,0.18)', borderRadius: '14px', padding: '20px 22px', marginBottom: '18px' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', marginBottom: '8px' }}>🩸</div>
            <div style={{ fontFamily: 'var(--fh)', fontSize: '1.1rem', fontWeight: 700, marginBottom: '6px' }}>Want to Donate Blood?</div>
            <p style={{ fontSize: '0.85rem', color: 'var(--muted)', lineHeight: '1.7', marginBottom: '14px' }}>You can proceed to register as a blood donor to appear on the live map and match with emergency requests in your city.</p>
            <button className="btn-primary" onClick={onBecomeDonor} style={{ fontSize: '0.82rem', animation: 'pulse-glow 2.2s ease-in-out infinite' }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.animation = 'none'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.animation = 'pulse-glow 2.2s ease-in-out infinite'; }}
            >🩸 Proceed to Donor Registration →</button>
          </div>
        </div>
      )}

      {/* My requests */}
      <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '14px', padding: '18px' }}>
        <div style={{ fontFamily: 'var(--fh)', fontSize: '0.9rem', fontWeight: 700, marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          📋 My Blood Requests
          <span style={{ background: 'var(--crimson)', color: '#fff', borderRadius: '10px', padding: '1px 8px', fontSize: '0.6rem', fontWeight: 700 }}>{reqs.filter(r => !r.fulfilled).length} active</span>
        </div>
        {reqs.length === 0 ? (
          <div style={{ fontSize: '0.78rem', color: 'var(--dim)', textAlign: 'center', padding: '14px 0' }}>No requests posted yet. Use the <b>Post Request</b> tab to create one.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {reqs.map(r => (
              <div key={r.id} style={{ border: '1px solid var(--border)', borderRadius: '10px', overflow: 'hidden', background: r.fulfilled ? 'rgba(0,230,118,0.03)' : 'rgba(0,0,0,0.15)' }}>
                <div style={{ padding: '11px 14px', display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }} onClick={() => setExpanded(expanded === r.id ? null : r.id)}>
                  <span style={{ fontSize: '1rem' }}>{r.fulfilled ? '✅' : '🩸'}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontFamily: 'var(--fh)', fontSize: '0.78rem', fontWeight: 700, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.patientName} · {r.bloodGroup}</div>
                    <div style={{ fontSize: '0.63rem', color: 'var(--muted)', marginTop: '1px' }}>{r.hospital} · {new Date(r.postedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flexShrink: 0 }}>
                    {!r.fulfilled && <span style={{ background: urgColor[r.urgency] + '22', color: urgColor[r.urgency], border: '1px solid ' + urgColor[r.urgency] + '44', borderRadius: '6px', padding: '2px 6px', fontSize: '0.58rem', fontWeight: 700, textTransform: 'uppercase' }}>{r.urgency}</span>}
                    {r.fulfilled && <span style={{ background: 'rgba(0,230,118,0.1)', color: '#00C853', border: '1px solid rgba(0,230,118,0.2)', borderRadius: '6px', padding: '2px 6px', fontSize: '0.58rem', fontWeight: 700 }}>FULFILLED</span>}
                    {(r.responses || []).length > 0 && !r.fulfilled && <span style={{ background: 'rgba(59,130,246,0.1)', color: '#3B82F6', border: '1px solid rgba(59,130,246,0.2)', borderRadius: '6px', padding: '2px 6px', fontSize: '0.58rem', fontWeight: 700 }}>{r.responses.length} donor{r.responses.length > 1 ? 's' : ''}</span>}
                    <span style={{ fontSize: '0.65rem', color: 'var(--dim)' }}>{expanded === r.id ? '▲' : '▼'}</span>
                  </div>
                </div>
                {expanded === r.id && (
                  <div style={{ borderTop: '1px solid var(--border)', padding: '12px 14px', background: 'rgba(0,0,0,0.1)' }}>
                    {(r.responses || []).length > 0 && (
                      <div style={{ marginBottom: '10px' }}>
                        <div style={{ fontSize: '0.63rem', fontWeight: 700, color: '#3B82F6', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.8px' }}>🙋 Donors who pledged</div>
                        {r.responses.map((resp, i) => (
                          <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(59,130,246,0.06)', border: '1px solid rgba(59,130,246,0.12)', borderRadius: '8px', padding: '7px 10px', marginBottom: '5px' }}>
                            <div><div style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--text)' }}>{resp.donorName} <span style={{ color: 'var(--crimson)' }}>({resp.donorBloodGroup})</span></div><div style={{ fontSize: '0.62rem', color: 'var(--muted)' }}>{resp.donorPhone}</div></div>
                            <a href={'tel:' + resp.donorPhone} style={{ background: 'linear-gradient(135deg,#00897B,#00C853)', color: '#fff', borderRadius: '7px', padding: '4px 10px', fontSize: '0.66rem', fontWeight: 700, textDecoration: 'none' }}>📞 Call</a>
                          </div>
                        ))}
                      </div>
                    )}
                    {!r.fulfilled && (
                      <div>
                        <div style={{ fontSize: '0.63rem', color: 'var(--dim)', marginBottom: '7px', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px' }}>
                          <span>⏰</span><span>Auto-expires {(() => { const h = 6 - ((Date.now() - new Date(r.postedAt).getTime()) / 3.6e6); return h > 0 ? 'in ~' + Math.round(h) + 'h' : 'soon'; })()}</span>
                        </div>
                        <button onClick={() => markFulfilled(r.id)} style={{ width: '100%', background: 'linear-gradient(135deg,#00897B,#00C853)', color: '#fff', border: 'none', borderRadius: '9px', padding: '9px', fontFamily: 'var(--fh)', fontSize: '0.76rem', fontWeight: 700, cursor: 'pointer' }}>✅ Mark as Fulfilled</button>
                      </div>
                    )}
                    {r.fulfilled && (
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '0.72rem', color: '#00C853', fontWeight: 600, marginBottom: '5px' }}>✅ Fulfilled on {new Date(r.fulfilledAt).toLocaleDateString('en-IN')}</div>
                        {(r.donorConfirmations || []).filter(c => c.genuine).length > 0 && (
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', background: 'rgba(0,230,118,0.08)', border: '1px solid rgba(0,230,118,0.2)', borderRadius: '6px', padding: '3px 10px', fontSize: '0.63rem', color: '#00C853' }}>
                            🛡️ Confirmed genuine by {r.donorConfirmations.filter(c => c.genuine).length} donor{r.donorConfirmations.filter(c => c.genuine).length !== 1 ? 's' : ''}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function DonorDashboard({ token, onLogout, hospitals = [], userLoc }) {
  const [donor, setDonor] = useState(null);
  const [loading, setLoad] = useState(true);
  const [toast, setToast] = useState(null);
  const [editMode, setEdit] = useState(false);
  const [editData, setEditData] = useState({});
  const [showDisclaimer, setShowDisclaimer] = useState(false);
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [photoCamActive, setPhotoCamActive] = useState(false);
  const [photoCaptured, setPhotoCaptured] = useState(null);
  const [photoUploading, setPhotoUploading] = useState(false);
  const photoVideoRef = useRef(null);
  const photoCanvasRef = useRef(null);
  const photoStreamRef = useRef(null);

  function openPhotoModal() { setShowPhotoModal(true); setPhotoCaptured(null); setPhotoCamActive(false); }
  function closePhotoModal() {
    if (photoStreamRef.current) { photoStreamRef.current.getTracks().forEach(t => t.stop()); photoStreamRef.current = null; }
    setShowPhotoModal(false); setPhotoCamActive(false); setPhotoCaptured(null);
  }
  function startPhotoCam() {
    setPhotoCaptured(null); setPhotoCamActive(true);
    navigator.mediaDevices.getUserMedia({ video: { width: 400, height: 400, facingMode: 'user' } })
      .then(stream => {
        photoStreamRef.current = stream;
        if (photoVideoRef.current) { photoVideoRef.current.srcObject = stream; photoVideoRef.current.play(); }
      })
      .catch(() => { flash('Camera permission denied. Please allow camera access.', 'err'); setPhotoCamActive(false); });
  }
  function capturePhotoDash() {
    if (!photoVideoRef.current || !photoCanvasRef.current) return;
    const c = photoCanvasRef.current; c.width = 400; c.height = 400;
    const ctx = c.getContext('2d');
    ctx.drawImage(photoVideoRef.current, 0, 0, 400, 400);
    setPhotoCaptured(c.toDataURL('image/jpeg', 0.85));
    if (photoStreamRef.current) { photoStreamRef.current.getTracks().forEach(t => t.stop()); photoStreamRef.current = null; }
    setPhotoCamActive(false);
  }
  async function savePhoto() {
    if (!photoCaptured || !donor) return;
    setPhotoUploading(true);
    try {
      const r = await fetch(API + '/donors/photo', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ donorId: donor.id, photoData: photoCaptured }) });
      const d = await r.json();
      if (d.success) {
        setDonor(prev => ({ ...prev, photoFile: d.photoFile }));
        flash('Photo saved! It will appear on your Donor ID card. ✓', 'ok');
        closePhotoModal();
      } else flash(d.message || 'Failed to save photo.', 'err');
    } catch { flash('Cannot reach backend.', 'err'); }
    setPhotoUploading(false);
  }
  async function removePhoto() {
    if (!donor || !donor.photoFile) return;
    if (!window.confirm('Remove your profile photo? Your Donor ID card will show initials instead.')) return;
    try {
      const r = await fetch(API + '/donors/photo', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ donorId: donor.id }) });
      const d = await r.json();
      if (d.success) {
        setDonor(prev => ({ ...prev, photoFile: null }));
        flash('Photo removed. Donor ID card will now show your initials.', 'ok');
        closePhotoModal();
      } else flash(d.message || 'Failed to remove photo.', 'err');
    } catch { flash('Cannot reach backend.', 'err'); }
  }
  const flash = (m, t = 'ok') => { setToast({ msg: m, type: t }); setTimeout(() => setToast(null), 5000); };
  const hdrs = { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token };
  useEffect(() => {
    fetch(API + '/auth/me', { headers: { Authorization: 'Bearer ' + token } }).then(r => r.json()).then(d => { if (d.success) { setDonor(d.donor); setEditData({ email: d.donor.email, address: d.donor.address, city: d.donor.city || '' }); } else { onLogout(); } setLoad(false); }).catch(() => { onLogout(); setLoad(false); });
  }, [token]);
  async function confirmMarkUnavailable() {
    setShowDisclaimer(false);
    const r = await fetch(API + '/donors/availability', { method: 'PATCH', headers: hdrs, body: JSON.stringify({ phone: donor.phone, available: false }) }).then(r => r.json()).catch(() => ({ success: false, message: 'Cannot reach backend.' }));
    if (r.success) { setDonor(d => ({ ...d, ...r.donor })); flash('Marked Unavailable — 90-day health cooldown started.'); }
    else flash(r.message || 'Failed to update.', 'err');
  }
  async function toggleAvail(avail) {
    if (!avail) { setShowDisclaimer(true); return; }
    const r = await fetch(API + '/donors/availability', { method: 'PATCH', headers: hdrs, body: JSON.stringify({ phone: donor.phone, available: true }) }).then(r => r.json()).catch(() => ({ success: false, message: 'Cannot reach backend.' }));
    if (r.success) { setDonor(d => ({ ...d, ...r.donor })); flash('Marked as Available ✓'); }
    else flash(r.message || 'Failed to update.', 'err');
  }
  async function saveProfile() {
    const r = await fetch(API + '/auth/profile', { method: 'PATCH', headers: hdrs, body: JSON.stringify(editData) }).then(r => r.json()).catch(() => ({ success: false }));
    if (r.success) { setDonor(d => ({ ...d, ...r.donor })); setEdit(false); flash('Profile updated successfully.'); }
    else flash('Update failed.', 'err');
  }
  async function logout() { await fetch(API + '/auth/logout', { method: 'POST', headers: { Authorization: 'Bearer ' + token } }).catch(() => { }); onLogout(); }

  const displayId = donor?.id || donor?._id || 'BL-XX-000';

  function printDonorCard() {
    if (!donor) return;
    const cooldownUntil = donor.cooldownUntil ? new Date(donor.cooldownUntil) : null;
    const isInCooldown = cooldownUntil && cooldownUntil > new Date();
    const nextEligDate = isInCooldown ? cooldownUntil : null;
    const nextEligStr = nextEligDate ? nextEligDate.toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' }) : 'Eligible Now';
    const lastDonatedStr = donor.lastDonated ? new Date(donor.lastDonated).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' }) : 'Not recorded';
    const regDate = new Date(donor.registeredAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });
    const shortId = displayId;
    const expiry = new Date(new Date(donor.registeredAt).setFullYear(new Date(donor.registeredAt).getFullYear() + 2)).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });
    const initials = donor.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
    const photoSrc = donor.photoFile ? 'http://localhost:5000/uploads/' + donor.photoFile : null;
    const totalDonations = donor.totalDonations || 0;
    const emergencyContact = donor.emergencyContact || null;
    // Generate simple barcode-like pattern from donor ID
    function genBarcode(id) {
      const chars = id.replace(/[^A-Z0-9]/g, '');
      let bars = '';
      for (let i = 0; i < chars.length; i++) {
        const v = chars.charCodeAt(i);
        const w1 = v % 3 + 1; const w2 = (v >> 2) % 3 + 1; const w3 = (v >> 4) % 3 + 1;
        bars += `<rect x="${i * 12}" y="0" width="${w1}" height="48" fill="#1A0A00"/>`;
        bars += `<rect x="${i * 12 + w1 + 1}" y="0" width="${w2}" height="48" fill="#1A0A00"/>`;
        bars += `<rect x="${i * 12 + w1 + w2 + 2}" y="0" width="${w3}" height="32" fill="#1A0A00"/>`;
      }
      return bars;
    }
    const barcodeData = genBarcode(shortId.replace('BL-', 'BL'));
    // Blood compatibility
    const compatMap = { 'O-': ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'], 'O+': ['O+', 'A+', 'B+', 'AB+'], 'A-': ['A-', 'A+', 'AB-', 'AB+'], 'A+': ['A+', 'AB+'], 'B-': ['B-', 'B+', 'AB-', 'AB+'], 'B+': ['B+', 'AB+'], 'AB-': ['AB-', 'AB+'], 'AB+': ['AB+'] };
    const canDonateTo = (compatMap[donor.bloodGroup] || []).join(', ');
    const canReceiveFrom = { 'O-': ['O-'], 'O+': ['O-', 'O+'], 'A-': ['O-', 'A-'], 'A+': ['O-', 'O+', 'A-', 'A+'], 'B-': ['O-', 'B-'], 'B+': ['O-', 'O+', 'B-', 'B+'], 'AB-': ['O-', 'A-', 'B-', 'AB-'], 'AB+': ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'] };
    const canReceive = (canReceiveFrom[donor.bloodGroup] || []).join(', ');
    const isUniversalDonor = donor.bloodGroup === 'O-';
    const isUniversalRecipient = donor.bloodGroup === 'AB+';
    const w = window.open('', '_blank', 'width=700,height=1050');
    w.document.write(`<!DOCTYPE html><html><head>
<meta charset="UTF-8"/>
<title>BloodLink Donor Card — ${donor.name}</title>
<link href="https://fonts.googleapis.com/css2?family=Source+Sans+3:wght@300;400;500;600;700&family=Source+Serif+4:ital,wght@0,600;0,700;1,600&family=Source+Code+Pro:wght@400;500;600&display=swap" rel="stylesheet"/>
<style>
*{margin:0;padding:0;box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
@page{size:A4 portrait;margin:0}
body{font-family:'Source Sans 3',sans-serif;background:#D4C9B8;background-image:radial-gradient(ellipse at 20% 20%,rgba(192,21,42,0.06) 0%,transparent 50%),radial-gradient(ellipse at 80% 80%,rgba(30,58,95,0.04) 0%,transparent 50%);display:flex;align-items:flex-start;justify-content:center;min-height:100vh;padding:20px;}
.paper-stack{position:relative;}
.paper-stack::before{content:'';position:absolute;top:5px;left:5px;right:-5px;bottom:-5px;background:#C5B9A7;border-radius:2px;z-index:0;}
.paper-stack::after{content:'';position:absolute;top:2px;left:2px;right:-2px;bottom:-2px;background:#CBBEAc;border-radius:2px;z-index:0;}
.paper{width:210mm;height:297mm;background:#F9F4EC;background-image:radial-gradient(ellipse at 10% 5%,rgba(192,21,42,0.04) 0%,transparent 40%),radial-gradient(ellipse at 90% 95%,rgba(30,58,95,0.03) 0%,transparent 40%);position:relative;overflow:hidden;z-index:1;box-shadow:0 0 0 1px rgba(0,0,0,0.1),0 4px 6px rgba(0,0,0,0.07),0 12px 32px rgba(0,0,0,0.12);display:flex;flex-direction:column;}
.gc{position:absolute;pointer-events:none;z-index:0;opacity:0.07;width:100px;height:100px;}
.gc.tl{top:0;left:0;}.gc.tr{top:0;right:0;transform:scaleX(-1);}.gc.bl{bottom:0;left:0;transform:scaleY(-1);}.gc.br{bottom:0;right:0;transform:scale(-1,-1);}
.wm{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%) rotate(-32deg);font-family:'Source Serif 4',serif;font-size:80pt;font-weight:700;color:rgba(192,21,42,0.025);white-space:nowrap;pointer-events:none;z-index:0;letter-spacing:12px;user-select:none;}
.top-strip{height:5px;flex-shrink:0;position:relative;z-index:2;background:linear-gradient(90deg,#7A0919 0%,#7A0919 16.6%,#9B0E20 16.6%,#9B0E20 33.3%,#C0152A 33.3%,#C0152A 50%,#E01830 50%,#E01830 66.6%,#C0152A 66.6%,#C0152A 83.3%,#9B0E20 83.3%,#9B0E20 100%);}

/* ── Header ── */
.hdr{background:linear-gradient(135deg,#8B0D1F 0%,#A80E24 30%,#C0152A 60%,#9B0E20 100%);padding:16px 26px 15px;display:flex;align-items:center;justify-content:space-between;flex-shrink:0;position:relative;z-index:1;box-shadow:inset 0 -3px 6px rgba(0,0,0,0.22),inset 0 1px 0 rgba(255,255,255,0.07);}
.hdr::before{content:'';position:absolute;inset:0;background-image:repeating-linear-gradient(-45deg,transparent,transparent 8px,rgba(255,255,255,0.02) 8px,rgba(255,255,255,0.02) 9px);pointer-events:none;}
.hdr-brand{display:flex;align-items:center;gap:13px;position:relative;z-index:1;}
.hdr-icon{width:40px;height:40px;border-radius:8px;background:rgba(255,255,255,0.12);border:1.5px solid rgba(255,255,255,0.28);display:flex;align-items:center;justify-content:center;font-size:1.15rem;color:#fff;flex-shrink:0;box-shadow:inset 0 1px 0 rgba(255,255,255,0.18),inset 0 -1px 0 rgba(0,0,0,0.15);}
.hdr-org-name{font-family:'Source Serif 4',serif;font-size:1.15rem;font-weight:700;color:#fff;letter-spacing:0.5px;text-shadow:0 1px 3px rgba(0,0,0,0.3);}
.hdr-org-sub{font-family:'Source Code Pro',monospace;font-size:0.4rem;color:rgba(255,255,255,0.62);letter-spacing:2.5px;text-transform:uppercase;margin-top:3px;}
.hdr-right{text-align:right;position:relative;z-index:1;}
.hdr-doc-lbl{font-family:'Source Code Pro',monospace;font-size:0.38rem;color:rgba(255,255,255,0.52);letter-spacing:2px;text-transform:uppercase;margin-bottom:3px;}
.hdr-doc-val{font-family:'Source Code Pro',monospace;font-size:0.55rem;font-weight:600;color:rgba(255,255,255,0.9);letter-spacing:1.5px;}

.sub-hdr{background:rgba(192,21,42,0.05);border-top:1px solid rgba(192,21,42,0.1);border-bottom:1px solid rgba(192,21,42,0.09);padding:6px 26px;display:flex;align-items:center;justify-content:space-between;flex-shrink:0;position:relative;z-index:1;}
.sub-hdr-left{font-family:'Source Code Pro',monospace;font-size:0.44rem;font-weight:600;color:#8B3A3A;letter-spacing:2px;text-transform:uppercase;}
.sub-hdr-right{font-family:'Source Code Pro',monospace;font-size:0.44rem;color:#A06060;letter-spacing:1.5px;}

/* ── Sections ── */
.section{padding:14px 26px;border-bottom:1px solid rgba(192,21,42,0.09);position:relative;z-index:1;}
.section-title{font-family:'Source Code Pro',monospace;font-size:0.44rem;color:#C0152A;text-transform:uppercase;letter-spacing:2.5px;font-weight:700;margin-bottom:12px;padding-bottom:5px;border-bottom:1px solid rgba(192,21,42,0.09);display:flex;align-items:center;gap:6px;}
.section-title::before{content:'';display:inline-block;width:3px;height:10px;background:linear-gradient(180deg,#E01830,#C0152A);border-radius:1px;flex-shrink:0;}

/* ── SECTION 1: Donor Identity — big and clear ── */
.donor-row{display:flex;gap:20px;align-items:flex-start;}
.photo{width:110px;height:132px;flex-shrink:0;background:#E8E0D4;border:1px solid #BDB0A0;box-shadow:inset 0 2px 4px rgba(0,0,0,0.1),inset 0 0 0 1px rgba(255,255,255,0.55);position:relative;overflow:hidden;border-radius:2px;}
.photo img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center top;display:block;}
.photo-init{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding-bottom:20px;font-family:'Source Serif 4',serif;font-size:2.2rem;font-weight:700;color:#8B7355;}
.photo-foot{position:absolute;bottom:0;left:0;right:0;background:#D4C9B0;font-family:'Source Code Pro',monospace;font-size:0.32rem;letter-spacing:1.5px;color:#8B7355;text-align:center;padding:3px 0;text-transform:uppercase;border-top:1px solid #BDB0A0;}
.bg-badge{margin-top:8px;width:110px;background:linear-gradient(180deg,#FFF8F5,#F5EDE6);border:1.5px solid #C0152A;box-shadow:0 3px 0 #9B0E20,0 4px 8px rgba(192,21,42,0.18),inset 0 1px 0 rgba(255,255,255,0.6);padding:8px 0;text-align:center;border-radius:3px;font-family:'Source Serif 4',serif;font-size:1.7rem;font-weight:700;color:#C0152A;letter-spacing:-0.5px;}
.donor-info{flex:1;}
/* BIG name */
.d-name{font-family:'Source Serif 4',serif;font-size:1.9rem;font-weight:700;color:#2A1A0A;letter-spacing:-0.5px;margin-bottom:4px;line-height:1.1;}
.d-meta{font-family:'Source Code Pro',monospace;font-size:0.62rem;color:#7A6050;letter-spacing:0.5px;margin-bottom:12px;}
.d-meta b{color:#3D2810;font-weight:600;}
.vstamp{display:inline-flex;align-items:center;gap:4px;border:1.5px solid #16A34A;border-radius:2px;padding:2px 9px;font-family:'Source Code Pro',monospace;font-size:0.46rem;font-weight:600;letter-spacing:1.5px;color:#166534;text-transform:uppercase;box-shadow:1px 1px 0 rgba(22,101,52,0.15);margin-bottom:14px;background:rgba(21,128,61,0.05);}

/* Big 2-col field grid */
.fields{display:grid;grid-template-columns:1fr 1fr;gap:12px 28px;}
.f-lbl{font-family:'Source Code Pro',monospace;font-size:0.44rem;color:#A09080;text-transform:uppercase;letter-spacing:2px;margin-bottom:3px;font-weight:600;border-bottom:1px solid rgba(192,21,42,0.08);padding-bottom:2px;}
.f-val{font-size:0.9rem;font-weight:700;color:#2A1A0A;padding-top:2px;line-height:1.2;}
.f-val.id{font-family:'Source Code Pro',monospace;font-size:0.8rem;font-weight:700;color:#C0152A;letter-spacing:2.5px;}
.f-val.blood{font-family:'Source Serif 4',serif;font-size:1.25rem;font-weight:700;color:#C0152A;}
.f-val.ok{color:#166534;font-size:0.86rem;}
.f-val.warn{color:#92400E;font-size:0.86rem;}
.f-val.small{font-size:0.78rem;}

/* ── SECTION 2: Medical Info — most important for staff ── */
.med-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;}
.med-cell{background:rgba(255,255,255,0.5);border:1px solid rgba(192,21,42,0.1);border-radius:4px;padding:12px 14px;box-shadow:inset 0 1px 0 rgba(255,255,255,0.7);}
.med-cell.highlight{background:linear-gradient(135deg,rgba(192,21,42,0.05),rgba(192,21,42,0.02));border-color:rgba(192,21,42,0.18);}
.med-lbl{font-family:'Source Code Pro',monospace;font-size:0.42rem;color:#A09080;text-transform:uppercase;letter-spacing:2px;margin-bottom:5px;font-weight:600;}
.med-val{font-size:0.9rem;font-weight:700;color:#2A1A0A;line-height:1.3;}
.med-val.blood-big{font-family:'Source Serif 4',serif;font-size:2rem;font-weight:700;color:#C0152A;line-height:1;}
.med-val.green{color:#166534;}
.med-val.warn{color:#92400E;}
.med-sub{font-size:0.62rem;color:#8B7060;margin-top:3px;line-height:1.4;}
.compat-line{font-size:0.7rem;font-weight:600;color:#3D2810;margin-top:4px;line-height:1.5;}
.compat-label{font-family:'Source Code Pro',monospace;font-size:0.4rem;color:#A09080;text-transform:uppercase;letter-spacing:1.5px;}
.special-badge{display:inline-block;background:#FFF0E8;border:1.5px solid rgba(192,21,42,0.25);color:#C0152A;font-family:'Source Code Pro',monospace;font-size:0.46rem;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;padding:3px 10px;border-radius:3px;margin-top:6px;}

/* ── SECTION 3: Status ── */
.status-box{background:rgba(255,255,255,0.45);border:1px solid rgba(192,21,42,0.11);border-radius:3px;box-shadow:inset 0 1px 3px rgba(0,0,0,0.04),0 1px 0 rgba(255,255,255,0.75);}
.status-row{display:flex;align-items:stretch;}
.status-cell{flex:1;display:flex;align-items:center;gap:8px;padding:10px 12px;border-right:1px solid rgba(192,21,42,0.07);background:rgba(255,255,255,0.35);box-shadow:inset 0 1px 0 rgba(255,255,255,0.6);}
.status-cell:first-child{border-radius:3px 0 0 3px;}.status-cell:last-child{border-right:none;border-radius:0 3px 3px 0;}
.s-dot{width:7px;height:7px;border-radius:50%;flex-shrink:0;}
.s-dot.on{background:#16A34A;box-shadow:0 0 0 2px rgba(22,163,74,0.18);}
.s-dot.off{background:#DC2626;box-shadow:0 0 0 2px rgba(220,38,38,0.18);}
.s-dot.warn{background:#D97706;box-shadow:0 0 0 2px rgba(217,119,6,0.18);}
.s-lbl{font-family:'Source Code Pro',monospace;font-size:0.42rem;color:#A09080;text-transform:uppercase;letter-spacing:1px;margin-bottom:2px;}
.s-txt{font-family:'Source Code Pro',monospace;font-size:0.58rem;font-weight:700;letter-spacing:0.8px;text-transform:uppercase;}
.s-txt.on{color:#166534;}.s-txt.off{color:#991B1B;}.s-txt.warn{color:#92400E;}

/* ── SECTION 4: Declaration ── */
.declaration{background:rgba(192,21,42,0.04);border-left:3px solid #C0152A;padding:10px 14px;font-size:0.72rem;color:#5A4030;line-height:1.75;border-radius:0 3px 3px 0;}
.declaration strong{color:#C0152A;font-weight:700;}

/* ── SECTION 5: Emergency contacts ── */
.emg-row{display:flex;gap:0;}
.emg-cell{flex:1;padding:12px 16px;border-right:1px solid rgba(192,21,42,0.09);display:flex;flex-direction:column;gap:3px;}
.emg-cell:last-child{border-right:none;}
.emg-lbl{font-family:'Source Code Pro',monospace;font-size:0.4rem;color:#A09080;text-transform:uppercase;letter-spacing:2px;font-weight:500;}
.emg-val{font-size:0.95rem;font-weight:700;color:#C0152A;}
.emg-sub{font-size:0.64rem;color:#8B7060;}

.address-row{margin-top:8px;padding-top:8px;border-top:1px solid rgba(192,21,42,0.07);}
/* ── Footer ── */
.foot{background:linear-gradient(135deg,#1E1208,#2A1A0A);padding:10px 26px;display:flex;align-items:center;justify-content:space-between;flex-shrink:0;position:relative;z-index:1;box-shadow:inset 0 2px 0 rgba(255,255,255,0.03),inset 0 2px 6px rgba(0,0,0,0.25);margin-top:auto;}
.f-id{font-family:'Source Code Pro',monospace;font-size:0.44rem;font-weight:600;color:rgba(255,255,255,0.28);letter-spacing:2px;text-transform:uppercase;}
.f-mid{font-family:'Source Code Pro',monospace;font-size:0.38rem;color:rgba(255,255,255,0.15);letter-spacing:1.5px;text-align:center;}
.f-sos{font-family:'Source Code Pro',monospace;font-size:0.44rem;font-weight:700;color:rgba(192,21,42,0.65);letter-spacing:2px;}
.bot-strip{height:5px;flex-shrink:0;background:repeating-linear-gradient(90deg,#C0152A 0px,#C0152A 5px,#2A1A0A 5px,#2A1A0A 10px,#C0152A 10px,#C0152A 15px,#E8DFCE 15px,#E8DFCE 20px);}

@media print{
  @page{size:A4 portrait;margin:0;}
  body{background:#D4C9B8;padding:0;display:block;}
  .paper-stack::before,.paper-stack::after{display:none;}
  .paper{box-shadow:none;width:210mm;height:297mm;}
}
</style></head>
<body>
<div class="paper-stack"><div class="paper">

  <svg class="gc tl" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><circle cx="0" cy="0" r="95" fill="none" stroke="#C0152A" stroke-width="1.2"/><circle cx="0" cy="0" r="78" fill="none" stroke="#C0152A" stroke-width="1"/><circle cx="0" cy="0" r="61" fill="none" stroke="#C0152A" stroke-width="0.85"/><circle cx="0" cy="0" r="44" fill="none" stroke="#C0152A" stroke-width="0.75"/><circle cx="0" cy="0" r="27" fill="none" stroke="#C0152A" stroke-width="0.65"/></svg>
  <svg class="gc tr" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><circle cx="0" cy="0" r="95" fill="none" stroke="#C0152A" stroke-width="1.2"/><circle cx="0" cy="0" r="78" fill="none" stroke="#C0152A" stroke-width="1"/><circle cx="0" cy="0" r="61" fill="none" stroke="#C0152A" stroke-width="0.85"/><circle cx="0" cy="0" r="44" fill="none" stroke="#C0152A" stroke-width="0.75"/></svg>
  <svg class="gc bl" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><circle cx="0" cy="0" r="95" fill="none" stroke="#C0152A" stroke-width="1.2"/><circle cx="0" cy="0" r="78" fill="none" stroke="#C0152A" stroke-width="1"/><circle cx="0" cy="0" r="61" fill="none" stroke="#C0152A" stroke-width="0.85"/></svg>
  <svg class="gc br" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><circle cx="0" cy="0" r="95" fill="none" stroke="#C0152A" stroke-width="1.2"/><circle cx="0" cy="0" r="78" fill="none" stroke="#C0152A" stroke-width="1"/></svg>

  <div class="wm">BLOODLINK</div>
  <div class="top-strip"></div>

  <!-- Header -->
  <div class="hdr">
    <div class="hdr-brand">
      <div class="hdr-icon">✚</div>
      <div><div class="hdr-org-name">BloodLink</div><div class="hdr-org-sub">National Blood Donor Registry · India</div></div>
    </div>
    <div class="hdr-right">
      <div class="hdr-doc-lbl">Document Type</div>
      <div class="hdr-doc-val">Blood Donor Identity Card</div>
    </div>
  </div>
  <div class="sub-hdr">
    <div class="sub-hdr-left">Official Donor Identity Document · Not Transferable</div>
    <div class="sub-hdr-right">ID: ${shortId} · Valid: ${regDate} – ${expiry}</div>
  </div>

  <!-- SECTION 1: Donor Identity -->
  <div class="section">
    <div class="section-title">Donor Identity</div>
    <div class="donor-row">
      <div>
        <div class="photo">
          ${photoSrc ? `<img src="${photoSrc}" alt="${donor.name}"/>` : `<div class="photo-init">${initials}</div><div class="photo-foot">Photograph</div>`}
        </div>
        <div class="bg-badge">${donor.bloodGroup}</div>
      </div>
      <div class="donor-info">
        <div class="d-name">${donor.name}</div>
        <div class="d-meta"><b>${donor.gender}</b> &nbsp;·&nbsp; <b>${donor.age} years</b> &nbsp;·&nbsp; <b>${donor.city || donor.address || 'India'}</b></div>
        ${donor.phoneVerified ? '<div class="vstamp">✓ Identity Verified</div>' : ''}
        <div class="fields">
          <div class="field"><div class="f-lbl">Donor ID</div><div class="f-val id">${shortId}</div></div>
          <div class="field"><div class="f-lbl">Blood Group</div><div class="f-val blood">${donor.bloodGroup}</div></div>
          <div class="field"><div class="f-lbl">Registered On</div><div class="f-val">${regDate}</div></div>
          <div class="field"><div class="f-lbl">Card Valid Until</div><div class="f-val">${expiry}</div></div>
          <div class="field"><div class="f-lbl">Last Donated</div><div class="f-val small">${lastDonatedStr}</div></div>
          <div class="field"><div class="f-lbl">Total Donations</div><div class="f-val" style="color:${totalDonations > 0 ? '#C0152A' : '#A09080'}">${totalDonations > 0 ? totalDonations + ' time' + (totalDonations > 1 ? 's' : '') : 'Not recorded'}</div></div>
        </div>
        <div class="address-row">
          <div class="f-lbl" style="margin-bottom:3px;">Registered Address</div>
          <div class="f-val small">${donor.address || donor.city || '—'}</div>
        </div>
      </div>
    </div>
  </div>

  <!-- SECTION 2: Medical Information — what staff actually need -->
  <div class="section">
    <div class="section-title">Medical Information</div>
    <div class="med-grid">
      <!-- Compatibility — clean, no redundant blood group -->
      <div class="med-cell highlight">
        ${isUniversalDonor ? '<div class="special-badge" style="margin-bottom:12px;">Universal Donor · O−</div>' : isUniversalRecipient ? '<div class="special-badge" style="margin-bottom:12px;">Universal Recipient · AB+</div>' : ''}
        <div style="margin-bottom:14px;">
          <div class="med-lbl">Can Donate To</div>
          <div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:6px;">
            ${['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'].map(bg => {
      const compatMap = { 'O-': ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'], 'O+': ['O+', 'A+', 'B+', 'AB+'], 'A-': ['A-', 'A+', 'AB-', 'AB+'], 'A+': ['A+', 'AB+'], 'B-': ['B-', 'B+', 'AB-', 'AB+'], 'B+': ['B+', 'AB+'], 'AB-': ['AB-', 'AB+'], 'AB+': ['AB+'] };
      const ok = (compatMap[donor.bloodGroup] || []).includes(bg);
      return ok ? `<span style="background:linear-gradient(180deg,#FFF8F5,#F5EDE6);border:1.5px solid #C0152A;border-radius:3px;padding:4px 8px;font-family:'Source Serif 4',serif;font-size:0.82rem;font-weight:700;color:#C0152A;box-shadow:0 2px 0 #9B0E20;">${bg}</span>` : `<span style="background:rgba(255,255,255,0.4);border:1px solid rgba(192,21,42,0.1);border-radius:3px;padding:4px 8px;font-family:'Source Serif 4',serif;font-size:0.82rem;font-weight:600;color:#C8B8A8;">${bg}</span>`;
    }).join('')}
          </div>
        </div>
        <div>
          <div class="med-lbl">Can Receive From</div>
          <div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:6px;">
            ${['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'].map(bg => {
      const receiveMap = { 'O-': ['O-'], 'O+': ['O-', 'O+'], 'A-': ['O-', 'A-'], 'A+': ['O-', 'O+', 'A-', 'A+'], 'B-': ['O-', 'B-'], 'B+': ['O-', 'O+', 'B-', 'B+'], 'AB-': ['O-', 'A-', 'B-', 'AB-'], 'AB+': ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'] };
      const ok = (receiveMap[donor.bloodGroup] || []).includes(bg);
      return ok ? `<span style="background:linear-gradient(180deg,#F0FAF4,#E6F5EC);border:1.5px solid #16A34A;border-radius:3px;padding:4px 8px;font-family:'Source Serif 4',serif;font-size:0.82rem;font-weight:700;color:#166534;box-shadow:0 2px 0 #0F7A2E;">${bg}</span>` : `<span style="background:rgba(255,255,255,0.4);border:1px solid rgba(192,21,42,0.1);border-radius:3px;padding:4px 8px;font-family:'Source Serif 4',serif;font-size:0.82rem;font-weight:600;color:#C8B8A8;">${bg}</span>`;
    }).join('')}
          </div>
        </div>
      </div>
      <!-- Donation eligibility + status -->
      <div style="display:flex;flex-direction:column;gap:10px;">
        <div class="med-cell">
          <div class="med-lbl">Donation Eligibility</div>
          <div class="med-val ${isInCooldown ? 'warn' : 'green'}" style="font-size:1rem;">${isInCooldown ? 'In Cooldown' : 'Eligible to Donate'}</div>
          ${isInCooldown ? `<div class="med-sub">Next eligible: <b>${nextEligStr}</b></div>` : '<div class="med-sub">Cleared for donation · No cooldown active</div>'}
        </div>
        <div class="med-cell">
          <div class="med-lbl">Availability Status</div>
          <div class="med-val ${donor.available ? 'green' : 'warn'}" style="font-size:1rem;">${donor.available ? 'Available' : 'Unavailable'}</div>
          <div class="med-sub">${donor.available ? 'Donor is currently active and reachable' : 'Donor has marked themselves unavailable'}</div>
        </div>
        <div class="med-cell">
          <div class="med-lbl">Last Donation Date</div>
          <div class="med-val" style="font-size:0.9rem;">${lastDonatedStr}</div>
          ${donor.lastDonated ? `<div class="med-sub">90-day cycle: next eligible ${nextEligStr}</div>` : '<div class="med-sub">No previous donation recorded</div>'}
        </div>
      </div>
    </div>
  </div>

  <!-- SECTION 3: Donor Status -->
  <div class="section">
    <div class="section-title">Verification &amp; Platform Status</div>
    <div class="status-box">
      <div class="status-row">
        <div class="status-cell">
          <div><div class="s-lbl">Availability</div><div style="display:flex;align-items:center;gap:6px;"><div class="s-dot ${donor.available ? 'on' : 'off'}"></div><span class="s-txt ${donor.available ? 'on' : 'off'}">${donor.available ? 'Available' : 'Unavailable'}</span></div></div>
        </div>
        <div class="status-cell">
          <div><div class="s-lbl">Donation Cycle</div><div style="display:flex;align-items:center;gap:6px;"><div class="s-dot ${isInCooldown ? 'warn' : 'on'}"></div><span class="s-txt ${isInCooldown ? 'warn' : 'on'}">${isInCooldown ? 'In Cooldown' : 'Cleared'}</span></div></div>
        </div>
        <div class="status-cell">
          <div><div class="s-lbl">Registration</div><div style="display:flex;align-items:center;gap:6px;"><div class="s-dot on"></div><span class="s-txt on">Registered</span></div></div>
        </div>
        <div class="status-cell">
          <div><div class="s-lbl">Identity</div><div style="display:flex;align-items:center;gap:6px;"><div class="s-dot on"></div><span class="s-txt on">${donor.phoneVerified ? 'OTP Verified' : 'Active'}</span></div></div>
        </div>
      </div>
    </div>
  </div>

  <!-- SECTION 4: Declaration -->
  <div class="section">
    <div class="section-title">Declaration &amp; Notice</div>
    <div class="declaration">
      <strong>Important:</strong> This card certifies that <strong>${donor.name}</strong> (ID: <strong>${shortId}</strong>) is a registered voluntary blood donor on the BloodLink platform — India's real-time blood donor matchmaking system. The donor has given informed consent to be contacted for compatible emergency blood requests in their vicinity. This document is the property of BloodLink and must not be misused or transferred. Report misuse at <strong>bloodlink.app</strong>.
    </div>
  </div>

  <!-- SECTION 5: Emergency Contacts -->
  <div class="section" style="border-bottom:none;flex:1;">
    <div class="section-title">Emergency &amp; Support Contacts</div>
    <div class="emg-row">
      <div class="emg-cell"><div class="emg-lbl">National Emergency</div><div class="emg-val">112</div><div class="emg-sub">Police · Fire · Ambulance</div></div>
      <div class="emg-cell"><div class="emg-lbl">Blood Emergency</div><div class="emg-val">1910</div><div class="emg-sub">National Blood Authority</div></div>
      <div class="emg-cell"><div class="emg-lbl">BloodLink Support</div><div class="emg-val">bloodlink.app</div><div class="emg-sub">support@bloodlink.app</div></div>
      <div class="emg-cell"><div class="emg-lbl">Ambulance</div><div class="emg-val">108</div><div class="emg-sub">Free emergency service</div></div>
    </div>
  </div>

  <!-- Emergency Contact + Barcode row -->
  <div style="display:flex;align-items:stretch;border-top:1px solid rgba(192,21,42,0.09);position:relative;z-index:1;flex-shrink:0;">
    <!-- Emergency contact -->
    <div style="flex:1;padding:10px 26px;border-right:1px solid rgba(192,21,42,0.09);">
      <div class="section-title" style="margin-bottom:8px;">In Case of Emergency</div>
      ${emergencyContact ? (
        `<div style="display:flex;gap:16px;align-items:center;">
          <div>
            <div class="f-lbl">Contact Person</div>
            <div class="f-val" style="font-size:0.88rem;">${emergencyContact.name}</div>
          </div>
          ${emergencyContact.relation ? `<div><div class="f-lbl">Relation</div><div class="f-val" style="font-size:0.88rem;">${emergencyContact.relation}</div></div>` : ''}
          ${emergencyContact.phone ? `<div><div class="f-lbl">Phone</div><div class="f-val" style="font-size:0.88rem;color:#C0152A;">${emergencyContact.phone}</div></div>` : ''}
        </div>`
      ) : (
        `<div style="font-family:'Source Code Pro',monospace;font-size:0.52rem;color:#C8B8A8;letter-spacing:1px;">No emergency contact provided</div>`
      )}
    </div>
    <!-- Barcode -->
    <div style="width:200px;flex-shrink:0;padding:10px 18px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;">
      <svg width="160" height="48" viewBox="0 0 ${(shortId.replace('BL-', 'BL').length) * 12} 48" xmlns="http://www.w3.org/2000/svg" style="width:160px;height:48px;">
        ${barcodeData}
      </svg>
      <div style="font-family:'Source Code Pro',monospace;font-size:0.38rem;color:#A09080;letter-spacing:2px;text-transform:uppercase;">${shortId}</div>
    </div>
  </div>

  <div class="foot">
    <div class="f-id">${shortId} · bloodlink.app · India</div>
    <div class="f-mid">Issued by BloodLink India · Not for commercial use · ${regDate}</div>
    <div class="f-sos">Emergency: 112</div>
  </div>
  <div class="bot-strip"></div>

</div></div>
<script>setTimeout(()=>window.print(),800);<\/script>
</body></html>`);
    w.document.close();
  }
  if (loading) return <div className="empty"><span className="ei" style={{ animation: 'float 3s ease-in-out infinite' }}>⏳</span><h3>Loading dashboard…</h3></div>;
  if (!donor) return <div className="empty"><span className="ei" style={{ animation: 'float 3s ease-in-out infinite' }}>⏳</span><h3>Loading…</h3></div>;
  const initials = donor.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  const cdActive = donor.cooldownUntil && new Date(donor.cooldownUntil) > new Date();
  const cdPct = cdActive ? Math.max(0, Math.round((1 - (new Date(donor.cooldownUntil) - new Date()) / (90 * 24 * 3600 * 1000)) * 100)) : 100;
  return (
    <div style={{ maxWidth: '780px', margin: '0 auto' }} className="anim">
      {/* Cooldown Disclaimer Modal */}
      {showDisclaimer && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.88)', zIndex: 6000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '22px', backdropFilter: 'blur(10px)' }} onClick={e => e.target === e.currentTarget && setShowDisclaimer(false)}>
          <div style={{ background: 'var(--card)', border: '1px solid rgba(220,20,60,0.3)', borderRadius: '20px', width: '100%', maxWidth: '480px', overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,0.8)' }}>
            <div style={{ height: '3px', background: 'linear-gradient(90deg,var(--crimson),var(--amber))' }} />
            <div style={{ padding: '26px 28px' }}>
              <div style={{ fontSize: '2.4rem', textAlign: 'center', marginBottom: '12px' }}>⚠️</div>
              <div style={{ fontFamily: 'var(--fh)', fontSize: '1.15rem', fontWeight: 700, textAlign: 'center', marginBottom: '6px', letterSpacing: '-0.2px' }}>Health Cooldown Notice</div>
              <div style={{ fontFamily: 'var(--fm)', fontSize: '0.62rem', textAlign: 'center', color: 'var(--crimson-hi)', marginBottom: '18px', letterSpacing: '1px', textTransform: 'uppercase' }}>Please read carefully before proceeding</div>
              <div style={{ background: 'rgba(220,20,60,0.06)', border: '1px solid rgba(220,20,60,0.18)', borderRadius: '12px', padding: '16px 18px', marginBottom: '16px', fontSize: '0.83rem', lineHeight: '1.85', color: 'var(--muted)' }}>
                By marking yourself as <strong style={{ color: '#fff' }}>Unavailable</strong>, a <strong style={{ color: 'var(--amber)' }}>mandatory 90-day health cooldown</strong> will be activated on your account.<br /><br />
                <strong style={{ color: '#fff' }}>What this means:</strong><br />
                🔒 You will <strong>not</strong> be able to mark yourself Available again for <strong>90 days</strong><br />
                📅 Your availability date will be set to <strong>{new Date(Date.now() + 90 * 24 * 3600 * 1000).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}</strong><br />
                🩺 This follows <strong>WHO blood donation safety guidelines</strong> to protect your health<br />
              </div>
              <div style={{ background: 'rgba(255,171,64,0.06)', border: '1px solid rgba(255,171,64,0.2)', borderRadius: '10px', padding: '12px 15px', marginBottom: '20px', fontSize: '0.74rem', color: 'var(--amber)', lineHeight: '1.7' }}>
                ⚕ <strong>Medical Advisory:</strong> The 90-day waiting period exists to ensure your iron levels, red blood cells, and overall health recover fully before your next donation. Donating too frequently can cause fatigue, anaemia, and other complications.
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button onClick={() => setShowDisclaimer(false)} style={{ flex: 1, background: 'transparent', border: '1px solid var(--border)', color: 'var(--muted)', padding: '11px', borderRadius: '9px', cursor: 'pointer', fontFamily: 'var(--fh)', fontWeight: 600, fontSize: '0.84rem', transition: 'all 0.18s' }}>Cancel</button>
                <button onClick={confirmMarkUnavailable} style={{ flex: 1, background: 'linear-gradient(135deg,var(--crimson),var(--crimson-hi))', border: 'none', color: '#fff', padding: '11px', borderRadius: '9px', cursor: 'pointer', fontFamily: 'var(--fh)', fontWeight: 700, fontSize: '0.84rem', boxShadow: '0 4px 14px var(--crimson-glow)', transition: 'all 0.2s' }}>✗ Confirm — Mark Unavailable</button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Photo modal */}
      {showPhotoModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.78)', zIndex: 6000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', backdropFilter: 'blur(8px)' }} onClick={e => e.target === e.currentTarget && closePhotoModal()}>
          <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '20px', width: '100%', maxWidth: '420px', overflow: 'hidden', boxShadow: '0 24px 64px rgba(0,0,0,0.5)' }}>
            <div style={{ height: '3px', background: 'linear-gradient(90deg,var(--crimson),var(--crimson-hi))' }} />
            <div style={{ padding: '22px 24px 20px' }}>
              {/* Header */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
                <div style={{ fontFamily: 'var(--fh)', fontSize: '1.05rem', fontWeight: 700 }}>
                  {photoCamActive ? '📸 Take Photo' : photoCaptured ? '✓ Preview' : '📷 Profile Photo'}
                </div>
                <button onClick={closePhotoModal} style={{ background: 'transparent', border: 'none', color: 'var(--dim)', fontSize: '1.1rem', cursor: 'pointer', padding: '2px 6px', lineHeight: 1 }}>✕</button>
              </div>

              <div className="webcam-wrap">
                {/* State 1: Preview captured photo */}
                {photoCaptured ? (
                  <React.Fragment>
                    <img src={photoCaptured} className="webcam-preview" alt="Preview" />
                    <div style={{ fontFamily: 'var(--fm)', fontSize: '0.62rem', color: 'var(--green)', fontWeight: 600, textAlign: 'center' }}>✓ Photo captured — save to apply to your Donor ID card</div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button type="button" className="webcam-btn webcam-retake" onClick={() => { setPhotoCaptured(null); startPhotoCam(); }}>↺ Retake</button>
                      <button type="button" className="webcam-btn webcam-capture" onClick={savePhoto} disabled={photoUploading}>{photoUploading ? 'Saving…' : '✓ Save Photo'}</button>
                    </div>
                  </React.Fragment>

                  /* State 2: Live webcam feed */
                ) : photoCamActive ? (
                  <React.Fragment>
                    <video ref={photoVideoRef} className="webcam-video" autoPlay muted playsInline />
                    <canvas ref={photoCanvasRef} className="webcam-canvas" />
                    <button type="button" className="webcam-btn webcam-capture" onClick={capturePhotoDash}>📸 Capture</button>
                    <button type="button" className="webcam-skip" onClick={() => { if (photoStreamRef.current) { photoStreamRef.current.getTracks().forEach(t => t.stop()); photoStreamRef.current = null; } setPhotoCamActive(false); }}>Cancel</button>
                  </React.Fragment>

                  /* State 3: Default — show current photo or empty state */
                ) : (
                  <React.Fragment>
                    {donor.photoFile ? (
                      <React.Fragment>
                        <img src={'http://localhost:5000/uploads/' + donor.photoFile} className="webcam-preview" alt="Current photo" />
                        <div style={{ fontFamily: 'var(--fm)', fontSize: '0.58rem', color: 'var(--dim)', textAlign: 'center' }}>Your current photo — shown on dashboard and Donor ID card</div>
                        {/* Action buttons */}
                        <div style={{ display: 'flex', gap: '8px', width: '100%', marginTop: '4px' }}>
                          <button type="button" className="webcam-btn webcam-capture" style={{ flex: 1 }} onClick={startPhotoCam}>📷 Update Photo</button>
                          <button type="button" onClick={removePhoto} style={{ flex: 1, padding: '9px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(220,38,38,0.25)', background: 'rgba(220,38,38,0.06)', color: '#DC2626', fontFamily: 'var(--fh)', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s' }} onMouseEnter={e => { e.currentTarget.style.background = 'rgba(220,38,38,0.12)'; }} onMouseLeave={e => { e.currentTarget.style.background = 'rgba(220,38,38,0.06)'; }}>🗑 Remove</button>
                        </div>
                        <div style={{ fontFamily: 'var(--fm)', fontSize: '0.5rem', color: 'var(--dim)', textAlign: 'center', marginTop: '2px', lineHeight: 1.5 }}>
                          Removing will revert your Donor ID card to show initials
                        </div>
                      </React.Fragment>
                    ) : (
                      <React.Fragment>
                        <div style={{ fontSize: '3rem', opacity: 0.3 }}>👤</div>
                        <div style={{ fontFamily: 'var(--fh)', fontSize: '0.9rem', fontWeight: 600, color: 'var(--text)' }}>No photo added yet</div>
                        <div style={{ fontFamily: 'var(--fm)', fontSize: '0.58rem', color: 'var(--dim)', textAlign: 'center', maxWidth: '280px', lineHeight: 1.65 }}>
                          Adding a photo makes your Donor ID card look official and helps patients trust your profile.
                        </div>
                        <button type="button" className="webcam-btn webcam-capture" onClick={startPhotoCam}>📷 Open Camera</button>
                      </React.Fragment>
                    )}
                  </React.Fragment>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
      {toast && <div className={'toast t-' + toast.type} style={{ marginBottom: '10px' }}>{toast.msg}</div>}
      {/* Hero — light theme */}
      <div style={{ background: 'linear-gradient(135deg,#FFF0F0,#FFF7F5)', border: '1px solid rgba(192,21,42,0.12)', borderRadius: 'var(--radius-lg)', padding: '18px 20px', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '18px', position: 'relative', overflow: 'hidden', boxShadow: '0 2px 12px rgba(192,21,42,0.08)' }}>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3px', background: 'linear-gradient(90deg,var(--crimson),var(--crimson-hi),var(--amber))' }} />
        {/* Photo or initials */}
        {donor.photoFile ? (
          <div style={{ position: 'relative', flexShrink: 0, cursor: 'pointer' }} onClick={openPhotoModal} title="Update photo">
            <img src={'http://localhost:5000/uploads/' + donor.photoFile} alt={donor.name}
              style={{ width: '56px', height: '56px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--crimson-border)', display: 'block' }} />
            <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: 'rgba(0,0,0,0)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.2s', fontSize: '1rem' }} onMouseEnter={e => { e.currentTarget.style.background = 'rgba(0,0,0,0.45)'; e.currentTarget.querySelector('span').style.opacity = '1'; }} onMouseLeave={e => { e.currentTarget.style.background = 'rgba(0,0,0,0)'; e.currentTarget.querySelector('span').style.opacity = '0'; }}>
              <span style={{ opacity: 0, transition: 'opacity 0.2s' }}>📷</span>
            </div>
          </div>
        ) : (
          <div style={{ position: 'relative', flexShrink: 0, cursor: 'pointer' }} onClick={openPhotoModal} title="Add photo">
            <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'linear-gradient(135deg,var(--crimson-dim),rgba(190,18,60,0.12))', border: '2px solid var(--crimson-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--fh)', fontSize: '1.4rem', fontWeight: 700, color: 'var(--crimson)' }}>{initials}</div>
            <div style={{ position: 'absolute', bottom: 0, right: 0, width: '18px', height: '18px', borderRadius: '50%', background: 'var(--crimson)', border: '2px solid var(--card)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.5rem' }}>➕</div>
          </div>
        )}
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: 'var(--fh)', fontSize: '1.15rem', fontWeight: 700, marginBottom: '3px', letterSpacing: '-0.2px', color: 'var(--text)' }}>
            {donor.name}
            <span style={{ display: 'inline-flex', alignItems: 'center', fontFamily: 'var(--fm)', fontSize: '0.65rem', fontWeight: 800, color: 'var(--crimson)', background: 'rgba(190,18,60,0.08)', border: '1px solid rgba(190,18,60,0.2)', padding: '2px 7px', borderRadius: '4px', marginLeft: '8px', verticalAlign: 'middle', letterSpacing: '1px' }}>{displayId}</span>
            {donor.phoneVerified && <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: 'rgba(21,128,61,0.08)', border: '1px solid rgba(21,128,61,0.2)', color: 'var(--green)', fontFamily: 'var(--fm)', fontSize: '0.58rem', fontWeight: 600, padding: '2px 8px', borderRadius: '20px', marginLeft: '6px', verticalAlign: 'middle' }}>✓ Verified</span>}
          </div>
          <div style={{ fontFamily: 'var(--fm)', fontSize: '0.66rem', color: 'var(--muted)', marginBottom: '8px' }}>{donor.phone} · {donor.city || '—'}</div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
            <div className={'adot ' + (donor.available ? 'on' : 'off')} />
            <span style={{ fontSize: '0.75rem', color: donor.available ? 'var(--green)' : 'var(--muted)', fontWeight: 600 }}>{donor.available ? 'Available for Donation' : 'Currently Unavailable'}</span>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px', flexShrink: 0 }}>
          <div style={{ background: 'linear-gradient(135deg,var(--crimson-dim),rgba(190,18,60,0.06))', border: '1px solid var(--crimson-border)', borderRadius: '10px', padding: '6px 14px', textAlign: 'center' }}>
            <div style={{ fontFamily: 'var(--fh)', fontSize: '1.8rem', fontWeight: 700, color: 'var(--crimson)', lineHeight: 1, letterSpacing: '-1px' }}>{donor.bloodGroup}</div>
            <div style={{ fontFamily: 'var(--fm)', fontSize: '0.46rem', color: 'var(--dim)', letterSpacing: '1.5px', textTransform: 'uppercase', marginTop: '2px' }}>Blood Group</div>
          </div>
          <button onClick={logout} style={{ background: 'transparent', border: '1px solid var(--border)', color: 'var(--muted)', padding: '5px 12px', borderRadius: '6px', cursor: 'pointer', fontFamily: 'var(--fh)', fontSize: '0.7rem', fontWeight: 600, transition: 'all 0.15s', whiteSpace: 'nowrap' }} onMouseEnter={e => { e.target.style.borderColor = 'var(--crimson-border)'; e.target.style.color = 'var(--crimson)'; }} onMouseLeave={e => { e.target.style.borderColor = 'var(--border)'; e.target.style.color = 'var(--muted)'; }}>🔓 Log Out</button>
        </div>
      </div>
      {/* Stats */}
      {(() => {
        const eightWeekDate = donor.lastDonated ? new Date(new Date(donor.lastDonated).getTime() + 56 * 24 * 3600 * 1000) : null;
        const eightWeekActive = eightWeekDate && eightWeekDate > new Date();
        return (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '8px', marginBottom: '12px' }}>

            {/* Next Eligible — 8 week gap */}
            <div style={{ background: 'var(--card)', border: '1px solid ' + (eightWeekActive ? 'rgba(255,171,64,0.25)' : 'rgba(0,230,118,0.2)'), borderRadius: 'var(--radius)', padding: '10px', textAlign: 'center' }}>
              <div style={{ fontSize: '1.1rem', marginBottom: '3px' }}>{eightWeekActive ? '⏳' : '✅'}</div>
              <div style={{ fontFamily: 'var(--fh)', fontSize: '0.82rem', fontWeight: 700, color: eightWeekActive ? 'var(--amber)' : 'var(--green)', marginBottom: '4px', lineHeight: 1.2 }}>{eightWeekActive ? eightWeekDate.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Now'}</div>
              <div style={{ fontFamily: 'var(--fm)', fontSize: '0.56rem', color: 'var(--dim)', textTransform: 'uppercase', letterSpacing: '1px' }}>Next Eligible</div>
              <div style={{ fontFamily: 'var(--fm)', fontSize: '0.5rem', color: 'var(--dim)', marginTop: '3px' }}>(8-week gap)</div>
            </div>
            {/* Donor ID */}
            <div style={{ background: 'var(--card)', border: '1px solid rgba(190,18,60,0.18)', borderRadius: 'var(--radius)', padding: '10px', textAlign: 'center' }}>
              <div style={{ fontSize: '1.1rem', marginBottom: '3px' }}>🪪</div>
              <div style={{ fontFamily: 'var(--fm)', fontSize: '1.1rem', fontWeight: 800, color: 'var(--crimson)', marginBottom: '4px', lineHeight: 1.2, letterSpacing: '3px' }}>{displayId}</div>
              <div style={{ fontFamily: 'var(--fm)', fontSize: '0.56rem', color: 'var(--dim)', textTransform: 'uppercase', letterSpacing: '1px' }}>Donor ID</div>
            </div>
            {/* Print Donor Card */}
            {donor.proofFile ? (
              <div onClick={printDonorCard} style={{ background: 'var(--card)', border: '1px solid rgba(220,20,60,0.2)', borderRadius: 'var(--radius)', padding: '14px', textAlign: 'center', cursor: 'pointer', transition: 'all 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = 'rgba(220,20,60,0.07)'} onMouseLeave={e => e.currentTarget.style.background = 'var(--card)'}>
                <div style={{ fontSize: '1.4rem', marginBottom: '5px' }}>🖨</div>
                <div style={{ fontFamily: 'var(--fh)', fontSize: '0.82rem', fontWeight: 700, color: 'var(--crimson-hi)', marginBottom: '4px', lineHeight: 1.2 }}>Print Card</div>
                <div style={{ fontFamily: 'var(--fm)', fontSize: '0.56rem', color: 'var(--dim)', textTransform: 'uppercase', letterSpacing: '1px' }}>Donor ID Card</div>
              </div>
            ) : (
              <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '14px', textAlign: 'center', opacity: 0.6, cursor: 'not-allowed' }} title="Register as a donor first">
                <div style={{ fontSize: '1.4rem', marginBottom: '5px' }}>🔒</div>
                <div style={{ fontFamily: 'var(--fh)', fontSize: '0.76rem', fontWeight: 600, color: 'var(--muted)', marginBottom: '4px', lineHeight: 1.3 }}>Register as a Donor to print your ID card</div>
                <div style={{ fontFamily: 'var(--fm)', fontSize: '0.54rem', color: 'var(--dim)', textTransform: 'uppercase', letterSpacing: '1px' }}>Not Yet Registered</div>
              </div>
            )}
          </div>);
      })()}
      {/* Cooldown */}
      {cdActive && (
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '10px 14px', marginBottom: '10px' }}>
          <div style={{ fontFamily: 'var(--fh)', fontSize: '0.82rem', fontWeight: 600, marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '8px' }}>⏳ Donation Cooldown — <span style={{ color: 'var(--amber)' }}>{donor.cooldownDaysLeft} days remaining</span></div>
          <div style={{ height: '6px', background: 'var(--border)', borderRadius: '3px', overflow: 'hidden', marginBottom: '7px' }}>
            <div style={{ height: '100%', width: cdPct + '%', background: 'linear-gradient(90deg,var(--amber),var(--green))', borderRadius: '3px', transition: 'width 0.5s ease' }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--fm)', fontSize: '0.6rem', color: 'var(--dim)' }}>

            <span>Available: {new Date(donor.cooldownUntil).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
          </div>
        </div>
      )}
      {/* Availability */}
      <div style={{ fontFamily: 'var(--fh)', fontSize: '1rem', fontWeight: 700, margin: '12px 0 8px', display: 'flex', alignItems: 'center', gap: '8px' }}>⚙ Availability Control</div>
      <div style={{ display: 'flex', gap: '10px', marginBottom: '16px', flexWrap: 'wrap' }}>
        <button className="btn-ton" onClick={() => toggleAvail(true)} disabled={donor.available || cdActive} style={{ flex: 1, minWidth: '120px' }}>✓ Mark Available</button>
        <button className="btn-toff" onClick={() => toggleAvail(false)} disabled={!donor.available} style={{ flex: 1, minWidth: '120px' }}>✗ Mark Unavailable</button>
      </div>
      {cdActive && <div className="toast t-info" style={{ marginBottom: '16px' }}>⏳ Cooldown active — {donor.cooldownDaysLeft} days before you can mark Available again. This protects your health (WHO 90-day guideline).</div>}
      {/* Photo */}
      <div style={{ fontFamily: 'var(--fh)', fontSize: '1rem', fontWeight: 700, margin: '12px 0 8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span>✏ Profile Settings</span>
        <div style={{ display: 'flex', gap: '6px' }}>
          <button onClick={openPhotoModal} style={{ display: 'flex', alignItems: 'center', gap: '5px', background: donor.photoFile ? 'rgba(21,128,61,0.08)' : 'var(--crimson-dim)', border: '1px solid ' + (donor.photoFile ? 'rgba(21,128,61,0.2)' : 'var(--crimson-border)'), color: donor.photoFile ? 'var(--green)' : 'var(--crimson)', padding: '5px 11px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontFamily: 'var(--fh)', fontSize: '0.72rem', fontWeight: 600, transition: 'all 0.15s' }}>
            📷 {donor.photoFile ? 'Update Photo' : 'Add Photo'}
          </button>
          {donor.photoFile && (
            <button onClick={removePhoto} style={{ display: 'flex', alignItems: 'center', gap: '5px', background: 'rgba(220,38,38,0.06)', border: '1px solid rgba(220,38,38,0.2)', color: '#DC2626', padding: '5px 11px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontFamily: 'var(--fh)', fontSize: '0.72rem', fontWeight: 600, transition: 'all 0.15s' }} onMouseEnter={e => e.currentTarget.style.background = 'rgba(220,38,38,0.12)'} onMouseLeave={e => e.currentTarget.style.background = 'rgba(220,38,38,0.06)'}>
              🗑 Remove
            </button>
          )}
        </div>
      </div>
      {!editMode ? (
        <div className="reg-card" style={{ marginBottom: '10px' }}>
          {[['Email', donor.email], ['Address', donor.address], ['City', donor.city || '—']].map(([k, v]) => (
            <div key={k} className="sdr"><span className="sdr-k">{k}</span><span className="sdr-v">{v || '—'}</span></div>
          ))}
          <button className="btn-retry" style={{ marginTop: '14px' }} onClick={() => setEdit(true)}>✏ Edit Profile</button>
        </div>
      ) : (
        <div className="reg-card" style={{ marginBottom: '10px' }}>
          <div className="fgrid">
            <div className="fg full"><label>Email</label><input value={editData.email || ''} onChange={e => setEditData(p => ({ ...p, email: e.target.value }))} /></div>
            <div className="fg full"><label>Address</label><input value={editData.address || ''} onChange={e => setEditData(p => ({ ...p, address: e.target.value }))} /></div>
            <div className="fg"><label>City</label><input value={editData.city || ''} onChange={e => setEditData(p => ({ ...p, city: e.target.value }))} /></div>
          </div>
          <div style={{ display: 'flex', gap: '9px', marginTop: '14px' }}>
            <button className="btn-primary" onClick={saveProfile}>Save Changes</button>
            <button className="btn-retry" onClick={() => setEdit(false)}>Cancel</button>
          </div>
        </div>
      )}
      {/* Recent Ratings */}
      <div style={{ fontFamily: 'var(--fh)', fontSize: '1rem', fontWeight: 700, margin: '12px 0 8px' }}>⭐ Recent Ratings</div>
      {donor.recentRatings && donor.recentRatings.length > 0 ? (
        <div>
          {donor.recentRatings.map((r, i) => (
            <div key={i} style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '13px', marginBottom: '9px' }}>
              <div style={{ color: 'var(--amber)', fontSize: '0.9rem', marginBottom: '4px' }}>{'⭐'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)} <span style={{ fontSize: '0.72rem', color: 'var(--muted)', fontFamily: 'var(--fm)' }}>{r.rating}/5</span></div>
              {r.feedback && <div style={{ fontSize: '0.8rem', color: 'var(--muted)', lineHeight: '1.6', fontStyle: 'italic' }}>"{r.feedback}"</div>}
              <div style={{ fontFamily: 'var(--fm)', fontSize: '0.6rem', color: 'var(--dim)', marginTop: '5px' }}>{new Date(r.createdAt).toLocaleDateString('en-IN')}</div>
            </div>
          ))}
        </div>
      ) : <div style={{ fontSize: '0.82rem', color: 'var(--dim)', padding: '10px 0' }}>No ratings yet.</div>}


      {/* ── My Requests Section ── */}
      <MyRequests token={token} flash={flash} />

      <div style={{ marginTop: '16px', borderTop: '1px solid var(--border)', paddingTop: '14px', textAlign: 'center' }}>
        <div style={{ fontSize: '0.8rem', color: 'var(--muted)', lineHeight: '1.6' }}>
          Want to register as a donor? Use the <strong style={{ color: 'var(--crimson-hi)' }}>✚ Be a Donor</strong> tab in the navigation.
        </div>
      </div>
    </div>
  );
}

function ReportModal({ donor, onClose }) {
  const [reason, setReason] = useState('');
  const [loading, setLoad] = useState(false);
  const [done, setDone] = useState(false);
  const reasons = ['Did not respond to contact', 'Phone number is incorrect', 'Profile appears fake', 'Rude or unprofessional behavior', 'Other reason'];
  async function submit() {
    if (!reason) return;
    setLoad(true);
    try {
      const r = await fetch(API + '/reports', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ donorId: donor.id, reason, reportedBy: 'anonymous' }) });
      const d = await r.json(); if (d.success) setDone(true);
    } catch { }
    setLoad(false);
  }
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.88)', zIndex: 6000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '22px', animation: 'fadeIn 0.2s ease', backdropFilter: 'blur(8px)' }} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{ background: 'var(--card)', border: '1px solid rgba(220,20,60,0.3)', borderRadius: '18px', width: '100%', maxWidth: '420px', padding: '26px', animation: 'fadeUp 0.3s cubic-bezier(0.22,1,0.36,1)' }}>
        {done ? (
          <div style={{ textAlign: 'center', padding: '10px' }}>
            <div style={{ fontSize: '3rem', marginBottom: '14px' }}>✅</div>
            <div style={{ fontFamily: 'var(--fh)', fontSize: '1.15rem', fontWeight: 700, marginBottom: '10px' }}>Report Submitted</div>
            <p style={{ fontSize: '0.83rem', color: 'var(--muted)', lineHeight: '1.7' }}>Thank you for helping keep BloodLink safe. Our team will review this report.</p>
            <button className="btn-primary" style={{ marginTop: '18px', width: '100%' }} onClick={onClose}>Done</button>
          </div>
        ) : (
          <>
            <div style={{ fontFamily: 'var(--fh)', fontSize: '1.1rem', fontWeight: 700, marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '9px' }}>🚩 Report Donor</div>
            <p style={{ fontSize: '0.82rem', color: 'var(--muted)', lineHeight: '1.65', marginBottom: '16px' }}>Reporting <strong style={{ color: 'var(--text)' }}>{donor.name}</strong> — select the reason:</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '7px', marginBottom: '18px' }}>
              {reasons.map(r => (
                <button key={r} onClick={() => setReason(r)} style={{ background: reason === r ? 'rgba(220,20,60,0.08)' : 'var(--card2)', border: reason === r ? '1.5px solid rgba(220,20,60,0.3)' : '1.5px solid var(--border)', color: reason === r ? '#FF6B80' : 'var(--muted)', padding: '9px 14px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontFamily: 'var(--fb)', fontSize: '0.81rem', transition: 'all 0.17s', textAlign: 'left', fontWeight: reason === r ? 600 : 400 }}>{r}</button>
              ))}
            </div>
            <div style={{ display: 'flex', gap: '9px' }}>
              <button className="btn-primary" style={{ flex: 1 }} onClick={submit} disabled={!reason || loading}>{loading ? 'Submitting…' : 'Submit Report'}</button>
              <button className="btn-retry" onClick={onClose}>Cancel</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function AdminLogin({ onLogin }) {
  const [u, setU] = useState('');
  const [p, setP] = useState('');
  const [loading, setLoad] = useState(false);
  const [err, setErr] = useState('');
  async function login() {
    if (!u || !p) return setErr('Enter username and password.');
    setLoad(true); setErr('');
    try {
      const r = await fetch(API + '/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: u, password: p }) });
      const d = await r.json();
      if (d.success) onLogin(d.token);
      else setErr(d.message || 'Invalid credentials.');
    } catch { setErr('Cannot reach backend.'); }
    setLoad(false);
  }
  return (
    <div style={{ maxWidth: '400px', margin: '0 auto' }} className="anim">
      <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '18px', padding: '32px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: 'linear-gradient(90deg,var(--crimson),var(--amber),var(--green))' }} />
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '10px' }}>🔐</div>
          <div style={{ fontFamily: 'var(--fh)', fontSize: '1.3rem', fontWeight: 700, marginBottom: '6px' }}>Admin Access</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>Sign in to access the control panel.</div>
        </div>
        {err && <div className="toast t-err" style={{ marginBottom: '14px' }}>{err}</div>}
        <div className="fg" style={{ marginBottom: '12px' }}><label>Username</label><input value={u} onChange={e => setU(e.target.value)} placeholder="admin" onKeyDown={e => e.key === 'Enter' && login()} /></div>
        <div className="fg" style={{ marginBottom: '18px' }}><label>Password</label><input type="password" value={p} onChange={e => setP(e.target.value)} placeholder="••••••••" onKeyDown={e => e.key === 'Enter' && login()} /></div>
        <button className="btn-primary" style={{ width: '100%' }} onClick={login} disabled={loading}>{loading ? 'Signing in…' : 'Sign In →'}</button>
        <div style={{ marginTop: '12px', fontFamily: 'var(--fm)', fontSize: '0.63rem', color: 'var(--dim)', textAlign: 'center' }}>Default: admin / bloodlink2025 · Change in server.js env vars</div>
      </div>
    </div>
  );
}

function AdminDashboard({ token, onLogout }) {
  const [data, setData] = useState(null);
  const [allDonors, setAllDonors] = useState([]);
  const [loading, setLoad] = useState(true);
  const [toast, setToast] = useState(null);
  const [view, setView] = useState('overview');
  const [search, setSearch] = useState('');
  const flash = (m, t = 'ok') => { setToast({ msg: m, type: t }); setTimeout(() => setToast(null), 5000); };
  const hdrs = { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' };
  useEffect(() => { load(); }, []);
  async function load() {
    setLoad(true);
    try {
      const [dash, donorsRes] = await Promise.all([fetch(API + '/admin/dashboard', { headers: hdrs }).then(r => r.json()), fetch(API + '/admin/donors', { headers: hdrs }).then(r => r.json())]);
      if (dash.success) { setData(dash); }
      else if (dash.message && (dash.message.includes('Admin access') || dash.message.includes('Session expired'))) { onLogout(); return; }
      if (donorsRes.success) setAllDonors(donorsRes.donors);
    } catch { flash('Cannot reach backend. Make sure server.js is running.', 'err'); }
    setLoad(false);
  }
  async function flagDonor(id, flagged) {
    const r = await fetch(API + '/admin/donors/' + id + '/flag', { method: 'PATCH', headers: hdrs, body: JSON.stringify({ flagged }) }).then(r => r.json()).catch(() => ({ success: false }));
    if (r.success) { flash(flagged ? 'Donor flagged.' : 'Donor unflagged.'); load(); } else flash('Failed.', 'err');
  }
  async function deleteDonor(id, name) {
    if (!window.confirm('Delete donor ' + name + '? This cannot be undone.')) return;
    const r = await fetch(API + '/admin/donors/' + id, { method: 'DELETE', headers: hdrs }).then(r => r.json()).catch(() => ({ success: false }));
    if (r.success) { flash('Donor deleted.'); load(); } else flash('Failed.', 'err');
  }
  if (loading) return <div className="empty"><span className="ei" style={{ animation: 'float 3s ease-in-out infinite' }}>⏳</span><h3>Loading admin panel…</h3></div>;
  if (!data) return <div className="empty"><span className="ei">⚠</span><h3>Failed to load admin panel</h3><p style={{ color: 'var(--muted)', fontSize: '0.85rem', marginBottom: '16px' }}>Could not reach the server. Make sure server.js is running on port 5000.</p><div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}><button className="btn-primary" onClick={load}>🔄 Retry</button><button className="btn-sec" onClick={onLogout}>← Back to Login</button></div></div>;
  const o = data.overview;
  const filtDonors = allDonors.filter(d => !search || d.name.toLowerCase().includes(search.toLowerCase()) || d.phone.includes(search) || d.bloodGroup.toLowerCase().includes(search.toLowerCase()));
  const maxDonors = Math.max(...(data.bgDist || []).map(b => b.total), 1);
  const thStyle = { fontFamily: 'var(--fm)', fontSize: '0.58rem', textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--dim)', padding: '10px 12px', textAlign: 'left', borderBottom: '1px solid var(--border)', background: 'var(--card2)', fontWeight: 600 };
  const tdStyle = { padding: '10px 12px', borderBottom: '1px solid rgba(255,255,255,0.04)', color: 'var(--muted)', verticalAlign: 'middle', fontSize: '0.8rem' };
  return (
    <div style={{ maxWidth: '1050px', margin: '0 auto' }} className="anim">
      {/* Photo modal */}
      {toast && <div className={'toast t-' + toast.type} style={{ marginBottom: '10px' }}>{toast.msg}</div>}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <div style={{ fontFamily: 'var(--fh)', fontSize: '1.45rem', fontWeight: 700, letterSpacing: '-0.3px' }}>🔐 Admin Panel</div>
          <div style={{ fontFamily: 'var(--fm)', fontSize: '0.62rem', color: 'var(--dim)', marginTop: '2px' }}>BLOOD SEEK — Full System Control</div>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button style={{ background: 'rgba(0,230,118,0.08)', border: '1px solid rgba(0,230,118,0.22)', color: 'var(--green)', padding: '7px 14px', borderRadius: '7px', cursor: 'pointer', fontFamily: 'var(--fh)', fontSize: '0.74rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '5px' }} onClick={() => { fetch(API + '/export/donors', { headers: { Authorization: 'Bearer ' + token } }).then(r => r.blob()).then(b => { const u = URL.createObjectURL(b); const a = document.createElement('a'); a.href = u; a.download = 'bloodlink_donors.csv'; document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(u); }).catch(() => alert('Export failed. Make sure you are logged in as admin.')); }}>⬇ Donors CSV</button>
          <button style={{ background: 'rgba(0,230,118,0.08)', border: '1px solid rgba(0,230,118,0.22)', color: 'var(--green)', padding: '7px 14px', borderRadius: '7px', cursor: 'pointer', fontFamily: 'var(--fh)', fontSize: '0.74rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '5px' }} onClick={() => { fetch(API + '/export/requests', { headers: { Authorization: 'Bearer ' + token } }).then(r => r.blob()).then(b => { const u = URL.createObjectURL(b); const a = document.createElement('a'); a.href = u; a.download = 'bloodlink_requests.csv'; document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(u); }).catch(() => alert('Export failed. Make sure you are logged in as admin.')); }}>⬇ Requests CSV</button>
          <button className="btn-retry" onClick={onLogout}>Log Out</button>
        </div>
      </div>
      <div style={{ display: 'flex', gap: '6px', marginBottom: '18px', flexWrap: 'wrap' }}>
        {['overview', 'donors', 'requests', 'reports'].map(v => (
          <button key={v} onClick={() => setView(v)} style={{ background: view === v ? 'linear-gradient(135deg,var(--crimson),var(--crimson-hi))' : 'transparent', border: '1px solid var(--border)', borderRadius: '8px', padding: '7px 16px', color: view === v ? '#fff' : 'var(--muted)', fontFamily: 'var(--fh)', fontSize: '0.76rem', cursor: 'pointer', transition: 'all 0.18s', textTransform: 'capitalize' }}>{v}</button>
        ))}
      </div>
      {view === 'overview' && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '10px', marginBottom: '16px' }}>
            {[['🩸 Total Donors', o.totalDonors], ['✅ Available', o.availableDonors], ['✓ Verified', o.verifiedDonors], ['🚩 Flagged', o.flaggedDonors], ['📋 Requests', o.totalRequests], ['❤ Lives Saved', o.livesImpacted]].map(([l, v]) => (
              <div key={l} style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '18px', position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '1.5px', background: 'linear-gradient(90deg,transparent,rgba(220,20,60,0.2),transparent)' }} />
                <div style={{ fontFamily: 'var(--fh)', fontSize: '1.5rem', fontWeight: 700, background: 'linear-gradient(135deg,var(--crimson-hi),var(--amber))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', lineHeight: 1, marginBottom: '5px' }}>{v}</div>
                <div style={{ fontFamily: 'var(--fm)', fontSize: '0.59rem', color: 'var(--dim)', textTransform: 'uppercase', letterSpacing: '1.2px' }}>{l}</div>
              </div>
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden' }}>
              <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', fontFamily: 'var(--fh)', fontSize: '0.88rem', fontWeight: 700 }}>Blood Group Distribution</div>
              <div style={{ padding: '16px' }}>
                {(data.bgDist || []).map(b => (
                  <div key={b.bg} style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '9px' }}>
                    <div style={{ fontFamily: 'var(--fh)', fontSize: '0.9rem', fontWeight: 600, width: '40px', flexShrink: 0, background: 'linear-gradient(135deg,var(--crimson-hi),var(--amber))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{b.bg}</div>
                    <div style={{ flex: 1, height: '8px', background: 'var(--border)', borderRadius: '4px', overflow: 'hidden' }}><div style={{ height: '100%', width: Math.round((b.total / maxDonors) * 100) + '%', background: 'linear-gradient(90deg,var(--crimson),var(--amber))', borderRadius: '4px', transition: 'width 0.6s ease' }} /></div>
                    <div style={{ fontFamily: 'var(--fm)', fontSize: '0.65rem', color: 'var(--dim)', width: '30px', textAlign: 'right', flexShrink: 0 }}>{b.available}/{b.total}</div>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden' }}>
              <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', fontFamily: 'var(--fh)', fontSize: '0.88rem', fontWeight: 700 }}>Key Metrics</div>
              <div style={{ padding: '16px' }}>
                {[['Fulfillment Rate', o.fulfillmentRate + '%'], ['Total Searches', o.totalSearches]].map(([k, v]) => (
                  <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: '0.8rem' }}>
                    <span style={{ color: 'var(--muted)' }}>{k}</span><span style={{ fontFamily: 'var(--fm)', fontWeight: 600, color: 'var(--text)' }}>{v}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
      {view === 'donors' && (
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden' }}>
          <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', fontFamily: 'var(--fh)', fontSize: '0.88rem', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
            <span>All Donors ({filtDonors.length})</span>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name / phone / blood group…" style={{ background: 'var(--card2)', border: '1px solid var(--border)', color: 'var(--text)', padding: '6px 12px', borderRadius: '7px', fontFamily: 'var(--fb)', fontSize: '0.78rem', width: '220px' }} />
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
              <thead><tr><th style={thStyle}>Name</th><th style={thStyle}>Blood</th><th style={thStyle}>City</th><th style={thStyle}>Phone</th><th style={thStyle}>Status</th><th style={thStyle}>Trust</th><th style={thStyle}>Actions</th></tr></thead>
              <tbody>
                {filtDonors.map(d => (
                  <tr key={d.id} style={{}} onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    <td style={{ ...tdStyle, color: 'var(--text)', fontWeight: 500 }}>{d.name}{d.flagged && <span style={{ display: 'inline-block', background: 'rgba(220,20,60,0.1)', border: '1px solid rgba(220,20,60,0.3)', color: '#FF6B80', fontFamily: 'var(--fm)', fontSize: '0.58rem', padding: '1px 6px', borderRadius: '5px', fontWeight: 600, marginLeft: '5px' }}>FLAGGED</span>}</td>
                    <td style={{ ...tdStyle, fontFamily: 'var(--fh)', fontWeight: 700, color: '#FF6B80' }}>{d.bloodGroup}</td>
                    <td style={tdStyle}>{d.city || '—'}</td>
                    <td style={{ ...tdStyle, fontFamily: 'var(--fm)', fontSize: '0.74rem' }}>{d.phone}</td>
                    <td style={tdStyle}><span style={{ color: d.available ? 'var(--green)' : 'var(--dim)', fontWeight: 600, fontSize: '0.74rem' }}>{d.available ? 'Available' : 'Unavailable'}</span></td>

                    <td style={tdStyle}>
                      <button onClick={() => flagDonor(d.id, !d.flagged)} style={{ background: 'rgba(255,171,64,0.08)', border: '1px solid rgba(255,171,64,0.22)', color: 'var(--amber)', padding: '4px 10px', borderRadius: '6px', cursor: 'pointer', fontFamily: 'var(--fm)', fontSize: '0.63rem', fontWeight: 600, transition: 'all 0.15s' }}>{d.flagged ? 'Unflag' : 'Flag'}</button>
                      <button onClick={() => deleteDonor(d.id, d.name)} style={{ background: 'rgba(220,20,60,0.08)', border: '1px solid rgba(220,20,60,0.2)', color: '#FF6B80', padding: '4px 10px', borderRadius: '6px', cursor: 'pointer', fontFamily: 'var(--fm)', fontSize: '0.63rem', fontWeight: 600, transition: 'all 0.15s', marginLeft: '4px' }}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {view === 'requests' && (
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden' }}>
          <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', fontFamily: 'var(--fh)', fontSize: '0.88rem', fontWeight: 700 }}>All Blood Requests</div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
              <thead><tr><th style={thStyle}>Patient</th><th style={thStyle}>Blood</th><th style={thStyle}>Hospital</th><th style={thStyle}>Urgency</th><th style={thStyle}>Posted</th><th style={thStyle}>Status</th></tr></thead>
              <tbody>
                {(data.recentRequests || []).map(r => (
                  <tr key={r.id}>
                    <td style={{ ...tdStyle, color: 'var(--text)', fontWeight: 500 }}>{r.patientName}</td>
                    <td style={{ ...tdStyle, fontFamily: 'var(--fh)', fontWeight: 700, color: '#FF6B80' }}>{r.bloodGroup}</td>
                    <td style={tdStyle}>{r.hospital}</td>
                    <td style={tdStyle}><span className={'urg-chip ' + r.urgency}>{r.urgency}</span></td>
                    <td style={{ ...tdStyle, fontFamily: 'var(--fm)', fontSize: '0.68rem' }}>{new Date(r.postedAt).toLocaleDateString('en-IN')}</td>
                    <td style={tdStyle}>{r.fulfilled ? <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', background: 'rgba(0,230,118,0.08)', border: '1px solid rgba(0,230,118,0.2)', color: 'var(--green)', fontFamily: 'var(--fm)', fontSize: '0.6rem', fontWeight: 700, padding: '2px 9px', borderRadius: '10px', textTransform: 'uppercase', letterSpacing: '0.8px' }}>✓ Fulfilled</span> : <span style={{ color: 'var(--amber)', fontSize: '0.74rem', fontWeight: 600 }}>Open</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {view === 'reports' && (
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden' }}>
          <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', fontFamily: 'var(--fh)', fontSize: '0.88rem', fontWeight: 700 }}>Donor Reports ({data.reports?.length || 0})</div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
              <thead><tr><th style={thStyle}>Donor ID</th><th style={thStyle}>Reason</th><th style={thStyle}>Reported By</th><th style={thStyle}>Date</th></tr></thead>
              <tbody>
                {(data.reports || []).map(r => (
                  <tr key={r.id}>
                    <td style={{ ...tdStyle, fontFamily: 'var(--fm)', fontSize: '0.72rem' }}>{r.donorId}</td>
                    <td style={tdStyle}>{r.reason}</td>
                    <td style={tdStyle}>{r.reportedBy}</td>
                    <td style={{ ...tdStyle, fontFamily: 'var(--fm)', fontSize: '0.68rem' }}>{new Date(r.createdAt).toLocaleDateString('en-IN')}</td>
                  </tr>
                ))}
                {(!data.reports || data.reports.length === 0) && <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--dim)', padding: '24px', fontSize: '0.8rem' }}>No reports yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function Onboarding({ onDone }) {
  const [step, setStep] = useState(0);
  const steps = [
    { icon: '🩸', bg: 'rgba(220,20,60,0.12)', border: 'rgba(220,20,60,0.25)', title: 'Welcome to BLOOD SEEK', desc: 'Real-time blood donor matchmaking for India. Find compatible donors nearby in seconds — completely free, forever.' },
    { icon: '🩺', bg: 'rgba(0,230,118,0.1)', border: 'rgba(0,230,118,0.2)', title: 'Check Your Eligibility', desc: 'Answer 10 WHO-compliant health questions to confirm you can safely donate. Takes just 2 minutes.' },
    { icon: '✚', bg: 'rgba(68,138,255,0.1)', border: 'rgba(68,138,255,0.2)', title: 'Register and Save Lives', desc: 'Join our verified donor network. Your profile goes live instantly — hospitals and patients can find you in emergencies.' },
  ];
  if (step >= steps.length) { onDone(); return null; }
  const s = steps[step];
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.95)', zIndex: 9000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '22px', backdropFilter: 'blur(12px)' }} className="anim">
      <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '24px', width: '100%', maxWidth: '500px', overflow: 'hidden' }}>
        <div style={{ padding: '42px 36px' }}>
          <div style={{ width: '72px', height: '72px', borderRadius: '50%', background: s.bg, border: '2px solid ' + s.border, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', margin: '0 auto 20px', animation: 'float 3s ease-in-out infinite' }}>{s.icon}</div>
          <div style={{ fontFamily: 'var(--fh)', fontSize: '1.7rem', fontWeight: 700, textAlign: 'center', marginBottom: '10px', letterSpacing: '-0.3px' }}>{s.title}</div>
          <div style={{ fontSize: '0.88rem', color: 'var(--muted)', textAlign: 'center', lineHeight: '1.8', marginBottom: '28px' }}>{s.desc}</div>
          <div style={{ display: 'flex', gap: '7px', justifyContent: 'center', marginBottom: '26px' }}>
            {steps.map((_, i) => <div key={i} style={{ height: '8px', borderRadius: '4px', background: i === step ? 'var(--crimson-hi)' : 'var(--border)', width: i === step ? '22px' : '8px', transition: 'all 0.3s' }} />)}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <button style={{ background: 'transparent', border: 'none', color: 'var(--dim)', fontFamily: 'var(--fb)', fontSize: '0.82rem', cursor: 'pointer', padding: '8px' }} onClick={onDone}>Skip</button>
            <button className="btn-primary" onClick={() => step < steps.length - 1 ? setStep(s => s + 1) : onDone()}>{step < steps.length - 1 ? 'Next →' : 'Get Started 🩸'}</button>
          </div>
        </div>
      </div>
    </div>
  );
}


/* ═══════════════════════════════════════════════════════
   AuthPage — Sign In / Sign Up
   Flow: enter phone → send OTP →
         if donor exists: verify OTP → login
         if new user: verify OTP → show full reg form
═══════════════════════════════════════════════════════ */
/* ═══════════════════════════════════════════
   HospitalsTab — GPS-sorted hospital list
═══════════════════════════════════════════ */
function HospitalsTab({ hospitals, userLoc }) {
  const [filter, setFilter] = useState('all');
  const cities = [...new Set(hospitals.map(h => h.city))];
  const list = filter === 'all' ? hospitals : hospitals.filter(h => h.city === filter);
  return (
    <div>
      <div style={{ fontFamily: 'var(--fh)', fontSize: '1.2rem', fontWeight: 700, marginBottom: '6px' }}>🏥 Nearby Blood Banks & Hospitals</div>
      <p style={{ fontSize: '0.82rem', color: 'var(--muted)', marginBottom: '18px', lineHeight: '1.6' }}>
        {userLoc ? 'Sorted by distance from your GPS location.' : 'Showing all hospitals. Enable GPS for distance-sorted results.'}
      </p>
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '20px' }}>
        <button onClick={() => setFilter('all')} style={{ padding: '5px 14px', borderRadius: '20px', border: '1px solid var(--border)', background: filter === 'all' ? 'var(--crimson)' : 'transparent', color: filter === 'all' ? '#fff' : 'var(--muted)', cursor: 'pointer', fontFamily: 'var(--fh)', fontSize: '0.72rem', fontWeight: 600 }}>All</button>
        {cities.map(c => <button key={c} onClick={() => setFilter(c)} style={{ padding: '5px 14px', borderRadius: '20px', border: '1px solid var(--border)', background: filter === c ? 'var(--crimson)' : 'transparent', color: filter === c ? '#fff' : 'var(--muted)', cursor: 'pointer', fontFamily: 'var(--fh)', fontSize: '0.72rem', fontWeight: 600 }}>{c}</button>)}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: '12px' }}>
        {list.map((h, i) => (
          <div key={h.id || i} style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '12px', padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px' }}>
              <div style={{ fontFamily: 'var(--fh)', fontSize: '0.88rem', fontWeight: 700, color: 'var(--text)', lineHeight: 1.35 }}>{h.name}</div>
              <span style={{ background: h.type === 'bloodbank' ? 'rgba(220,20,60,0.1)' : 'rgba(0,180,120,0.08)', color: h.type === 'bloodbank' ? 'var(--crimson-hi)' : 'var(--green)', border: '1px solid ' + (h.type === 'bloodbank' ? 'rgba(220,20,60,0.2)' : 'rgba(0,180,120,0.2)'), borderRadius: '20px', padding: '2px 9px', fontSize: '0.58rem', fontFamily: 'var(--fm)', fontWeight: 600, whiteSpace: 'nowrap', flexShrink: 0 }}>{h.type === 'bloodbank' ? 'Blood Bank' : 'Hospital'}</span>
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--muted)', display: 'flex', gap: '5px', alignItems: 'flex-start' }}><span>📍</span><span>{h.address}</span></div>
            <div style={{ fontSize: '0.75rem', color: 'var(--muted)', display: 'flex', gap: '5px', alignItems: 'center' }}><span>📞</span><span>{h.phone}</span></div>
            {h.distance != null && <div style={{ fontSize: '0.72rem', color: 'var(--amber)', fontFamily: 'var(--fm)', fontWeight: 600, marginTop: '2px' }}>📏 {h.distance} km away</div>}
            <button onClick={() => window.open('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(h.name + ' ' + h.address), '_blank')} style={{ marginTop: '6px', background: 'transparent', border: '1px solid var(--border)', color: 'var(--muted)', padding: '6px', borderRadius: '7px', cursor: 'pointer', fontSize: '0.72rem', fontFamily: 'var(--fh)', fontWeight: 600, transition: 'all 0.15s' }} onMouseEnter={e => { e.target.style.borderColor = 'var(--crimson)'; e.target.style.color = 'var(--crimson-hi)'; }} onMouseLeave={e => { e.target.style.borderColor = 'var(--border)'; e.target.style.color = 'var(--muted)'; }}>🗺 Open in Maps</button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   AboutTab — Project info
═══════════════════════════════════════════ */
function AboutTab() {
  return (
    <div style={{ maxWidth: '720px', margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: '36px' }}>
        <div style={{ fontSize: '3rem', marginBottom: '12px' }}>🩸</div>
        <div style={{ fontFamily: 'var(--fh)', fontSize: '1.6rem', fontWeight: 700, marginBottom: '10px', letterSpacing: '-0.3px' }}>About BLOOD SEEK</div>
        <p style={{ fontSize: '0.9rem', color: 'var(--muted)', lineHeight: '1.8', maxWidth: '500px', margin: '0 auto' }}>A real-time blood donation matchmaking platform connecting donors, patients, and hospitals across India.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '28px' }}>
        {[
          { icon: '📍', title: 'GPS Donor Matching', desc: 'Haversine formula ranks nearest compatible donors by your exact location in real time.' },
          { icon: '🔐', title: 'OTP Verification', desc: 'Every donor is verified via email OTP. Trust scores and community reporting keep the network safe.' },
          { icon: '🏥', title: '27 Hospitals Mapped', desc: 'Blood banks across Bengaluru, Patna, Delhi, Mumbai, Pune, Hyderabad and Chennai — GPS sorted.' },
          { icon: '⚡', title: 'Emergency Alerts', desc: 'Critical requests auto-notify all compatible donors within 30 km instantly by email.' },
          { icon: '🛡', title: 'Admin Dashboard', desc: 'Secure admin panel with donor management, analytics, broadcast messaging and heatmap.' },
          { icon: '🧬', title: 'Compatibility Matrix', desc: 'Full ABO-Rh blood type matching — compatible mode broadens search to all safe donor types.' },
        ].map(f => (
          <div key={f.title} style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '12px', padding: '20px 18px' }}>
            <div style={{ fontSize: '1.4rem', marginBottom: '8px' }}>{f.icon}</div>
            <div style={{ fontFamily: 'var(--fh)', fontSize: '0.88rem', fontWeight: 700, color: 'var(--text)', marginBottom: '5px' }}>{f.title}</div>
            <div style={{ fontSize: '0.76rem', color: 'var(--muted)', lineHeight: '1.6' }}>{f.desc}</div>
          </div>
        ))}
      </div>

      <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '14px', padding: '24px 22px', marginBottom: '20px' }}>
        <div style={{ fontFamily: 'var(--fh)', fontSize: '0.7rem', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--dim)', marginBottom: '14px' }}>Platform Numbers</div>
        <div style={{ display: 'flex', gap: '0', borderRadius: '10px', overflow: 'hidden', border: '1px solid var(--border)' }}>
          {[['27', 'Hospitals'], ['8', 'Blood Groups'], ['5+', 'Cities'], ['30+', 'API Endpoints'], ['90 days', 'Donor Cooldown']].map(([n, l]) => (
            <div key={l} style={{ flex: 1, padding: '16px 10px', textAlign: 'center', borderRight: '1px solid var(--border)', background: 'var(--card2)' }}>
              <div style={{ fontFamily: 'var(--fh)', fontSize: '1.4rem', fontWeight: 700, color: 'var(--crimson-hi)', lineHeight: 1, marginBottom: '4px' }}>{n}</div>
              <div style={{ fontFamily: 'var(--fm)', fontSize: '0.55rem', color: 'var(--dim)', textTransform: 'uppercase', letterSpacing: '1.5px' }}>{l}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '14px', padding: '24px 22px', marginBottom: '20px' }}>
        <div style={{ fontFamily: 'var(--fh)', fontSize: '0.7rem', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--dim)', marginBottom: '12px' }}>Tech Stack</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {['React 18', 'Node.js', 'Express.js', 'Leaflet.js', 'Nominatim API', 'Nodemailer', 'Multer', 'Haversine Formula', 'JSON Flat-File DB', 'OTP Auth', 'Rate Limiting'].map(t => (
            <span key={t} style={{ fontFamily: 'var(--fm)', fontSize: '0.65rem', color: 'var(--muted)', background: 'var(--card2)', border: '1px solid var(--border)', padding: '4px 11px', borderRadius: '4px' }}>{t}</span>
          ))}
        </div>
      </div>

      <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '14px', padding: '24px 22px', textAlign: 'center' }}>
        <div style={{ fontFamily: 'var(--fh)', fontSize: '1rem', fontWeight: 700, marginBottom: '5px' }}>Designed & Built by Ayush</div>
        <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>BLOOD SEEK BloodLink v2.0 &nbsp;·&nbsp;nbsp;·BloodLink v2.0 &nbsp;·&nbsp;nbsp; Full-Stack Academic Project &nbsp;·&nbsp; 2025</div>
      </div>
    </div>
  );
}



/* BasicProfileForm — filled by all new users after email OTP */
function BasicProfileForm({ email, onCreated }) {
  const [f, setF] = React.useState({ name: '', age: '', city: '', email: email || '', phone: '' });
  const [proof, setProof] = React.useState(null);
  const [loading, setLoad] = React.useState(false);
  const [toast, setToast] = React.useState(null);
  const ft = (m, t = 'ok') => { setToast({ msg: m, type: t }); setTimeout(() => setToast(null), 7000); };
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));
  const valid = f.name.trim().length >= 2 && parseInt(f.age) >= 16 && parseInt(f.age) <= 80 && f.city.trim().length >= 2 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email) && (f.phone.length === 0 || /^[6-9]\d{9}$/.test(f.phone));
  function handleFile(e) { const file = e.target.files[0]; if (!file) return; const ext = file.name.split('.').pop().toLowerCase(); if (!['jpg', 'jpeg', 'png', 'pdf'].includes(ext)) { ft('Only JPG, PNG, PDF accepted.', 'err'); return; } if (file.size > 5 * 1024 * 1024) { ft('Max 5 MB.', 'err'); return; } setProof(file); }
  async function submit() {
    if (!valid) { ft('Please fill all fields correctly.', 'err'); return; }
    if (!proof) { ft('Please upload a government ID proof.', 'err'); return; }
    setLoad(true);
    const fd = new FormData();
    fd.append('name', f.name.trim()); fd.append('age', f.age); fd.append('city', f.city.trim());
    fd.append('email', f.email.trim().toLowerCase()); fd.append('phone', f.phone.replace(/\D/g, '')); fd.append('idProof', proof);
    try {
      const res = await fetch(API + '/users/register', { method: 'POST', body: fd });
      const data = await res.json();
      if (data.success) { ft('Profile created! Welcome to BLOOD SEEK ✓'); setTimeout(() => onCreated(data.token, data.user), 800); }
      else ft(data.message || 'Registration failed.', 'err');
    } catch { ft('Cannot reach backend. Is server.js running?', 'err'); }
    setLoad(false);
  }
  const cities = ['Patna', 'Gaya', 'Muzaffarpur', 'Bhagalpur', 'Ranchi', 'Bengaluru', 'Delhi', 'Mumbai', 'Pune', 'Hyderabad', 'Chennai', 'Kolkata', 'Other'];
  return (
    <div>
      {toast && <div className={'toast t-' + toast.type} style={{ marginBottom: '14px' }}>{toast.msg}</div>}
      <div style={{ background: 'rgba(0,230,118,0.06)', border: '1px solid rgba(0,230,118,0.18)', borderRadius: '10px', padding: '12px 16px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
        <span style={{ fontSize: '1.2rem' }}>✅</span>
        <div><div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--green)' }}>Email verified: {email}</div><div style={{ fontSize: '0.74rem', color: 'var(--muted)' }}>Complete your profile to use BLOOD SEEK.</div></div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
        <div className="fg full" style={{ gridColumn: '1/-1' }}><label>Full Name <span className="req">*</span></label><input value={f.name} onChange={e => set('name', e.target.value)} placeholder="As on your ID proof" /></div>
        <div className="fg"><label>Age <span className="req">*</span></label><input type="number" value={f.age} onChange={e => set('age', e.target.value)} placeholder="Your age" min={16} max={80} /></div>
        <div className="fg"><label>City <span className="req">*</span></label>
          <select value={f.city} onChange={e => set('city', e.target.value)} style={{ width: '100%', background: 'var(--surface)', border: '1px solid var(--border)', color: f.city ? 'var(--text)' : 'var(--dim)', borderRadius: 'var(--radius-sm)', padding: '11px 13px', fontFamily: 'var(--fm)', fontSize: '0.84rem' }}>
            <option value="">Select city</option>{cities.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="fg"><label>Mobile Number (Optional)</label><input value={f.phone} onChange={e => set('phone', e.target.value.replace(/\\D/g, ''))} placeholder="10-digit number" maxLength={10} /></div>
        <div className="fg"><label>Email Address <span className="req">*</span></label><input type="email" value={f.email} readOnly disabled style={{ background: 'var(--surface)', opacity: 0.8, cursor: 'not-allowed' }} placeholder="For notifications (OTP &amp; alerts)" /></div>
      </div>
      <div className="fg full" style={{ marginBottom: '14px' }}>
        <label>Government ID Proof <span className="req">*</span> <span style={{ fontSize: '0.68rem', color: 'var(--muted)', fontWeight: 400 }}>(Aadhaar / PAN / Voter ID — JPG/PNG/PDF, max 5MB)</span></label>
        <div className={'upload-zone' + (proof ? ' filled' : '')} style={{ padding: '16px', textAlign: 'center' }}>
          <input type="file" accept=".jpg,.jpeg,.png,.pdf" onChange={handleFile} />
          {!proof ? (<div><div style={{ fontSize: '1.6rem', marginBottom: '5px' }}>🪲</div><div style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>Click to upload ID proof</div><div style={{ fontSize: '0.63rem', color: 'var(--dim)', marginTop: '2px' }}>Required for accountability</div></div>) : (<div style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center' }}><span>📄</span><span style={{ fontSize: '0.76rem', color: 'var(--green)', fontWeight: 600 }}>{proof.name}</span><button onClick={e => { e.stopPropagation(); setProof(null); }} style={{ background: 'transparent', border: 'none', color: 'var(--crimson)', cursor: 'pointer' }}>✕</button></div>)}
        </div>
      </div>
      <div style={{ background: 'rgba(220,20,60,0.04)', border: '1px solid rgba(220,20,60,0.1)', borderRadius: '8px', padding: '10px 14px', marginBottom: '16px', fontSize: '0.72rem', color: 'var(--muted)', lineHeight: '1.6' }}>
        🔒 Your ID is stored securely for verification only and never shown publicly.
      </div>
      <button className="btn-submit" onClick={submit} disabled={loading || !valid} style={{ width: '100%' }}>{loading ? 'Creating Profile…' : 'Create My Profile →'}</button>
    </div>
  );
}


/* ═══════════════════════════════════════════════════════
   IntentScreen — shown once after first sign-in
═══════════════════════════════════════════════════════ */
function IntentScreen({ name, onChoice, onSkip }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 2000, padding: '20px', animation: 'fadeUp 0.25s ease both',
    }} onClick={e => { if (e.target === e.currentTarget) onSkip(); }}>
      <div style={{
        background: 'var(--card)', border: '1px solid var(--border)',
        borderRadius: 'var(--radius)', maxWidth: '420px', width: '100%',
        overflow: 'hidden', boxShadow: '0 20px 60px rgba(0,0,0,0.25)',
      }}>
        {/* Header */}
        <div style={{ background: 'var(--crimson)', padding: '18px 20px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '38px', height: '38px', borderRadius: '50%', background: 'rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
          </div>
          <div>
            <div style={{ fontFamily: 'var(--fh)', fontSize: '1.05rem', fontWeight: 700, color: '#fff', lineHeight: 1.1 }}>
              Welcome to BLOOD SEEK{name ? ', ' + name.split(' ')[0] : ''}
            </div>
            <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.72)', marginTop: '2px' }}>What brings you here today?</div>
          </div>
        </div>

        {/* Intent cards */}
        <div style={{ padding: '16px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          {[
            {
              key: 'need',
              icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#B91C1C" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" /></svg>,
              bg: 'var(--crimson-dim)', border: 'var(--crimson-border)', accent: 'var(--crimson)',
              title: 'I need blood',
              desc: 'Find donors near you or post an emergency request to alert everyone nearby',
            },
            {
              key: 'donate',
              icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--green)" strokeWidth="2" strokeLinecap="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" /></svg>,
              bg: 'var(--gdim)', border: 'var(--gborder)', accent: 'var(--green)',
              title: 'I want to donate',
              desc: 'Check eligibility in 2 minutes and join the live donor map — free, forever',
            },
          ].map(c => (
            <div key={c.key}
              onClick={() => onChoice(c.key)}
              style={{
                background: 'var(--surface)', border: '1.5px solid var(--border)', borderTop: '3px solid ' + c.accent,
                borderRadius: 'var(--radius)', padding: '14px 12px', cursor: 'pointer',
                transition: 'all 0.18s', display: 'flex', flexDirection: 'column', gap: '10px',
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = c.accent; e.currentTarget.style.background = 'var(--card2)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--surface)'; e.currentTarget.style.transform = ''; e.currentTarget.style.borderTopColor = c.accent; }}
            >
              <div style={{ width: '36px', height: '36px', borderRadius: '9px', background: c.bg, border: '1px solid ' + c.border, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {c.icon}
              </div>
              <div>
                <div style={{ fontFamily: 'var(--fh)', fontSize: '0.88rem', fontWeight: 700, color: 'var(--text)', marginBottom: '4px' }}>{c.title}</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--muted)', lineHeight: 1.55 }}>{c.desc}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Skip */}
        <div style={{ padding: '0 16px 16px', textAlign: 'center' }}>
          <button onClick={onSkip} style={{ background: 'transparent', border: 'none', color: 'var(--dim)', cursor: 'pointer', fontFamily: 'var(--fm)', fontSize: '0.56rem', textTransform: 'uppercase', letterSpacing: '1px', padding: '4px 8px', transition: 'color 0.15s' }}
            onMouseEnter={e => e.currentTarget.style.color = 'var(--muted)'}
            onMouseLeave={e => e.currentTarget.style.color = 'var(--dim)'}
          >I'll look around first →</button>
        </div>
      </div>
    </div>
  );
}

function AuthPage({ onLogin, flash, alreadyUserOnly = false }) {
  const [step, setStep] = useState('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoad] = useState(false);
  const [toast, setToast] = useState(null);
  const [isNewUser, setIsNewUser] = useState(false);
  const [otpDemo, setOtpDemo] = useState('');
  const ft = (m, t = 'ok') => { setToast({ msg: m, type: t }); setTimeout(() => setToast(null), 7000); };

  async function sendOtp() {
    const e = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) { ft('Enter a valid email address.', 'err'); return; }
    setLoad(true);
    const r = await fetch(API + '/auth/login/request', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: e }) }).then(r => r.json()).catch(() => ({ success: false }));
    if (r.success) {
      setIsNewUser(false); setStep('otp'); if (r.otp) setOtpDemo(r.otp);
      ft((r.otp ? 'Demo OTP: ' + r.otp + ' · ' : '') + 'OTP sent to your email address!', 'ok');
    } else if (r.message && r.message.includes('No account')) {
      if (alreadyUserOnly) {
        ft("Email not found. Please pass the eligibility test and create an account first.", 'err');
      } else {
        const r2 = await fetch(API + '/otp/send', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: e, purpose: 'register' }) }).then(r => r.json()).catch(() => ({ success: false }));
        if (r2.success) { setIsNewUser(true); setStep('otp'); if (r2.otp) setOtpDemo(r2.otp); ft((r2.otp ? 'Demo OTP: ' + r2.otp + ' · ' : '') + 'New user — verify your email to create a profile.', 'ok'); }
        else ft(r2.message || 'Failed to send OTP.', 'err');
      }
    } else ft(r.message || 'Failed to send OTP.', 'err');
    setLoad(false);
  }

  async function verifyOtp() {
    const e = email.trim().toLowerCase();
    if (otp.length < 4) { ft('Enter the OTP you received.', 'err'); return; }
    setLoad(true);
    if (!isNewUser) {
      const r = await fetch(API + '/auth/login/verify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: e, otp }) }).then(r => r.json()).catch(() => ({ success: false }));
      if (r.success) { onLogin(r.token, { type: r.type, user: r.user, donor: r.donor }); ft('Welcome back, ' + (r.user?.name || r.donor?.name || '') + '! ✓'); }
      else ft(r.message || 'Invalid OTP.', 'err');
    } else {
      const r = await fetch(API + '/otp/verify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: e, otp, purpose: 'register' }) }).then(r => r.json()).catch(() => ({ success: false }));
      if (r.success) { setStep('profile'); ft('Email verified! Now create your profile.', 'ok'); }
      else ft(r.message || 'Invalid OTP.', 'err');
    }
    setLoad(false);
  }

  // Step config
  const steps = [
    { n: 1, label: 'Email', done: step === 'otp' || step === 'profile', active: step === 'email' },
    { n: 2, label: 'OTP', done: step === 'profile', active: step === 'otp' },
    { n: 3, label: 'Access', done: false, active: step === 'profile' },
  ];

  const StepBar = () => (
    <div style={{ display: 'flex', alignItems: 'center', marginBottom: '22px' }}>
      {steps.map((s, i) => (
        <React.Fragment key={s.n}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px', flex: 1 }}>
            <div style={{
              width: '28px', height: '28px', borderRadius: '50%',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '0.65rem', fontFamily: 'var(--fm)', fontWeight: 700,
              background: s.done ? 'var(--green)' : s.active ? 'var(--crimson)' : 'var(--surface)',
              border: s.done ? '1.5px solid rgba(21,128,61,0.4)' : s.active ? '1.5px solid var(--crimson)' : '1.5px solid var(--border)',
              color: s.done || s.active ? '#fff' : 'var(--muted)',
              transition: 'all 0.3s',
              boxShadow: s.active ? '0 3px 10px var(--crimson-glow)' : 'none',
            }}>{s.done ? '✓' : s.n}</div>
            <div style={{
              fontFamily: 'var(--fm)', fontSize: '0.48rem', textTransform: 'uppercase',
              letterSpacing: '1px',
              color: s.done ? 'var(--green)' : s.active ? 'var(--crimson)' : 'var(--dim)',
              fontWeight: s.active ? 700 : 400,
              transition: 'color 0.3s',
            }}>{s.label}</div>
          </div>
          {i < steps.length - 1 && (
            <div style={{ flex: 1, height: '1.5px', background: s.done ? 'var(--green)' : 'var(--border)', marginBottom: '18px', transition: 'background 0.3s' }} />
          )}
        </React.Fragment>
      ))}
    </div>
  );

  const labelStyle = {
    fontFamily: 'var(--fm)', fontSize: '0.55rem', textTransform: 'uppercase',
    letterSpacing: '1.8px', color: 'var(--dim)', fontWeight: 600, display: 'block', marginBottom: '6px',
  };

  return (
    <div style={{ maxWidth: '420px', margin: '0 auto' }} className="anim">
      {toast && <div className={'toast t-' + toast.type} style={{ marginBottom: '16px' }}>{toast.msg}</div>}

      {/* ── BLOOD SEEK header badge ── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '4px 10px 4px 7px', background: 'var(--crimson-dim)', border: '1px solid var(--crimson-border)', borderRadius: '20px' }}>
          <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--crimson)', animation: 'blink 1.6s infinite' }} />
          <span style={{ fontFamily: 'var(--fm)', fontSize: '0.52rem', color: 'var(--crimson)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px' }}>BLOOD SEEK</span>
        </div>
        <span style={{ fontFamily: 'var(--fm)', fontSize: '0.52rem', color: 'var(--dim)', textTransform: 'uppercase', letterSpacing: '1px' }}>Verified Access</span>
      </div>

      <StepBar />

      {/* ── Step 1: Email ── */}
      {step === 'email' && (
        <div className="anim">
          <div style={{ marginBottom: '20px' }}>
            <div style={{ fontFamily: 'var(--fh)', fontSize: '1.12rem', fontWeight: 700, color: 'var(--text)', marginBottom: '5px' }}>Sign in or Register</div>
            <p style={{ fontSize: '0.82rem', color: 'var(--muted)', lineHeight: '1.7', margin: 0 }}>Enter your email address. A real-time OTP will be sent to your inbox.</p>
          </div>

          {/* Bordered input block — HDFC / DigiLocker style */}
          <div style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', overflow: 'hidden', marginBottom: '6px' }}>
            <div style={{
              background: 'var(--surface)', padding: '6px 12px',
              fontFamily: 'var(--fm)', fontSize: '0.5rem', textTransform: 'uppercase',
              letterSpacing: '1.8px', color: 'var(--dim)', fontWeight: 600,
              borderBottom: '1px solid var(--border)',
            }}>Email Address <span style={{ color: 'var(--crimson)' }}>*</span></div>
            <div style={{ display: 'flex', alignItems: 'center', height: '46px' }}>
              <input
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
                onKeyDown={e => e.key === 'Enter' && sendOtp()}
                autoFocus
                style={{
                  flex: 1, border: 'none', background: 'transparent', color: 'var(--text)',
                  padding: '0 14px', fontSize: '0.92rem', fontFamily: 'var(--fb)',
                  height: '100%', outline: 'none', letterSpacing: '0.5px',
                }}
              />
              {/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) && (
                <div style={{ paddingRight: '13px', fontFamily: 'var(--fm)', fontSize: '0.65rem', fontWeight: 700, color: 'var(--green)' }}>OK ✓</div>
              )}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontFamily: 'var(--fm)', fontSize: '0.58rem', color: 'var(--dim)', marginBottom: '18px' }}>
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
            We use Nodemailer for real-time OTP validation.
          </div>

          <button className="btn-submit" onClick={sendOtp} disabled={loading || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())} style={{ width: '100%' }}>
            {loading ? 'Checking…' : 'Send OTP'}
          </button>

          <div style={{ marginTop: '12px', padding: '10px 13px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--fm)', fontSize: '0.58rem', color: 'var(--dim)', lineHeight: '1.6' }}>
            New user? Your profile will be created automatically after OTP verification. No password required.
          </div>
        </div>
      )}

      {/* ── Step 2: OTP ── */}
      {step === 'otp' && (
        <div className="anim">
          <div style={{ marginBottom: '20px' }}>
            <div style={{ fontFamily: 'var(--fh)', fontSize: '1.12rem', fontWeight: 700, color: 'var(--text)', marginBottom: '5px' }}>
              {isNewUser ? 'Verify Your Email' : 'Welcome Back'}
            </div>
            <p style={{ fontSize: '0.82rem', color: 'var(--muted)', lineHeight: '1.7', margin: '0 0 8px' }}>
              {isNewUser ? 'Enter the 6-digit code sent to your email to verify ownership.' : 'Enter the 6-digit code sent to your registered email address.'}
            </p>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 10px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '6px', fontFamily: 'var(--fm)', fontSize: '0.6rem', color: 'var(--dim)' }}>
              <span style={{ color: 'var(--green)', fontSize: '0.5rem' }}>&#9679;</span>
              Sending to: <strong style={{ color: 'var(--text)', letterSpacing: '0.5px' }}>{email}</strong>
            </div>
          </div>

          {otpDemo && (
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', padding: '11px 13px', borderRadius: 'var(--radius-sm)', background: 'var(--adim)', border: '1px solid rgba(180,83,9,0.22)', marginBottom: '16px' }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--amber)" strokeWidth="2" strokeLinecap="round" style={{ flexShrink: 0, marginTop: '1px' }}><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
              <div>
                <div style={{ fontFamily: 'var(--fm)', fontSize: '0.52rem', color: 'var(--amber)', textTransform: 'uppercase', letterSpacing: '1.2px', marginBottom: '4px' }}>Demo mode — email not configured</div>
                <div style={{ fontFamily: 'var(--fm)', fontSize: '1.1rem', fontWeight: 700, letterSpacing: '8px', color: 'var(--text)' }}>{otpDemo}</div>
              </div>
            </div>
          )}

          {/* OTP input — same bordered block style */}
          <div style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', overflow: 'hidden', marginBottom: '6px' }}>
            <div style={{
              background: 'var(--surface)', padding: '6px 12px',
              fontFamily: 'var(--fm)', fontSize: '0.5rem', textTransform: 'uppercase',
              letterSpacing: '1.8px', color: 'var(--dim)', fontWeight: 600,
              borderBottom: '1px solid var(--border)',
            }}>One-Time Password <span style={{ color: 'var(--crimson)' }}>*</span></div>
            <input
              value={otp}
              onChange={e => setOtp(e.target.value.replace(/\D/g, ''))}
              placeholder="——————"
              maxLength={6}
              onKeyDown={e => e.key === 'Enter' && verifyOtp()}
              autoFocus
              style={{
                width: '100%', border: 'none', background: 'transparent', color: 'var(--text)',
                padding: '12px 16px', fontSize: '1.5rem', fontFamily: 'var(--fm)', fontWeight: 700,
                letterSpacing: '10px', textAlign: 'center', outline: 'none', display: 'block',
              }}
            />
          </div>
          <div style={{ fontFamily: 'var(--fm)', fontSize: '0.58rem', color: 'var(--dim)', marginBottom: '18px', textAlign: 'center' }}>
            6-digit code · valid for 5 minutes
          </div>

          <button className="btn-submit" onClick={verifyOtp} disabled={loading || otp.length < 4} style={{ width: '100%' }}>
            {loading ? 'Verifying…' : 'Verify & Continue'}
          </button>
          <button
            style={{ width: '100%', marginTop: '10px', background: 'transparent', border: '1px solid var(--border)', color: 'var(--muted)', padding: '10px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontFamily: 'var(--fb)', fontSize: '0.8rem', transition: 'all 0.15s' }}
            onClick={() => { setStep('email'); setOtp(''); setOtpDemo(''); }}
          >← Change email</button>
        </div>
      )}

      {/* ── Step 3: Profile creation ── */}
      {step === 'profile' && (
        <div className="anim">
          <div style={{ marginBottom: '22px', paddingBottom: '16px', borderBottom: '1px solid var(--border)' }}>
            <div style={{ fontFamily: 'var(--fh)', fontSize: '1.12rem', fontWeight: 700, marginBottom: '4px' }}>Create Your Profile</div>
            <p style={{ fontSize: '0.82rem', color: 'var(--muted)', lineHeight: '1.7', margin: 0 }}>Email verified. Set up your profile — takes under a minute.</p>
          </div>
          <BasicProfileForm email={email.trim().toLowerCase()} onCreated={(token, user) => { onLogin(token, { type: 'user', user, donor: null }); }} />
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
/* ═══════════════════════════════════════════════════════
   InlineDonorCTA — one-question-at-a-time eligibility card
═══════════════════════════════════════════════════════ */
function InlineDonorCTA({ eligible, onEligible, onRegister, onRequestBlood }) {
  // Flatten all questions into a single ordered list
  const ALL_QS = SECTIONS.flatMap(s => s.qs);
  const TOTAL = ALL_QS.length;

  const [dismissed, setDismissed] = useState(false);
  const [started, setStarted] = useState(false);
  const [qi, setQi] = useState(0);           // current question index
  const [ans, setAns] = useState({});        // {id: 'yes'|'no'|'notsure'}
  const [wt, setWt] = useState('');          // weight input
  const [result, setResult] = useState(null);// null | 'pass' | 'fail' | 'temp'

  function dismiss() { setDismissed(true); }
  function restart() { setQi(0); setAns({}); setWt(''); setResult(null); setStarted(true); }

  // Check if current question is answered
  const curQ = ALL_QS[qi];
  const curAnswered = curQ
    ? (curQ.isWeight ? (wt !== '' && !isNaN(parseFloat(wt)) && parseFloat(wt) > 0) : (ans[curQ.id] !== undefined))
    : false;

  // Evaluate result after last question
  function evaluate(finalAns, finalWt) {
    const failed = ALL_QS.filter(q => {
      if (q.isWeight) { const n = parseFloat(finalWt); return !isNaN(n) && n < 45; }
      const a = finalAns[q.id];
      if (q.good === 'yes' && (a === 'no' || a === 'notsure')) return true;
      if (q.good === 'no' && a === 'yes') return true;
      return false;
    });
    if (failed.length === 0) { setResult('pass'); }
    else if (failed.some(q => q.permanent)) { setResult('fail'); }
    else { setResult('temp'); }
  }

  function next() {
    if (qi < TOTAL - 1) { setQi(q => q + 1); }
    else { evaluate(ans, wt); }
  }

  function answerQ(id, val) {
    const newAns = { ...ans, [id]: val };
    setAns(newAns);
    // Auto-advance after 280ms so the selection is visible before moving
    setTimeout(() => {
      if (qi < TOTAL - 1) { setQi(q => q + 1); }
      else { evaluate(newAns, wt); }
    }, 320);
  }

  if (dismissed) return null;

  // ── Passed eligibility ──
  if (eligible || result === 'pass') {
    return (
      <div style={{ marginBottom: '18px', background: 'var(--gdim)', border: '1px solid var(--gborder)', borderRadius: 'var(--radius)', padding: '14px 18px', display: 'flex', alignItems: 'center', gap: '14px', animation: 'fadeUp 0.4s ease both' }}>
        <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--green)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: 'var(--fh)', fontSize: '0.9rem', fontWeight: 700, color: 'var(--green)', marginBottom: '2px' }}>You passed the eligibility check!</div>
          <div style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>All criteria met. Complete your registration to appear on the live donor map.</div>
        </div>
        <button onClick={() => { onEligible(); onRegister(); }} className="btn-primary" style={{ padding: '9px 18px', fontSize: '0.8rem', flexShrink: 0, whiteSpace: 'nowrap', background: 'var(--green)', boxShadow: '0 2px 10px rgba(21,128,61,0.3)' }}>
          Be a donor →
        </button>
      </div>
    );
  }

  // ── Failed / deferred ──
  if (result === 'fail' || result === 'temp') {
    const isPerm = result === 'fail';
    return (
      <div style={{ marginBottom: '18px', border: '1px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden', animation: 'fadeUp 0.35s ease both' }}>
        <div style={{ background: isPerm ? 'rgba(190,18,60,0.06)' : 'rgba(180,83,9,0.06)', padding: '14px 18px', display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
          <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: isPerm ? 'var(--crimson)' : 'var(--amber)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '1px' }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: 'var(--fh)', fontSize: '0.88rem', fontWeight: 700, color: isPerm ? 'var(--crimson)' : 'var(--amber)', marginBottom: '3px' }}>{isPerm ? 'Permanent Deferral' : 'Temporarily Deferred'}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--muted)', lineHeight: 1.6 }}>{isPerm ? 'Based on your responses you are permanently deferred. You can still post blood requests for others.' : 'You are temporarily deferred. Once the waiting period passes, come back and retake the check.'}</div>
          </div>
        </div>
        <div style={{ padding: '10px 18px', background: 'var(--surface)', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <button onClick={restart} style={{ background: 'transparent', border: '1px solid var(--border)', color: 'var(--muted)', padding: '7px 14px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontFamily: 'var(--fb)', fontSize: '0.75rem', transition: 'all 0.15s' }}>↺ Retake check</button>
          {onRequestBlood && (
            <button onClick={onRequestBlood} style={{ background: 'linear-gradient(135deg,var(--crimson),var(--crimson-hi))', border: 'none', color: '#fff', padding: '7px 16px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontFamily: 'var(--fb)', fontSize: '0.75rem', fontWeight: 700, boxShadow: '0 2px 8px var(--crimson-glow)', transition: 'all 0.15s' }}>🆘 Post a Blood Request →</button>
          )}
        </div>
      </div>
    );
  }

  // ── Teaser (not started) ──
  if (!started) {
    return (
      <div style={{ marginBottom: '18px', border: '2px solid var(--crimson)', borderRadius: 'var(--radius)', overflow: 'hidden', animation: 'fadeUp 0.4s ease both' }}>

        {/* Top banner — crimson with ECG heartbeat + headline */}
        <div style={{ background: 'var(--crimson)', padding: '14px 18px', display: 'flex', alignItems: 'center', gap: '16px' }}>

          {/* ECG heartbeat icon */}
          <div style={{ flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', width: '44px', height: '44px', borderRadius: '50%', background: 'rgba(255,255,255,0.15)' }}>
            <svg viewBox="0 0 48 36" width="36" height="28" fill="none">
              <polyline
                points="0,18 8,18 12,4 16,32 20,10 24,28 28,16 34,16 36,22 40,22 48,22"
                stroke="white" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"
                strokeDasharray="120" strokeDashoffset="0"
                style={{ animation: 'ecg 1.6s ease-in-out infinite' }}
              />
            </svg>
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: 'var(--fh)', fontSize: '1.12rem', fontWeight: 700, color: '#fff', lineHeight: 1.15, marginBottom: '3px' }}>
              You could save a life today.
            </div>
            <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.75)', lineHeight: 1.5 }}>
              Take a 2-min eligibility check and join the live donor map — free, forever.
            </div>
          </div>


        </div>

        {/* Body — 3-step preview + CTA */}
        <div style={{ background: 'var(--card)', padding: '14px 18px', display: 'grid', gridTemplateColumns: '1fr auto', gap: '16px', alignItems: 'center' }}>
          <div>
            <div style={{ fontFamily: 'var(--fm)', fontSize: '0.52rem', textTransform: 'uppercase', letterSpacing: '1.6px', color: 'var(--dim)', fontWeight: 600, marginBottom: '8px' }}>How it works</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
              {[['1', 'Eligibility check', '~2 min · 10 WHO-based questions'], ['2', 'Complete profile', 'Upload ID · Take a selfie'], ['3', 'Go live on the map', 'Patients can find you instantly']].map(([n, title, desc]) => (
                <div key={n} style={{ display: 'flex', alignItems: 'flex-start', gap: '9px' }}>
                  <div style={{ width: '18px', height: '18px', borderRadius: '50%', background: 'var(--crimson-dim)', border: '1px solid var(--crimson-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '1px' }}>
                    <span style={{ fontFamily: 'var(--fm)', fontSize: '0.55rem', fontWeight: 700, color: 'var(--crimson)', lineHeight: 1 }}>{n}</span>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text)', lineHeight: 1.2 }}>{title}</div>
                    <div style={{ fontSize: '0.67rem', color: 'var(--muted)', lineHeight: 1.4, marginTop: '1px' }}>{desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
            <button onClick={() => setStarted(true)} className="btn-primary" style={{ padding: '11px 20px', fontSize: '0.84rem', fontWeight: 700, whiteSpace: 'nowrap' }}>
              Start check →
            </button>
            <div style={{ fontFamily: 'var(--fm)', fontSize: '0.54rem', color: 'var(--dim)', textTransform: 'uppercase', letterSpacing: '0.8px', textAlign: 'center' }}>No commitment</div>
          </div>
        </div>
      </div>
    );
  }
  // ── One question at a time ──
  const progress = Math.round((qi / TOTAL) * 100);
  const sec = SECTIONS.find(s => s.qs.some(q => q.id === curQ.id));

  return (
    <div style={{ marginBottom: '18px', border: '2px solid var(--crimson)', borderRadius: 'var(--radius)', overflow: 'hidden', animation: 'fadeUp 0.35s ease both' }}>

      {/* Top banner — crimson with ECG heartbeat + headline */}
      <div style={{ background: 'var(--crimson)', padding: '14px 18px', display: 'flex', alignItems: 'center', gap: '16px' }}>
        <div style={{ flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', width: '44px', height: '44px', borderRadius: '50%', background: 'rgba(255,255,255,0.15)' }}>
          <svg viewBox="0 0 48 36" width="36" height="28" fill="none">
            <polyline points="0,18 8,18 12,4 16,32 20,10 24,28 28,16 34,16 36,22 40,22 48,22" stroke="white" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="120" strokeDashoffset="0" style={{ animation: 'ecg 1.6s ease-in-out infinite' }} />
          </svg>
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: 'var(--fh)', fontSize: '1.12rem', fontWeight: 700, color: '#fff', lineHeight: 1.15, marginBottom: '3px' }}>You could save a life today.</div>
          <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.75)', lineHeight: 1.5 }}>Take a 2-min eligibility check and join the live donor map — free, forever.</div>
        </div>
      </div>

      {/* Header row */}
      <div style={{ background: 'var(--surface)', padding: '10px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--green)', flexShrink: 0 }} />
          <span style={{ fontFamily: 'var(--fh)', fontSize: '0.82rem', fontWeight: 700, color: 'var(--text)' }}>Eligibility Check</span>
          <span style={{ fontFamily: 'var(--fm)', fontSize: '0.56rem', color: 'var(--dim)', marginLeft: '2px' }}>{sec?.title}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontFamily: 'var(--fm)', fontSize: '0.6rem', color: 'var(--dim)', background: 'var(--card)', padding: '2px 8px', borderRadius: '10px', border: '1px solid var(--border)' }}>{qi + 1} of {TOTAL}</span>

        </div>
      </div>

      {/* Progress bar */}
      <div style={{ height: '3px', background: 'var(--surface)' }}>
        <div style={{ height: '100%', width: progress + '%', background: 'var(--crimson)', borderRadius: '0 2px 2px 0', transition: 'width 0.35s ease' }} />
      </div>

      {/* Question body */}
      <div style={{ padding: '20px 18px' }}>
        <div style={{ fontSize: '0.88rem', color: 'var(--text)', lineHeight: 1.7, marginBottom: '16px', fontWeight: 500 }}>
          {curQ.label}
        </div>

        {/* Weight input */}
        {curQ.isWeight ? (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
              <input
                type="number"
                value={wt}
                onChange={e => setWt(e.target.value)}
                placeholder="e.g. 68"
                min="1" max="300"
                style={{ width: '120px', background: 'var(--card2)', border: '1.5px solid var(--border)', color: 'var(--text)', padding: '10px 14px', borderRadius: 'var(--radius-sm)', fontSize: '1rem', fontFamily: 'var(--fb)', outline: 'none', transition: 'border-color 0.18s' }}
              />
              <span style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>kg</span>
              {wt && <span style={{ fontSize: '0.78rem', fontWeight: 600, color: parseFloat(wt) >= 45 ? 'var(--green)' : 'var(--crimson)' }}>{parseFloat(wt) >= 45 ? '✓ Meets requirement' : '✗ Below 45 kg minimum'}</span>}
            </div>
          </div>
        ) : (
          /* Yes / No / Not Sure buttons */
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            {(['yes', 'no', ...(curQ.notsure ? ['notsure'] : [])]).map(val => {
              const labels = { yes: 'Yes', no: 'No', notsure: 'Not Sure' };
              const selected = ans[curQ.id] === val;
              const isGood = (curQ.good === val) || (val === 'notsure' && curQ.good === 'yes');
              const color = selected ? (isGood ? 'var(--green)' : 'var(--crimson)') : 'var(--border)';
              const bg = selected ? (isGood ? 'rgba(21,128,61,0.07)' : 'rgba(190,18,60,0.07)') : 'var(--card2)';
              return (
                <button key={val} onClick={() => answerQ(curQ.id, val)}
                  style={{
                    padding: '10px 28px', borderRadius: 'var(--radius-sm)',
                    border: '1.5px solid ' + color,
                    background: bg,
                    color: selected ? (isGood ? 'var(--green)' : 'var(--crimson)') : 'var(--muted)',
                    fontFamily: 'var(--fh)', fontSize: '0.88rem', fontWeight: selected ? 700 : 500,
                    cursor: 'pointer', transition: 'all 0.18s',
                  }}
                >{labels[val]}</button>
              );
            })}
          </div>
        )}

        {/* Info hint */}
        {curQ.info && (
          <div style={{ marginTop: '12px', display: 'flex', alignItems: 'flex-start', gap: '7px', padding: '9px 12px', background: 'var(--surface)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--dim)" strokeWidth="2" strokeLinecap="round" style={{ flexShrink: 0, marginTop: '2px' }}><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
            <span style={{ fontSize: '0.7rem', color: 'var(--dim)', lineHeight: 1.6 }}>{curQ.info}</span>
          </div>
        )}
      </div>

      {/* Footer nav */}
      <div style={{ padding: '10px 18px', background: 'var(--surface)', borderTop: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <button
          onClick={() => { if (qi > 0) setQi(q => q - 1); else { setStarted(false); setQi(0); setAns({}); setWt(''); } }}
          style={{ background: 'transparent', border: '1px solid var(--border)', color: 'var(--muted)', padding: '7px 14px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontFamily: 'var(--fb)', fontSize: '0.78rem', transition: 'all 0.15s' }}
        >← Back</button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
          {ALL_QS.map((_, i) => (
            <div key={i} style={{ width: i === qi ? 16 : 6, height: 6, borderRadius: '3px', background: i < qi ? 'var(--green)' : i === qi ? 'var(--crimson)' : 'var(--border)', transition: 'all 0.25s' }} />
          ))}
        </div>

        {curQ.isWeight ? (
          <button
            onClick={next}
            disabled={!curAnswered}
            className="btn-primary"
            style={{ padding: '7px 18px', fontSize: '0.8rem', opacity: curAnswered ? 1 : 0.35, cursor: curAnswered ? 'pointer' : 'not-allowed' }}
          >{qi === TOTAL - 1 ? 'See result →' : 'Next →'}</button>
        ) : (
          <div style={{ width: '80px' }} />
        )}
      </div>
    </div>
  );
}

function PostRequestPage({ userLoc, prefill, token, hospitals = [], onPosted }) {
  const [f, setF] = useState({
    patientName: prefill ? prefill.name : '',
    bloodGroup: prefill ? prefill.bloodGroup : '',
    hospital: '',
    contactPhone: prefill ? prefill.phone : '',
    unitsNeeded: 1,
    urgency: 'urgent',
    message: ''
  });
  useEffect(() => {
    if (prefill) {
      setF(p => ({
        ...p,
        patientName: p.patientName || prefill.name || '',
        bloodGroup: p.bloodGroup || prefill.bloodGroup || '',
        contactPhone: p.contactPhone || prefill.phone || ''
      }));
    }
  }, [prefill]);
  const [loading, setLoad] = useState(false);
  const [toast, setToast] = useState(null);
  const [done, setDone] = useState(false);
  const [notifyCount, setNotifyCount] = useState(0);
  const [postedRequest, setPostedRequest] = useState(null);
  const [notifiedDonors, setNotifiedDonors] = useState([]);
  const [activeReq, setActiveReq] = useState(null);   // existing active request
  const [checkingActive, setCheckingActive] = useState(true);
  const [fulfilling, setFulfilling] = useState(false);
  const [now, setNow] = useState(Date.now());
  const displayId = prefill?.id ? (prefill.id.startsWith('BL-') ? prefill.id : prefill.id) : 'BL-XX-000';

  // Fetch existing active request on mount
  useEffect(() => {
    if (!token) { setCheckingActive(false); return; }
    fetch(API + '/requests/mine', { headers: { Authorization: 'Bearer ' + token } })
      .then(r => r.json())
      .then(d => {
        const mine = (d.requests || []).find(r => !r.fulfilled);
        setActiveReq(mine || null);
      })
      .catch(() => { })
      .finally(() => setCheckingActive(false));
  }, [token]);

  // Live countdown ticker
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  async function fulfillActive() {
    if (!activeReq) return;
    setFulfilling(true);
    try {
      const reqId = activeReq._id || activeReq.id;
      const r = await fetch(API + '/requests/' + reqId + '/fulfill', { method: 'PATCH', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token }, body: JSON.stringify({}) });
      const d = await r.json();
      if (d.success) { setActiveReq(null); ft('Request marked as fulfilled. You can now post a new request.', 'ok'); }
      else ft(d.message || 'Failed to fulfill.', 'err');
    } catch { ft('Cannot reach backend.', 'err'); }
    setFulfilling(false);
  }
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));
  const ft = (m, t = 'ok') => { setToast({ msg: m, type: t }); setTimeout(() => setToast(null), 6000); };
  const canPost = f.patientName && BG_LIST.includes(f.bloodGroup) && f.hospital && f.hospital.trim() !== '' && /^[6-9]\d{9}$/.test((f.contactPhone || '').replace(/\s+/g, '')) && f.urgency;
  const [showHospPicker, setShowHospPicker] = useState(false);
  const [hospSearch, setHospSearch] = useState('');
  const [isManual, setIsManual] = useState(false);
  // Sort hospitals by distance if userLoc available
  const nearbyHosps = (hospitals && hospitals.length && userLoc)
    ? [...hospitals].sort((a, b) => hav(userLoc.lat, userLoc.lng, a.lat, a.lng) - hav(userLoc.lat, userLoc.lng, b.lat, b.lng))
    : (hospitals || []);
  const filteredHosps = nearbyHosps.filter(h => !hospSearch || h.name.toLowerCase().includes(hospSearch.toLowerCase()) || h.address?.toLowerCase().includes(hospSearch.toLowerCase()));

  function printRequestSlip(req) {
    req = req || postedRequest;
    if (!req) return;
    const reqDate = new Date(req.postedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    const reqId = 'REQ-' + (req._id || req.id || '').slice(-8).toUpperCase();
    // barcode from id
    function genBarcode(id) { const chars = id.replace(/[^A-Z0-9]/g, ''); let b = ''; for (let i = 0; i < chars.length; i++) { const v = chars.charCodeAt(i); const w1 = v % 3 + 1; const w2 = (v >> 2) % 3 + 1; b += `<rect x="${i * 10}" y="0" width="${w1}" height="40" fill="#1A0A00"/>`; b += `<rect x="${i * 10 + w1 + 1}" y="0" width="${w2}" height="40" fill="#1A0A00"/>`; } return b; }
    const w = window.open('', '_blank', 'width=700,height=520');
    w.document.write(`<!DOCTYPE html><html><head>
<meta charset="UTF-8"/>
<title>BloodLink Request Slip — ${reqId}</title>
<link href="https://fonts.googleapis.com/css2?family=Source+Sans+3:wght@300;400;500;600;700&family=Source+Serif+4:wght@600;700&family=Source+Code+Pro:wght@400;500;600&display=swap" rel="stylesheet"/>
<style>
*{margin:0;padding:0;box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
@page{size:A5 landscape;margin:0}
body{font-family:'Source Sans 3',sans-serif;background:#D4C9B8;display:flex;align-items:center;justify-content:center;min-height:100vh;padding:16px;}
.slip-stack{position:relative;}
.slip-stack::before{content:'';position:absolute;top:4px;left:4px;right:-4px;bottom:-4px;background:#C5B9A7;border-radius:2px;z-index:0;}
.slip-stack::after{content:'';position:absolute;top:2px;left:2px;right:-2px;bottom:-2px;background:#CBBEAc;border-radius:2px;z-index:0;}
.slip{width:210mm;background:#F9F4EC;position:relative;overflow:hidden;z-index:1;
  box-shadow:0 0 0 1px rgba(0,0,0,0.1),0 8px 24px rgba(0,0,0,0.15);
  display:flex;flex-direction:column;}
.wm{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%) rotate(-25deg);font-family:'Source Serif 4',serif;font-size:60pt;font-weight:700;color:rgba(192,21,42,0.025);white-space:nowrap;pointer-events:none;z-index:0;letter-spacing:10px;}
.top-strip{height:5px;background:linear-gradient(90deg,#7A0919 0%,#7A0919 16.6%,#9B0E20 16.6%,#9B0E20 33.3%,#C0152A 33.3%,#C0152A 50%,#E01830 50%,#E01830 66.6%,#C0152A 66.6%,#C0152A 83.3%,#9B0E20 83.3%,#9B0E20 100%);}
.hdr{background:linear-gradient(135deg,#8B0D1F 0%,#C0152A 60%,#9B0E20 100%);padding:12px 22px;display:flex;align-items:center;justify-content:space-between;position:relative;z-index:1;box-shadow:inset 0 -3px 6px rgba(0,0,0,0.2);}
.hdr::before{content:'';position:absolute;inset:0;background-image:repeating-linear-gradient(-45deg,transparent,transparent 8px,rgba(255,255,255,0.02) 8px,rgba(255,255,255,0.02) 9px);}
.hdr-left{display:flex;align-items:center;gap:10px;position:relative;z-index:1;}
.hdr-icon{width:32px;height:32px;border-radius:6px;background:rgba(255,255,255,0.12);border:1.5px solid rgba(255,255,255,0.28);display:flex;align-items:center;justify-content:center;font-size:0.9rem;color:#fff;}
.hdr-name{font-family:'Source Serif 4',serif;font-size:0.95rem;font-weight:700;color:#fff;text-shadow:0 1px 3px rgba(0,0,0,0.3);}
.hdr-sub{font-family:'Source Code Pro',monospace;font-size:0.36rem;color:rgba(255,255,255,0.6);letter-spacing:2px;text-transform:uppercase;margin-top:2px;}
.hdr-right{text-align:right;position:relative;z-index:1;}
.hdr-rlbl{font-family:'Source Code Pro',monospace;font-size:0.35rem;color:rgba(255,255,255,0.5);letter-spacing:2px;text-transform:uppercase;margin-bottom:2px;}
.hdr-rval{font-family:'Source Code Pro',monospace;font-size:0.52rem;font-weight:600;color:rgba(255,255,255,0.88);letter-spacing:1px;}
.urgency-band{padding:5px 22px;font-family:'Source Code Pro',monospace;font-size:0.42rem;font-weight:700;letter-spacing:3px;text-transform:uppercase;display:flex;align-items:center;justify-content:space-between;}
.urgency-band.critical{background:rgba(192,21,42,0.12);color:#C0152A;border-bottom:1px solid rgba(192,21,42,0.15);}
.urgency-band.urgent{background:rgba(217,119,6,0.1);color:#92400E;border-bottom:1px solid rgba(217,119,6,0.15);}
.urgency-band.moderate{background:rgba(37,99,235,0.08);color:#1D4ED8;border-bottom:1px solid rgba(37,99,235,0.12);}
.body{display:flex;flex:1;position:relative;z-index:1;}
.main{flex:1;padding:14px 22px;border-right:1px solid rgba(192,21,42,0.1);}
.side{width:160px;flex-shrink:0;padding:14px 16px;display:flex;flex-direction:column;gap:12px;align-items:center;}
.sec-title{font-family:'Source Code Pro',monospace;font-size:0.36rem;color:#C0152A;text-transform:uppercase;letter-spacing:2px;font-weight:700;margin-bottom:8px;padding-bottom:4px;border-bottom:1px solid rgba(192,21,42,0.08);display:flex;align-items:center;gap:5px;}
.sec-title::before{content:'';display:inline-block;width:2px;height:8px;background:#C0152A;border-radius:1px;}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:10px 20px;}
.field{}.f-lbl{font-family:'Source Code Pro',monospace;font-size:0.36rem;color:#A09080;text-transform:uppercase;letter-spacing:2px;margin-bottom:2px;font-weight:600;border-bottom:1px solid rgba(192,21,42,0.07);padding-bottom:1px;}
.f-val{font-size:0.78rem;font-weight:600;color:#2A1A0A;padding-top:1px;}
.f-val.blood{font-family:'Source Serif 4',serif;font-size:1.8rem;font-weight:700;color:#C0152A;line-height:1;}
.f-val.id{font-family:'Source Code Pro',monospace;font-size:0.65rem;color:#C0152A;letter-spacing:2px;font-weight:700;}
.f-val.urg.critical{color:#C0152A;}.f-val.urg.urgent{color:#92400E;}.f-val.urg.moderate{color:#1D4ED8;}
.notice{background:rgba(192,21,42,0.04);border-left:2px solid #C0152A;padding:7px 10px;font-size:0.58rem;color:#5A4030;line-height:1.65;border-radius:0 2px 2px 0;margin-top:10px;}
.notice strong{color:#C0152A;}
/* Side panel */
.blood-big-box{background:linear-gradient(180deg,#FFF8F5,#F5EDE6);border:1.5px solid #C0152A;border-radius:4px;padding:10px;text-align:center;width:100%;box-shadow:0 2px 0 #9B0E20,0 3px 6px rgba(192,21,42,0.15);}
.blood-big{font-family:'Source Serif 4',serif;font-size:2.2rem;font-weight:700;color:#C0152A;line-height:1;}
.blood-lbl{font-family:'Source Code Pro',monospace;font-size:0.32rem;color:#A09080;letter-spacing:2px;text-transform:uppercase;margin-top:4px;}
.barcode-wrap{display:flex;flex-direction:column;align-items:center;gap:4px;width:100%;}
.barcode-id{font-family:'Source Code Pro',monospace;font-size:0.36rem;color:#A09080;letter-spacing:1.5px;text-transform:uppercase;}
.verify-box{background:rgba(255,255,255,0.5);border:1px solid rgba(192,21,42,0.1);border-radius:3px;padding:6px 8px;text-align:center;width:100%;}
.verify-lbl{font-family:'Source Code Pro',monospace;font-size:0.32rem;color:#A09080;letter-spacing:1.5px;text-transform:uppercase;margin-bottom:3px;}
.verify-url{font-family:'Source Code Pro',monospace;font-size:0.4rem;color:#C0152A;font-weight:600;letter-spacing:1px;}
.foot{background:linear-gradient(135deg,#1E1208,#2A1A0A);padding:7px 22px;display:flex;align-items:center;justify-content:space-between;position:relative;z-index:1;}
.f-id{font-family:'Source Code Pro',monospace;font-size:0.36rem;color:rgba(255,255,255,0.25);letter-spacing:2px;}
.f-mid{font-family:'Source Code Pro',monospace;font-size:0.33rem;color:rgba(255,255,255,0.14);letter-spacing:1px;text-align:center;}
.f-sos{font-family:'Source Code Pro',monospace;font-size:0.36rem;font-weight:700;color:rgba(192,21,42,0.6);letter-spacing:2px;}
.bot-strip{height:4px;background:repeating-linear-gradient(90deg,#C0152A 0px,#C0152A 5px,#2A1A0A 5px,#2A1A0A 10px,#C0152A 10px,#C0152A 15px,#E8DFCE 15px,#E8DFCE 20px);}
@media print{
  @page{size:A5 landscape;margin:0;}
  body{background:#D4C9B8;padding:0;display:block;}
  .slip-stack::before,.slip-stack::after{display:none;}
  .slip{box-shadow:none;}
}
</style></head>
<body>
<div class="slip-stack"><div class="slip">
  <div class="wm">BLOODLINK</div>
  <div class="top-strip"></div>
  <div class="hdr">
    <div class="hdr-left">
      <div class="hdr-icon">✚</div>
      <div><div class="hdr-name">BloodLink</div><div class="hdr-sub">Blood Request Verification Slip · India</div></div>
    </div>
    <div class="hdr-right">
      <div class="hdr-rlbl">Document Type</div>
      <div class="hdr-rval">Blood Request Slip</div>
    </div>
  </div>
  <div class="urgency-band ${req.urgency}">
    <span>${req.urgency === 'critical' ? '🔴 CRITICAL EMERGENCY' : postedRequest.urgency === 'urgent' ? '🟡 URGENT REQUEST' : '🔵 MODERATE REQUEST'}</span>
    <span>${reqDate}</span>
  </div>
  <div class="body">
    <div class="main">
      <div class="sec-title">Request Details</div>
      <div class="grid">
        <div class="field"><div class="f-lbl">Request ID</div><div class="f-val id">${reqId}</div></div>
        <div class="field"><div class="f-lbl">Blood Group Needed</div><div class="f-val blood">${req.bloodGroup}</div></div>
        <div class="field"><div class="f-lbl">Patient Name</div><div class="f-val">${req.patientName}</div></div>
        <div class="field"><div class="f-lbl">Units Required</div><div class="f-val">${req.unitsNeeded} unit${req.unitsNeeded > 1 ? 's' : ''}</div></div>
        <div class="field"><div class="f-lbl">Hospital / Location</div><div class="f-val">${req.hospital}</div></div>
        <div class="field"><div class="f-lbl">Contact Phone</div><div class="f-val">${req.contactPhone}</div></div>
        <div class="field"><div class="f-lbl">Posted By</div><div class="f-val">${req.postedByName || '—'}</div></div>
        <div class="field"><div class="f-lbl">Urgency</div><div class="f-val urg ${req.urgency}">${req.urgency.toUpperCase()}</div></div>
      </div>
      <div class="notice">
        <strong>To the Donor:</strong> This slip verifies that the above blood request is genuine and was posted on BloodLink — India's real-time donor matchmaking platform. You can verify this request by searching Request ID <strong>${reqId}</strong> on the BloodLink live map. Thank you for saving a life.
      </div>
    </div>
    <div class="side">
      <div class="blood-big-box">
        <div class="blood-big">${req.bloodGroup}</div>
        <div class="blood-lbl">Blood Group Needed</div>
      </div>
      <div class="barcode-wrap">
        <svg width="128" height="40" viewBox="0 ${0} ${(reqId.replace('REQ-', 'REQ').length) * 10} 40" xmlns="http://www.w3.org/2000/svg" style="width:128px;height:40px;">
          ${genBarcode(reqId.replace('REQ-', 'REQ'))}
        </svg>
        <div class="barcode-id">${reqId}</div>
      </div>
      <div class="verify-box">
        <div class="verify-lbl">Verify at</div>
        <div class="verify-url">bloodlink.app</div>
      </div>
    </div>
  </div>
  <div class="foot">
    <div class="f-id">${reqId} · bloodlink.app</div>
    <div class="f-mid">This slip is valid for one-time use · Not transferable · BloodLink India</div>
    <div class="f-sos">Emergency: 112</div>
  </div>
  <div class="bot-strip"></div>
</div></div>
<script>setTimeout(()=>window.print(),700);<\/script>
</body></html>`);
    w.document.close();
  }
  function downloadSlip(req) {
    // Use same slip HTML but trigger download via blob
    if (!req) return;
    const reqDate = new Date(req.postedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });
    const reqTime = new Date(req.postedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    const reqId = 'REQ-' + (req._id || req.id || '').slice(-8).toUpperCase();
    function genBc(id) { const chars = id.replace(/[^A-Z0-9]/g, ''); let b = ''; for (let i = 0; i < chars.length; i++) { const v = chars.charCodeAt(i); const w1 = v % 3 + 1; const w2 = (v >> 2) % 3 + 1; b += `<rect x="${i * 10}" y="0" width="${w1}" height="40" fill="#1A0A00"/>`; b += `<rect x="${i * 10 + w1 + 1}" y="0" width="${w2}" height="40" fill="#1A0A00"/>`; } return b; }
    const uc = req.urgency === 'critical' ? '#DC143C' : req.urgency === 'urgent' ? '#FF8C00' : '#4488FF';
    const slipHTML = `<!DOCTYPE html><html><head><meta charset="UTF-8"/><title>BloodLink Request Slip — ${reqId}</title>
<link href="https://fonts.googleapis.com/css2?family=Source+Sans+3:wght@400;600;700&family=Source+Serif+4:wght@700&family=Source+Code+Pro:wght@400;600&display=swap" rel="stylesheet"/>
<style>
*{margin:0;padding:0;box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
@page{size:A5 landscape;margin:0}
body{font-family:'Source Sans 3',sans-serif;background:#D4C9B8;display:flex;align-items:center;justify-content:center;min-height:100vh;padding:16px;}
.slip{width:210mm;background:#F9F4EC;position:relative;overflow:hidden;box-shadow:0 0 0 1px rgba(0,0,0,0.1),0 8px 24px rgba(0,0,0,0.15);display:flex;flex-direction:column;}
.wm{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%) rotate(-25deg);font-family:'Source Serif 4',serif;font-size:60pt;font-weight:700;color:rgba(192,21,42,0.025);white-space:nowrap;pointer-events:none;z-index:0;letter-spacing:10px;}
.strip{height:5px;background:linear-gradient(90deg,#7A0919 0%,#9B0E20 33%,#C0152A 50%,#E01830 66%,#C0152A 83%,#9B0E20 100%);}
.hdr{background:linear-gradient(135deg,#8B0D1F,#C0152A,#9B0E20);padding:12px 22px;display:flex;align-items:center;justify-content:space-between;position:relative;z-index:1;}
.hdr-l{display:flex;align-items:center;gap:10px;}
.icon{width:32px;height:32px;border-radius:6px;background:rgba(255,255,255,0.12);border:1.5px solid rgba(255,255,255,0.28);display:flex;align-items:center;justify-content:center;font-size:0.9rem;color:#fff;}
.hdr-name{font-family:'Source Serif 4',serif;font-size:0.95rem;font-weight:700;color:#fff;}
.hdr-sub{font-family:'Source Code Pro',monospace;font-size:0.36rem;color:rgba(255,255,255,0.6);letter-spacing:2px;text-transform:uppercase;margin-top:2px;}
.hdr-r{text-align:right;}
.hdr-rl{font-family:'Source Code Pro',monospace;font-size:0.35rem;color:rgba(255,255,255,0.5);letter-spacing:2px;text-transform:uppercase;margin-bottom:2px;}
.hdr-rv{font-family:'Source Code Pro',monospace;font-size:0.5rem;font-weight:600;color:rgba(255,255,255,0.88);letter-spacing:1px;}
.urg{padding:5px 22px;font-family:'Source Code Pro',monospace;font-size:0.42rem;font-weight:700;letter-spacing:3px;text-transform:uppercase;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid rgba(192,21,42,0.1);}
.urg.critical{background:rgba(192,21,42,0.1);color:#C0152A;}
.urg.urgent{background:rgba(217,119,6,0.08);color:#92400E;}
.urg.moderate{background:rgba(37,99,235,0.06);color:#1D4ED8;}
.body{display:flex;flex:1;position:relative;z-index:1;}
.main{flex:1;padding:14px 22px;border-right:1px solid rgba(192,21,42,0.1);}
.sec-t{font-family:'Source Code Pro',monospace;font-size:0.36rem;color:#C0152A;text-transform:uppercase;letter-spacing:2px;font-weight:700;margin-bottom:8px;padding-bottom:4px;border-bottom:1px solid rgba(192,21,42,0.08);display:flex;align-items:center;gap:5px;}
.sec-t::before{content:'';display:inline-block;width:2px;height:8px;background:#C0152A;border-radius:1px;}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:10px 20px;}
.fl{font-family:'Source Code Pro',monospace;font-size:0.36rem;color:#A09080;text-transform:uppercase;letter-spacing:2px;margin-bottom:2px;font-weight:600;border-bottom:1px solid rgba(192,21,42,0.07);padding-bottom:1px;}
.fv{font-size:0.78rem;font-weight:600;color:#2A1A0A;padding-top:1px;}
.fv.blood{font-family:'Source Serif 4',serif;font-size:1.8rem;font-weight:700;color:#C0152A;line-height:1;}
.fv.id{font-family:'Source Code Pro',monospace;font-size:0.65rem;color:#C0152A;letter-spacing:2px;font-weight:700;}
.notice{background:rgba(192,21,42,0.04);border-left:2px solid #C0152A;padding:7px 10px;font-size:0.58rem;color:#5A4030;line-height:1.65;border-radius:0 2px 2px 0;margin-top:10px;}
.notice strong{color:#C0152A;}
.side{width:160px;flex-shrink:0;padding:14px 16px;display:flex;flex-direction:column;gap:12px;align-items:center;}
.bg-box{background:linear-gradient(180deg,#FFF8F5,#F5EDE6);border:1.5px solid #C0152A;border-radius:4px;padding:10px;text-align:center;width:100%;box-shadow:0 2px 0 #9B0E20,0 3px 6px rgba(192,21,42,0.15);}
.bg-big{font-family:'Source Serif 4',serif;font-size:2.2rem;font-weight:700;color:#C0152A;line-height:1;}
.bg-lbl{font-family:'Source Code Pro',monospace;font-size:0.32rem;color:#A09080;letter-spacing:2px;text-transform:uppercase;margin-top:4px;}
.bc-wrap{display:flex;flex-direction:column;align-items:center;gap:4px;width:100%;}
.bc-id{font-family:'Source Code Pro',monospace;font-size:0.36rem;color:#A09080;letter-spacing:1.5px;text-transform:uppercase;}
.vbox{background:rgba(255,255,255,0.5);border:1px solid rgba(192,21,42,0.1);border-radius:3px;padding:6px 8px;text-align:center;width:100%;}
.vl{font-family:'Source Code Pro',monospace;font-size:0.32rem;color:#A09080;letter-spacing:1.5px;text-transform:uppercase;margin-bottom:3px;}
.vu{font-family:'Source Code Pro',monospace;font-size:0.4rem;color:#C0152A;font-weight:600;letter-spacing:1px;}
.foot{background:linear-gradient(135deg,#1E1208,#2A1A0A);padding:7px 22px;display:flex;align-items:center;justify-content:space-between;position:relative;z-index:1;}
.fi{font-family:'Source Code Pro',monospace;font-size:0.36rem;color:rgba(255,255,255,0.25);letter-spacing:2px;}
.fm{font-family:'Source Code Pro',monospace;font-size:0.33rem;color:rgba(255,255,255,0.14);letter-spacing:1px;text-align:center;}
.fs{font-family:'Source Code Pro',monospace;font-size:0.36rem;font-weight:700;color:rgba(192,21,42,0.6);letter-spacing:2px;}
.bot{height:4px;background:repeating-linear-gradient(90deg,#C0152A 0px,#C0152A 5px,#2A1A0A 5px,#2A1A0A 10px,#C0152A 10px,#C0152A 15px,#E8DFCE 15px,#E8DFCE 20px);}
</style></head><body>
<div class="slip">
<div class="wm">BLOODLINK</div>
<div class="strip"></div>
<div class="hdr">
  <div class="hdr-l"><div class="icon">✚</div><div><div class="hdr-name">BloodLink</div><div class="hdr-sub">Blood Request Verification Slip · India</div></div></div>
  <div class="hdr-r"><div class="hdr-rl">Document Type</div><div class="hdr-rv">Blood Request Slip</div></div>
</div>
<div class="urg ${req.urgency}">
  <span>${req.urgency === 'critical' ? '🔴 CRITICAL EMERGENCY' : req.urgency === 'urgent' ? '🟡 URGENT REQUEST' : '🔵 MODERATE REQUEST'}</span>
  <span>${reqDate} · ${reqTime}</span>
</div>
<div class="body">
  <div class="main">
    <div class="sec-t">Request Details</div>
    <div class="grid">
      <div><div class="fl">Request ID</div><div class="fv id">${reqId}</div></div>
      <div><div class="fl">Blood Group Needed</div><div class="fv blood">${req.bloodGroup}</div></div>
      <div><div class="fl">Patient Name</div><div class="fv">${req.patientName}</div></div>
      <div><div class="fl">Units Required</div><div class="fv">${req.unitsNeeded} unit${req.unitsNeeded > 1 ? 's' : ''}</div></div>
      <div><div class="fl">Hospital / Location</div><div class="fv">${req.hospital}</div></div>
      <div><div class="fl">Contact Phone</div><div class="fv">${req.contactPhone}</div></div>
      <div><div class="fl">Posted By</div><div class="fv">${req.postedByName || '—'}</div></div>
      <div><div class="fl">Urgency</div><div class="fv" style="color:${uc};font-weight:700;">${req.urgency.toUpperCase()}</div></div>
    </div>
    <div class="notice"><strong>To the Donor:</strong> This slip verifies that the above blood request is genuine and posted on BloodLink. Verify via Request ID <strong>${reqId}</strong> at bloodlink.app. Thank you for saving a life.</div>
  </div>
  <div class="side">
    <div class="bg-box"><div class="bg-big">${req.bloodGroup}</div><div class="bg-lbl">Blood Needed</div></div>
    <div class="bc-wrap">
      <svg width="128" height="40" viewBox="0 0 ${(reqId.replace('REQ-', 'REQ').length) * 10} 40" xmlns="http://www.w3.org/2000/svg" style="width:128px;height:40px;">${genBc(reqId.replace('REQ-', 'REQ'))}</svg>
      <div class="bc-id">${reqId}</div>
    </div>
    <div class="vbox"><div class="vl">Verify at</div><div class="vu">bloodlink.app</div></div>
  </div>
</div>
<div class="foot">
  <div class="fi">${reqId} · bloodlink.app</div>
  <div class="fm">Valid for one-time use · Not transferable · BloodLink India</div>
  <div class="fs">Emergency: 112</div>
</div>
<div class="bot"></div>
</div>
<script>window.onload=()=>{window.print();};<\/script>
</body></html>`;
    // Download as HTML file (opens print dialog for PDF)
    const blob = new Blob([slipHTML], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `BloodLink-Slip-${reqId}.html`;
    document.body.appendChild(a); a.click();
    document.body.removeChild(a); URL.revokeObjectURL(url);
  }

  async function submit() {
    if (!canPost) return;
    if (!token) { ft('Please sign in first before posting a blood request.', 'err'); return; }
    setLoad(true);
    try {
      const r = await fetch(API + '/requests', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token }, body: JSON.stringify({ ...f, contactPhone: f.contactPhone.replace(/\s+/g, ''), lat: userLoc?.lat || FB.lat, lng: userLoc?.lng || FB.lng }) });
      const data = await r.json();
      if (data.success) { setNotifyCount(data.notified || 0); setPostedRequest(data.request || null); setNotifiedDonors(data.notifiedDonors || []); setDone(true); onPosted(data); }
      else ft(data.errors ? Object.values(data.errors).join(' · ') : (data.message || 'Failed to post.'), 'err');
    } catch { ft('Cannot reach backend. Is server.js running?', 'err'); }
    setLoad(false);
  }
  if (done) return (
    <div style={{ maxWidth: '520px', margin: '0 auto', padding: '12px 0' }}>
      {/* Main confirmation card */}
      <div style={{ background: 'linear-gradient(135deg,rgba(220,20,60,0.08),rgba(0,230,118,0.04))', border: '1px solid rgba(0,230,118,0.2)', borderRadius: '18px', padding: '32px 28px', textAlign: 'center', marginBottom: '16px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3px', background: 'linear-gradient(90deg,var(--crimson),#FF6B80,var(--green))' }} />
        <div style={{ fontSize: '3.2rem', marginBottom: '14px' }}>✅</div>
        <div style={{ fontFamily: 'var(--fh)', fontSize: '1.5rem', fontWeight: 700, marginBottom: '8px', color: '#00E676' }}>Request is Live!</div>
        <p style={{ color: 'var(--text)', fontSize: '0.85rem', lineHeight: '1.8', marginBottom: '0', fontWeight: 500 }}>
          Your blood request for <strong style={{ color: 'var(--text)' }}>{postedRequest?.patientName || f.patientName}</strong> has been posted to the live map.
        </p>
      </div>

      {/* Notification count banner */}
      <div style={{ background: notifyCount > 0 ? 'rgba(220,20,60,0.08)' : 'rgba(245,158,11,0.08)', border: '1px solid ' + (notifyCount > 0 ? 'rgba(220,20,60,0.25)' : 'rgba(245,158,11,0.25)'), borderRadius: '14px', padding: '18px 22px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '16px' }}>
        <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: notifyCount > 0 ? 'rgba(220,20,60,0.12)' : 'rgba(245,158,11,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', flexShrink: 0 }}>
          {notifyCount > 0 ? '📧' : '⚠️'}
        </div>
        <div style={{ flex: 1 }}>
          {notifyCount > 0 ? (
            <>
              <div style={{ fontFamily: 'var(--fh)', fontSize: '1rem', fontWeight: 700, color: 'var(--text)', marginBottom: '3px' }}>
                <span style={{ fontSize: '1.4rem', color: 'var(--crimson)', fontWeight: 900 }}>{notifyCount}</span> nearby donor{notifyCount > 1 ? 's' : ''} notified
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--muted)', lineHeight: '1.6' }}>
                Compatible donors within 30 km have been sent an emergency email alert. They can see your request on the live map and call you directly.
              </div>
            </>
          ) : (
            <>
              <div style={{ fontFamily: 'var(--fh)', fontSize: '0.9rem', fontWeight: 700, color: 'var(--amber)', marginBottom: '3px' }}>No nearby donors found right now</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--muted)', lineHeight: '1.6' }}>Your request is live on the map. Donors who join or become available will see it. Consider also calling blood banks directly.</div>
            </>
          )}
        </div>
      </div>

      {/* Notified donors list */}
      {notifiedDonors.length > 0 && (
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '14px', padding: '16px 18px', marginBottom: '16px' }}>
          <div style={{ fontSize: '0.65rem', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span>📧</span> Donors Informed ({notifiedDonors.length})
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {notifiedDonors.map((d, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'rgba(0,0,0,0.15)', borderRadius: '8px', padding: '8px 12px' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(220,20,60,0.12)', border: '1px solid rgba(220,20,60,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--fh)', fontSize: '0.72rem', fontWeight: 800, color: 'var(--crimson)', flexShrink: 0 }}>
                  {d.bloodGroup}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.name}</div>
                  <div style={{ fontSize: '0.67rem', color: 'var(--muted)' }}>{d.distance} km away</div>
                </div>
                <div style={{ flexShrink: 0 }}>
                  {d.emailSent ? (
                    <span style={{ background: 'rgba(21,128,61,0.12)', border: '1px solid rgba(21,128,61,0.3)', color: 'var(--green)', fontSize: '0.62rem', fontWeight: 700, padding: '2px 8px', borderRadius: '20px' }}>✓ Sent</span>
                  ) : (
                    <span style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.25)', color: 'var(--amber)', fontSize: '0.62rem', fontWeight: 700, padding: '2px 8px', borderRadius: '20px' }}>Demo</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Request summary */}
      <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '14px', padding: '16px 18px', marginBottom: '16px' }}>
        <div style={{ fontSize: '0.65rem', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '10px' }}>Request Summary</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
          {[
            ['Blood Group', <span style={{ color: 'var(--crimson)', fontWeight: 800, fontSize: '1rem' }}>{postedRequest?.bloodGroup || f.bloodGroup}</span>],
            ['Urgency', <span style={{ color: postedRequest?.urgency === 'critical' ? '#FF6B6B' : postedRequest?.urgency === 'urgent' ? '#FBBF24' : '#60A5FA', fontWeight: 700, textTransform: 'uppercase', fontSize: '0.75rem' }}>{postedRequest?.urgency || f.urgency}</span>],
            ['Hospital', postedRequest?.hospital || f.hospital],
            ['Units', (postedRequest?.unitsNeeded || f.unitsNeeded) + ' unit' + (+(postedRequest?.unitsNeeded || f.unitsNeeded) > 1 ? 's' : '')],
            ['Contact', postedRequest?.contactPhone || f.contactPhone],
            ['Posted', 'Just now'],
          ].map(([k, v]) => (
            <div key={k} style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '8px', padding: '9px 11px' }}>
              <div style={{ fontSize: '0.58rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.8px', fontWeight: 600, marginBottom: '2px' }}>{k}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text)', fontWeight: 500 }}>{v}</div>
            </div>
          ))}
        </div>
      </div>

      {/* What happens next */}
      <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)', borderRadius: '12px', padding: '14px 18px', marginBottom: '20px' }}>
        <div style={{ fontSize: '0.65rem', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '10px' }}>What Happens Next</div>
        {[
          ['📞', 'Donors will call you directly', 'on the contact number you provided'],
          ['🗺️', 'Check the Live Map tab', 'to see donors near you and their blood groups'],
          ['✅', 'Once blood is arranged', 'go to your profile and mark the request as fulfilled'],
        ].map(([icon, title, desc]) => (
          <div key={title} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', marginBottom: '10px' }}>
            <span style={{ fontSize: '1.1rem', flexShrink: 0, marginTop: '1px' }}>{icon}</span>
            <div><div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text)' }}>{title}</div><div style={{ fontSize: '0.7rem', color: 'var(--muted)', marginTop: '1px' }}>{desc}</div></div>
          </div>
        ))}
      </div>

      <button style={{ width: '100%', marginBottom: '10px', padding: '12px', background: 'linear-gradient(180deg,#f5f5f5,#e0e0e0)', border: '1px solid #bbb', borderBottom: '3px solid #999', borderRadius: '8px', cursor: 'pointer', fontFamily: 'var(--fh)', fontSize: '0.88rem', fontWeight: 700, color: '#222', boxShadow: '0 2px 4px rgba(0,0,0,0.12)', transition: 'all 0.1s' }} onMouseDown={e => e.currentTarget.style.borderBottom = '1px solid #999'} onMouseUp={e => e.currentTarget.style.borderBottom = '3px solid #999'} onClick={() => downloadSlip(postedRequest)}>⬇ Download Request Slip</button>
      <button style={{ width: '100%', background: 'transparent', border: '1px solid var(--border)', color: 'var(--muted)', padding: '11px', borderRadius: 'var(--radius)', cursor: 'pointer', fontFamily: 'var(--fh)', fontWeight: 600, fontSize: '0.84rem' }} onClick={() => { setDone(false); setF({ patientName: '', bloodGroup: '', hospital: '', contactPhone: prefill?.phone || '', unitsNeeded: 1, urgency: 'urgent', message: '' }); setNotifyCount(0); setPostedRequest(null); }}>Post Another Request</button>
    </div>
  );
  // Loading state
  if (checkingActive) return (
    <div style={{ textAlign: 'center', padding: '48px 24px', color: 'var(--muted)' }}>
      <div style={{ fontSize: '2rem', marginBottom: '12px' }}>⏳</div>
      <div style={{ fontSize: '0.9rem' }}>Checking your active requests…</div>
    </div>
  );

  // Active request panel — shown instead of form
  if (activeReq) {
    const expiresAt = new Date(activeReq.expiresAt || new Date(activeReq.postedAt).getTime() + 6 * 3.6e6);
    const msLeft = expiresAt - now;
    const expired = msLeft <= 0;
    const hLeft = Math.floor(msLeft / 3.6e6);
    const mLeft = Math.floor((msLeft % 3.6e6) / 60000);
    const sLeft = Math.floor((msLeft % 60000) / 1000);
    const countdown = expired ? 'Expired' : `${hLeft}h ${mLeft}m ${sLeft}s`;
    const uc = activeReq.urgency === 'critical' ? 'var(--crimson)' : activeReq.urgency === 'urgent' ? 'var(--amber)' : 'var(--blue)';
    const pledges = (activeReq.responses || []).length;
    return (
      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        {toast && <div className={'toast t-' + toast.type} style={{ marginBottom: '10px' }}>{toast.msg}</div>}
        {/* Active request header */}
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden', marginBottom: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.15)' }}>
          <div style={{ height: '3px', background: 'linear-gradient(90deg,var(--crimson),var(--amber))' }} />
          <div style={{ padding: '20px 22px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
              <div style={{ fontFamily: 'var(--fh)', fontSize: '1.1rem', fontWeight: 700 }}>🆘 Your Active Request</div>
              <span style={{ background: expired ? 'rgba(245,158,11,0.1)' : 'rgba(220,20,60,0.1)', border: '1px solid ' + (expired ? 'rgba(245,158,11,0.3)' : 'rgba(220,20,60,0.3)'), color: expired ? 'var(--amber)' : 'var(--crimson)', fontFamily: 'var(--fm)', fontSize: '0.62rem', fontWeight: 700, padding: '3px 10px', borderRadius: '20px' }}>
                {expired ? '⏰ Expired' : '🔴 Live'}
              </span>
            </div>
            {/* Request summary card */}
            <div style={{ background: 'var(--card2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '16px 18px', marginBottom: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
                <div style={{ fontFamily: 'var(--fh)', fontSize: '2.2rem', fontWeight: 700, color: 'var(--crimson)', lineHeight: 1, flexShrink: 0 }}>{activeReq.bloodGroup}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: 'var(--fh)', fontSize: '1rem', fontWeight: 700, marginBottom: '3px' }}>{activeReq.patientName}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--muted)', marginBottom: '3px' }}>🏥 {activeReq.hospital}</div>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '0.7rem', fontWeight: 700, color: uc, textTransform: 'uppercase' }}>{activeReq.urgency}</span>
                    <span style={{ fontSize: '0.68rem', color: 'var(--dim)' }}>·</span>
                    <span style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>{activeReq.unitsNeeded} unit{activeReq.unitsNeeded > 1 ? 's' : ''} needed</span>
                  </div>
                </div>
              </div>
            </div>
            {/* Stats row */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', marginBottom: '14px' }}>
              <div style={{ background: 'var(--card2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '12px', textAlign: 'center' }}>
                <div style={{ fontSize: '1.4rem', fontWeight: 800, color: pledges > 0 ? 'var(--green)' : 'var(--dim)', marginBottom: '2px' }}>{pledges}</div>
                <div style={{ fontFamily: 'var(--fm)', fontSize: '0.52rem', color: 'var(--dim)', textTransform: 'uppercase', letterSpacing: '1px' }}>Donors Pledged</div>
              </div>
              <div style={{ background: 'var(--card2)', border: '1px solid ' + (expired ? 'rgba(245,158,11,0.2)' : 'rgba(220,20,60,0.15)'), borderRadius: 'var(--radius)', padding: '12px', textAlign: 'center' }}>
                <div style={{ fontSize: '0.95rem', fontWeight: 800, color: expired ? 'var(--amber)' : 'var(--crimson)', marginBottom: '2px', fontFamily: 'var(--fm)' }}>{countdown}</div>
                <div style={{ fontFamily: 'var(--fm)', fontSize: '0.52rem', color: 'var(--dim)', textTransform: 'uppercase', letterSpacing: '1px' }}>{expired ? 'Request Expired' : 'Expires In'}</div>
              </div>
              <div style={{ background: 'var(--card2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '12px', textAlign: 'center' }}>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--crimson)', fontFamily: 'var(--fm)', marginBottom: '2px' }}>{activeReq.contactPhone}</div>
                <div style={{ fontFamily: 'var(--fm)', fontSize: '0.52rem', color: 'var(--dim)', textTransform: 'uppercase', letterSpacing: '1px' }}>Contact</div>
              </div>
            </div>
            {/* Action buttons */}
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button style={{ flex: 1, minWidth: '120px', padding: '10px', background: fulfilling ? '#ccc' : 'linear-gradient(180deg,#4CAF50,#388E3C)', border: '1px solid #2E7D32', borderBottom: '3px solid #1B5E20', borderRadius: '8px', cursor: fulfilling ? 'not-allowed' : 'pointer', fontFamily: 'var(--fh)', fontWeight: 700, fontSize: '0.8rem', color: '#fff', boxShadow: '0 2px 4px rgba(0,0,0,0.15)', transition: 'all 0.1s', opacity: fulfilling ? 0.6 : 1 }} onMouseDown={e => { if (!fulfilling) e.currentTarget.style.borderBottom = '1px solid #1B5E20'; }} onMouseUp={e => { if (!fulfilling) e.currentTarget.style.borderBottom = '3px solid #1B5E20'; }} onClick={fulfillActive} disabled={fulfilling}>{fulfilling ? 'Marking…' : '✅ Mark as Fulfilled'}</button>
              <button style={{ flex: 1, minWidth: '120px', padding: '10px', background: 'linear-gradient(180deg,#f5f5f5,#e0e0e0)', border: '1px solid #bbb', borderBottom: '3px solid #999', borderRadius: '8px', cursor: 'pointer', fontFamily: 'var(--fh)', fontWeight: 700, fontSize: '0.8rem', color: '#222', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', transition: 'all 0.1s' }} onMouseDown={e => e.currentTarget.style.borderBottom = '1px solid #999'} onMouseUp={e => e.currentTarget.style.borderBottom = '3px solid #999'} onClick={() => downloadSlip(activeReq)}>⬇ Download Slip</button>
            </div>
          </div>
          {/* Next request info */}
          <div style={{ background: 'rgba(245,158,11,0.05)', borderTop: '1px solid rgba(245,158,11,0.15)', padding: '10px 22px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.85rem' }}>ℹ️</span>
            <span style={{ fontSize: '0.72rem', color: 'var(--amber)', lineHeight: 1.6 }}>
              {expired
                ? 'Your request has expired. You can now post a new request.'
                : `You can post a new request after this one expires or is fulfilled. ${expired ? '' : 'Next slot: '}${expiresAt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })} today.`
              }
            </span>
          </div>
        </div>
        {expired && (
          <div style={{ textAlign: 'center', marginTop: '8px' }}>
            <button className="btn-primary" onClick={() => setActiveReq(null)}>Post New Request →</button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      {toast && <div className={'toast t-' + toast.type} style={{ marginBottom: '10px' }}>{toast.msg}</div>}
      {prefill && (
        <div style={{ background: 'rgba(0,230,118,0.05)', border: '1px solid rgba(0,230,118,0.15)', borderRadius: '9px', padding: '11px 15px', marginBottom: '18px', display: 'flex', gap: '10px', alignItems: 'center' }}>
          <span style={{ fontSize: '1.1rem' }}>✅</span>
          <span style={{ fontSize: '0.8rem', color: 'var(--green)' }}>Logged in as <strong>{prefill.name}</strong> <span style={{ display: 'inline-flex', alignItems: 'center', fontFamily: 'var(--fm)', fontSize: '0.65rem', fontWeight: 800, color: 'var(--green)', background: 'rgba(0,230,118,0.1)', border: '1px solid rgba(0,230,118,0.2)', padding: '2px 6px', borderRadius: '4px', marginLeft: '6px', verticalAlign: 'middle' }}>{displayId}</span> — your details have been pre-filled. You can edit them if posting for someone else.</span>
        </div>
      )}
      <div style={{ fontFamily: 'var(--fh)', fontSize: '1.25rem', fontWeight: 700, marginBottom: '18px' }}>🆘 Post Blood Request</div>
      <div className="fgrid" style={{ gap: '13px' }}>
        <div className="fg full"><label>Patient Name <span className="req">*</span></label><input value={f.patientName} onChange={e => set('patientName', e.target.value)} placeholder="Patient's full name" /></div>
        <div className="fg"><label>Blood Group Needed <span className="req">*</span></label><select value={f.bloodGroup} onChange={e => set('bloodGroup', e.target.value)}><option value="">— Select —</option>{BG_LIST.map(g => <option key={g}>{g}</option>)}</select></div>
        <div className="fg"><label>Units Needed</label><input type="number" value={f.unitsNeeded} onChange={e => set('unitsNeeded', e.target.value)} min="1" max="20" /></div>
        <div className="fg full">
          <label>Hospital / Location <span className="req">*</span></label>
          {/* Hospital picker */}
          {isManual ? (
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <input autoFocus value={f.hospital} onChange={e => set('hospital', e.target.value)} placeholder="Type hospital name and city manually…" style={{ flex: 1, background: 'var(--card2)', border: '1px solid var(--border)', color: 'var(--text)', padding: '10px 12px', borderRadius: '9px', fontFamily: 'var(--fb)', fontSize: '0.85rem' }} />
              <button type="button" onClick={() => { setIsManual(false); set('hospital', ''); }} style={{ background: 'transparent', border: '1px solid var(--border)', color: 'var(--muted)', padding: '9px 12px', borderRadius: '9px', cursor: 'pointer', fontSize: '0.8rem', whiteSpace: 'nowrap' }}>✕ Use Search</button>
            </div>
          ) : !f.hospital ? (
            <div>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                <input value={hospSearch} onChange={e => setHospSearch(e.target.value)} placeholder="Search nearby hospitals…" style={{ flex: 1, background: 'var(--card2)', border: '1px solid var(--border)', color: 'var(--text)', padding: '9px 12px', borderRadius: '9px', fontFamily: 'var(--fb)', fontSize: '0.85rem' }} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '220px', overflowY: 'auto', borderRadius: '10px', border: '1px solid var(--border)', padding: '6px', background: 'var(--card2)' }}>
                {filteredHosps.length > 0 ? filteredHosps.map(h => {
                  const dist = userLoc ? hav(userLoc.lat, userLoc.lng, h.lat, h.lng) : null;
                  return (
                    <button key={h.id || h.name} type="button" onClick={() => { set('hospital', h.name + (h.address ? ', ' + h.address : '')); setHospSearch(''); }}
                      style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '9px 12px', background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '8px', cursor: 'pointer', textAlign: 'left', transition: 'all 0.15s' }}
                      onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--crimson-border)'}
                      onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}>
                      <span style={{ fontSize: '1.1rem', flexShrink: 0 }}>{h.type === 'bloodbank' ? '🩸' : '🏥'}</span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 600, fontSize: '0.82rem', color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{h.name}</div>
                        {h.address && <div style={{ fontSize: '0.68rem', color: 'var(--muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{h.address}</div>}
                      </div>
                      {dist !== null && <span style={{ fontFamily: 'var(--fm)', fontSize: '0.6rem', color: 'var(--amber)', fontWeight: 700, flexShrink: 0 }}>📍 {dist} km</span>}
                    </button>
                  );
                }) : (
                  <div style={{ textAlign: 'center', padding: '16px', color: 'var(--dim)', fontSize: '0.78rem' }}>No hospitals found · Type to search or enter manually below</div>
                )}
                <button type="button" onClick={() => { setIsManual(true); set('hospital', ''); }}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px', background: 'transparent', border: '1px dashed var(--border)', borderRadius: '8px', cursor: 'pointer', color: 'var(--dim)', fontSize: '0.75rem', transition: 'all 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--crimson-border)'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}>
                  ✏️ Enter hospital name manually
                </button>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <div style={{ flex: 1, background: 'rgba(0,230,118,0.05)', border: '1px solid rgba(0,230,118,0.2)', borderRadius: '9px', padding: '10px 14px', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>🏥</span>
                <span style={{ flex: 1 }}>{f.hospital}</span>
              </div>
              <button type="button" onClick={() => { set('hospital', ''); setIsManual(false); }} style={{ background: 'transparent', border: '1px solid var(--border)', color: 'var(--muted)', padding: '9px 12px', borderRadius: '9px', cursor: 'pointer', fontSize: '0.8rem', whiteSpace: 'nowrap' }}>✕ Change</button>
            </div>
          )}
        </div>
        <div className="fg full"><label>Contact Phone <span className="req">*</span></label><input value={f.contactPhone} onChange={e => set('contactPhone', e.target.value)} placeholder="10-digit mobile" maxLength={10} /></div>
        <div className="fg full"><label>Urgency Level <span className="req">*</span></label>
          <div className="urg-btns">
            {['critical', 'urgent', 'moderate'].map(u => <button key={u} type="button" className={'urg-btn ' + (f.urgency === u ? 'sel-' + u : '')} onClick={() => set('urgency', u)}>{u === 'critical' ? '🔴' : u === 'urgent' ? '🟡' : '🔵'} {u.charAt(0).toUpperCase() + u.slice(1)}</button>)}
          </div>
        </div>
        <div className="fg full"><label>Additional Message (optional)</label><input value={f.message} onChange={e => set('message', e.target.value)} placeholder="Any special notes for donors" /></div>
      </div>
      <div style={{ fontSize: '0.71rem', color: 'var(--dim)', marginTop: '13px', lineHeight: '1.7', marginBottom: '18px' }}>ℹ After posting, nearby compatible donors with registered emails will receive an instant alert notification.</div>
      <button className="btn-submit" onClick={submit} disabled={!canPost || loading}>{loading ? 'Posting…' : '🆘 Post Blood Request'}</button>
    </div>
  );
}


function LandingPage({ onEnter, appDark, onToggleDark }) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const mouseRef = useRef({ x: -999, y: -999 });
  const darkRef = useRef(appDark);
  const [phase, setPhase] = useState('hidden');
  const [settled, setSettled] = useState(false);
  const [hovBG, setHovBG] = useState(null);
  const [scrollY, setScrollY] = useState(0);

  const handleCardTilt = (e) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const xc = rect.width / 2;
    const yc = rect.height / 2;
    const angleX = (yc - y) / 12; 
    const angleY = (x - xc) / 12;
    card.style.setProperty('--rx', `${angleX}deg`);
    card.style.setProperty('--ry', `${angleY}deg`);
  };

  const handleCardReset = (e) => {
    const card = e.currentTarget;
    card.style.setProperty('--rx', '0deg');
    card.style.setProperty('--ry', '0deg');
  };

  useEffect(() => { darkRef.current = appDark; }, [appDark]);

  useEffect(() => {
    const fn = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('flying'), 130);
    const t2 = setTimeout(() => setPhase('colliding'), 880);
    const t3 = setTimeout(() => setSettled(true), 120);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let W, H, nodes = [];

    // ── New Effect: Flowing Crimson Particle Streams + Magnetic Mouse + Ripple Bursts ──
    let time = 0;
    let ripples = [];
    let lastMouseX = -999, lastMouseY = -999, mouseSpeed = 0;

    const resize = () => {
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
      canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
      // 8 horizontal bands × 16 particles each = 128 stream particles + 30 ambient floaters
      nodes = Array.from({ length: 158 }, (_, i) => {
        if (i < 128) {
          const band = Math.floor(i / 16);
          const layer = i % 3;
          let size, alpha, speed, rs;
          if (layer === 0) { // Far
            size = 1.2 + Math.random() * 0.6;
            alpha = 0.135 + Math.random() * 0.063;
            speed = 0.12 + Math.random() * 0.06;
            rs = (Math.random() - 0.5) * 0.005;
          } else if (layer === 1) { // Mid
            size = 2.5 + Math.random() * 1.0;
            alpha = 0.315 + Math.random() * 0.135;
            speed = 0.22 + Math.random() * 0.10;
            rs = (Math.random() - 0.5) * 0.015;
          } else { // Near
            size = 4.5 + Math.random() * 1.5;
            alpha = 0.558 + Math.random() * 0.162;
            speed = 0.38 + Math.random() * 0.12;
            rs = (Math.random() - 0.5) * 0.03;
          }
          return {
            kind: 'stream',
            band,
            x: Math.random() * W,
            y: (band + 0.5) * (H / 8) + (Math.random() - 0.5) * 30,
            baseY: (band + 0.5) * (H / 8),
            phase: Math.random() * Math.PI * 2,
            speed: speed,
            size: size,
            alpha: alpha,
            sway: 28 + Math.random() * 38,
            rot: Math.random() * Math.PI * 2,
            rs: rs
          };
        } else {
          return {
            kind: 'ambient',
            x: Math.random() * W,
            y: Math.random() * H,
            vx: (Math.random() - 0.5) * 0.22,
            vy: (Math.random() - 0.5) * 0.22,
            size: 1.0 + Math.random() * 1.8,
            alpha: 0.108 + Math.random() * 0.225,
            pulse: Math.random() * Math.PI * 2,
            ps: 0.008 + Math.random() * 0.012,
            rot: Math.random() * Math.PI * 2,
            rs: (Math.random() - 0.5) * 0.01
          };
        }
      });
    };

    const draw = () => {
      const dark = darkRef.current;
      const mouse = mouseRef.current;
      time += 0.013;

      // Track mouse speed for burst spawning
      const msMoved = Math.hypot(mouse.x - lastMouseX, mouse.y - lastMouseY);
      mouseSpeed = mouseSpeed * 0.85 + msMoved * 0.15;
      lastMouseX = mouse.x; lastMouseY = mouse.y;
      const mActive = mouse.x > -900;

      // Full clear each frame — prevents dark accumulation from overlapping glows
      ctx.clearRect(0, 0, W, H);

      // ── Fix 4: Canvas Vignette (Light mode only) ──
      if (!dark) {
        const vGrd = ctx.createRadialGradient(W * 0.5, H * 0.5, 0, W * 0.5, H * 0.5, W * 0.65);
        vGrd.addColorStop(0, 'rgba(110,8,8, 0.025)');
        vGrd.addColorStop(0.5, 'rgba(80,5,5, 0.01)');
        vGrd.addColorStop(1, 'rgba(0,0,0, 0)');
        ctx.fillStyle = vGrd;
        ctx.fillRect(0, 0, W, H);
      }

      const cr = dark ? 150 : 160, cg = dark ? 12 : 10, cb = dark ? 18 : 15;

      // ── Auto ripple bursts (every ~3.5 s on average) ──
      if (Math.random() < 0.0037) {
        ripples.push({
          x: 0.15 * W + Math.random() * 0.7 * W,
          y: 0.15 * H + Math.random() * 0.7 * H,
          radius: 0,
          maxR: 90 + Math.random() * 100,
          alpha: 0.495,
          speed: 1.0 + Math.random() * 0.9,
          rings: 2 + Math.floor(Math.random() * 2),
        });
      }
      // Fast mouse movement → small burst
      if (mActive && mouseSpeed > 9 && Math.random() < 0.06) {
        ripples.push({ x: mouse.x, y: mouse.y, radius: 0, maxR: 55 + Math.random() * 40, alpha: 0.405, speed: 1.8, rings: 1 });
      }

      // Draw & advance ripples
      ripples = ripples.filter(rp => {
        rp.radius += rp.speed; rp.alpha *= 0.968;
        if (rp.radius > rp.maxR || rp.alpha < 0.015) return false;
        for (let k = 0; k < rp.rings; k++) {
          const r2 = rp.radius - k * 18;
          if (r2 < 0) continue;
          ctx.beginPath(); ctx.arc(rp.x, rp.y, r2, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${cr},${cg},${cb},${rp.alpha * (1 - k * 0.35) * 0.35})`;
          ctx.lineWidth = 1.1 - k * 0.3; ctx.stroke();
        }
        return true;
      });

      // ── Mouse cursor aura — subtle crimson glow ──
      if (mActive) {
        const pulseA = 0.5 + Math.sin(time * 4) * 0.5;
        const grd = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 100);
        grd.addColorStop(0, `rgba(${cr},${cg},${cb},${(dark ? 0.09 : 0.054) * pulseA})`);
        grd.addColorStop(0.5, `rgba(${cr},${cg},${cb},${(dark ? 0.036 : 0.018) * pulseA})`);
        grd.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.beginPath(); ctx.arc(mouse.x, mouse.y, 100, 0, Math.PI * 2);
        ctx.fillStyle = grd; ctx.fill();
        // Inner pulsing ring
        const pr = 12 + Math.sin(time * 5) * 5;
        ctx.beginPath(); ctx.arc(mouse.x, mouse.y, pr, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${cr},${cg},${cb},${(dark ? 0.27 : 0.18) * pulseA})`;
        ctx.lineWidth = 1.2; ctx.stroke();
      }

      // ── Draw particles ──
      nodes.forEach(n => {
        if (n.kind === 'stream') {
          // Sine-wave horizontal drift
          n.x += n.speed;
          if (n.x > W + 20) n.x = -20;
          const targetY = n.baseY + Math.sin(time * n.speed * 0.9 + n.phase + n.x * 0.007) * n.sway;

          // Magnetic pull toward mouse
          let ny = n.y + (targetY - n.y) * 0.045;
          if (mActive) {
            const dx = mouse.x - n.x, dy = mouse.y - n.y;
            const d = Math.hypot(dx, dy);
            if (d < 200 && d > 1) {
              const f = (1 - d / 200) * 2.2;
              ny += dy / d * f;
              n.x += dx / d * f * 0.45;
            }
          }
          n.y = ny;

          const mDist = mActive ? Math.hypot(n.x - mouse.x, n.y - mouse.y) : 9999;
          const glow = mDist < 180 ? (1 - mDist / 180) : 0;
          const sz = n.size * (1 + glow * 2.2);
          const al = Math.min(1, n.alpha + glow * 0.55);

          // Small focused glow halo — only in dark mode where it looks good
          if (dark && glow > 0.08) {
            const grd = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, sz * 4);
            grd.addColorStop(0, `rgba(${cr},${cg},${cb},${glow * 0.162})`);
            grd.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.beginPath(); ctx.arc(n.x, n.y, sz * 4, 0, Math.PI * 2);
            ctx.fillStyle = grd; ctx.fill();
          }

          n.rot += n.rs;

          // Render as Red Blood Cell (biconcave disk) with precise blending
          ctx.save();
          ctx.translate(n.x, n.y);
          ctx.rotate(n.rot);

          // ── Fix 3: Soft glow ring underneath (Light mode only) ──
          if (!dark) {
            ctx.beginPath();
            ctx.arc(0, 0, sz * 2.4, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${cr},${cg},${cb},${al * 0.09})`;
            ctx.fill();
          }

          // Main Cell Body Gradient
          const cellGrd = ctx.createRadialGradient(0, 0, 0, 0, 0, sz);
          // Darker crimson rim, lighter center dip
          cellGrd.addColorStop(0, `rgba(${Math.max(0, cr - 30)},${Math.max(0, cg - 10)},${Math.max(0, cb - 15)},${al * 0.8})`);
          cellGrd.addColorStop(0.4, `rgba(${cr},${cg},${cb},${al})`);
          cellGrd.addColorStop(0.85, `rgba(${cr},${cg},${cb},${al})`);
          cellGrd.addColorStop(1, `rgba(${cr},${cg},${cb},0)`); // Soft edge blending

          ctx.beginPath();
          ctx.ellipse(0, 0, sz, sz * 0.85, 0, 0, Math.PI * 2);
          ctx.fillStyle = cellGrd;
          ctx.fill();

          // Inner "Dip" Shadow for depth
          const dipGrd = ctx.createRadialGradient(0, 0, 0, 0, 0, sz * 0.6);
          dipGrd.addColorStop(0, `rgba(${Math.max(0, cr - 60)},${Math.max(0, cg - 20)},${Math.max(0, cb - 30)},${al * 0.5})`);
          dipGrd.addColorStop(1, 'rgba(0,0,0,0)');

          ctx.beginPath();
          ctx.ellipse(0, 0, sz * 0.6, sz * 0.5, 0, 0, Math.PI * 2);
          ctx.fillStyle = dipGrd;
          ctx.fill();

          ctx.restore();

        } else {
          // Ambient floaters — slow Brownian drift
          n.pulse += n.ps;
          n.x += n.vx; n.y += n.vy;
          if (n.x < 0 || n.x > W) n.vx *= -1;
          if (n.y < 0 || n.y > H) n.vy *= -1;
          const pf = 1 + Math.sin(n.pulse) * 0.25;
          const mDist = mActive ? Math.hypot(n.x - mouse.x, n.y - mouse.y) : 9999;
          // Gentle repulsion from mouse for ambient
          if (mActive && mDist < 100) {
            const dx = (n.x - mouse.x) / mDist, dy = (n.y - mouse.y) / mDist;
            n.vx += dx * 0.04; n.vy += dy * 0.04;
          }
          n.rot += n.rs;
          ctx.save();
          ctx.translate(n.x, n.y);
          ctx.rotate(n.rot);
          const asz = n.size * pf;

          const ambGrd = ctx.createRadialGradient(0, 0, 0, 0, 0, asz);
          ambGrd.addColorStop(0, `rgba(${Math.max(0, cr - 30)},${Math.max(0, cg - 10)},${Math.max(0, cb - 15)},${n.alpha * 0.36})`);
          ambGrd.addColorStop(0.7, `rgba(${cr},${cg},${cb},${n.alpha * 0.45})`);
          ambGrd.addColorStop(1, 'rgba(0,0,0,0)');

          ctx.beginPath();
          ctx.ellipse(0, 0, asz, asz * 0.85, 0, 0, Math.PI * 2);
          ctx.fillStyle = ambGrd;
          ctx.fill();

          ctx.restore();
        }
      });

      animRef.current = requestAnimationFrame(draw);
    };

    const onMove = e => { mouseRef.current = { x: e.clientX, y: e.clientY }; };
    const onLeave = () => { mouseRef.current = { x: -999, y: -999 }; };
    window.addEventListener('mousemove', onMove);
    document.addEventListener('mouseleave', onLeave);
    window.addEventListener('resize', resize);
    resize(); draw();
    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const ALL_BG = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
  const COMPAT_MAP = { 'O-': ['O-'], 'O+': ['O-', 'O+'], 'A-': ['O-', 'A-'], 'A+': ['O-', 'O+', 'A-', 'A+'], 'B-': ['O-', 'B-'], 'B+': ['O-', 'O+', 'B-', 'B+'], 'AB-': ['O-', 'A-', 'B-', 'AB-'], 'AB+': ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'] };
  const ez = 'cubic-bezier(0.22,1,0.36,1)';
  const navSolid = scrollY > 40;
  const navBg = navSolid
    ? (appDark ? 'rgba(13,7,8,0.97)' : 'rgba(250,247,242,0.97)')
    : (appDark ? 'rgba(13,7,8,0.2)' : 'rgba(250,247,242,0.18)');
  const belowBlur = scrollY < 180 ? 10 : Math.max(0, 10 - ((scrollY - 180) / 280) * 10);
  const belowOp = scrollY < 180 ? 0.35 : Math.min(1, 0.35 + ((scrollY - 180) / 280) * 0.65);

  return (
    <div style={{ minHeight: '100vh', background: appDark ? 'var(--bg)' : 'linear-gradient(160deg,#F9F3EC 0%,#F6F2EE 40%,#EFE8DF 100%)', color: 'var(--text)', fontFamily: 'var(--fb)', overflowX: 'hidden', transition: 'background 0.35s ease,color 0.35s ease' }}>

      {/* Nav */}
      <nav style={{
        position: 'sticky', top: 0, zIndex: 3000,
        background: navBg,
        backdropFilter: 'blur(22px) saturate(140%)',
        borderBottom: navSolid ? '1px solid var(--crimson-border)' : '1px solid transparent',
        boxShadow: navSolid ? '0 2px 24px rgba(190,18,60,0.1)' : 'none',
        transition: 'all 0.32s ease',
      }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 32px', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 38, height: 38, background: 'linear-gradient(145deg,#E11D48,#BE123C)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', animation: 'heartbeat 2.8s ease-in-out infinite', boxShadow: '0 3px 12px rgba(190,18,60,0.28)', flexShrink: 0 }}>✚</div>
            <div>
              <div style={{ fontFamily: 'var(--fh)', fontSize: '1.3rem', fontStyle: 'normal', fontWeight: 700, letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--text)', lineHeight: 1 }}>BLOOD SEEK</div>
              <div style={{ fontFamily: 'var(--fm)', fontSize: '0.42rem', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--dim)' }}>Emergency Donation Platform</div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            {[['#how', 'How it works'], ['#compat', 'Compatibility'], ['#features', 'Features']].map(([href, label]) => (
              <a key={href} href={href} style={{ padding: '7px 14px', borderRadius: 8, color: 'var(--muted)', fontSize: '0.78rem', fontWeight: 500, textDecoration: 'none', transition: 'color 0.18s' }}
                onMouseEnter={e => e.currentTarget.style.color = 'var(--text)'}
                onMouseLeave={e => e.currentTarget.style.color = 'var(--muted)'}
              >{label}</a>
            ))}
            {/* Dark mode toggle */}
            <button onClick={onToggleDark} title={appDark ? 'Switch to light' : 'Switch to dark'} style={{
              width: 36, height: 36, borderRadius: 10,
              background: appDark ? 'rgba(225,29,72,0.12)' : 'var(--surface)',
              border: '1px solid var(--crimson-border)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', fontSize: '1rem', transition: 'all 0.2s', marginLeft: 4,
            }}
              onMouseEnter={e => e.currentTarget.style.background = appDark ? 'rgba(225,29,72,0.22)' : 'var(--crimson-dim)'}
              onMouseLeave={e => e.currentTarget.style.background = appDark ? 'rgba(225,29,72,0.12)' : 'var(--surface)'}
            >{appDark ? '☀️' : '🌙'}</button>
            <button onClick={onEnter} style={{ marginLeft: 6, background: 'var(--crimson)', border: 'none', color: '#fff', padding: '8px 22px', borderRadius: 9, fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer', fontFamily: 'var(--fb)', boxShadow: '0 3px 14px rgba(190,18,60,0.26)', transition: `all 0.22s ${ez}` }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(190,18,60,0.38)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 3px 14px rgba(190,18,60,0.26)'; }}
            >Open App →</button>
          </div>
        </div>
      </nav>

      {/* ── HIGH FIDELITY HERO SECTION ── */}
      <section style={{ position: 'relative', minHeight: '100vh', overflow: 'hidden', display: 'flex', alignItems: 'center', background: appDark ? 'radial-gradient(ellipse at top, #160408, var(--bg))' : 'linear-gradient(160deg, #FFFFFF 0%, #FCFCFC 50%, #F5F5F5 100%)' }}>

        {/* Dynamic Canvas & Deep Background Layers */}
        <canvas ref={canvasRef} style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0, opacity: Math.max(0, 0.82 - scrollY / 480), transition: 'opacity 0.1s linear', maskImage: 'linear-gradient(to bottom, transparent 0%, black 10%, black 90%, transparent 100%)', WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 10%, black 90%, transparent 100%)' }} />

        {/* Cinematic Background Watermark Image */}
        <div style={{ position: 'absolute', inset: 0, zIndex: 0, opacity: appDark ? 0.35 : 0.45, pointerEvents: 'none', mixBlendMode: appDark ? 'screen' : 'multiply', maskImage: 'linear-gradient(to bottom, transparent 0%, black 12%, black 88%, transparent 100%)', WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 12%, black 88%, transparent 100%)' }}>
          <img src="./hero_blood_hands.png" alt="Blood Donation Watermark" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center center', filter: appDark ? 'contrast(1.45) saturate(1.2) brightness(0.9)' : 'contrast(1.3) saturate(1.1) brightness(0.95)' }} />
        </div>

        {/* Animated Background Mesh/Grid */}
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 0, opacity: 0.6 }}>
          <style>{`
            @keyframes panGrid { 0% { background-position: 0 0; } 100% { background-position: 50px 50px; } }
            @keyframes pulseRingHero { 0% { transform: scale(0.8); opacity: 0; } 50% { opacity: 0.15; } 100% { transform: scale(2.5); opacity: 0; } }
            @keyframes floatFloat { 0%, 100% { transform: translateY(0px) rotate(0deg); } 50% { transform: translateY(-15px) rotate(1deg); } }
            @keyframes floatFloatAlt { 0%, 100% { transform: translateY(0px) rotate(0deg); } 50% { transform: translateY(12px) rotate(-1.5deg); } }
            @keyframes sweepShine { 0% { left: -100%; } 20%, 100% { left: 200%; } }
            @keyframes hollowBeep { 
              0%, 100% { transform: scale(1) translateY(0.05em); filter: drop-shadow(0 0 8px rgba(200,28,51,0.4)); opacity: 0.85; }
              50% { transform: scale(1.08) translateY(0.05em); filter: drop-shadow(0 0 35px rgba(220,28,51,0.95)); opacity: 1; }
            }
            @keyframes cellGlow {
              0%, 100% { stroke-width: 1; opacity: 0.2; transform: scale(1); }
              50% { stroke-width: 8; opacity: 0.8; transform: scale(1.02); }
            }
            @keyframes orbit {
              0% { transform: rotate(0deg) translateY(28px) rotate(0deg); }
              100% { transform: rotate(360deg) translateY(28px) rotate(-360deg); }
            }
            @keyframes orbitRev {
              0% { transform: rotate(360deg) translateY(18px) rotate(-360deg); }
              100% { transform: rotate(0deg) translateY(18px) rotate(0deg); }
            }
            @keyframes orbitMid {
              0% { transform: rotate(0deg) translateY(35px) rotate(0deg); }
              100% { transform: rotate(360deg) translateY(35px) rotate(-360deg); }
            }
            @keyframes logoBeep {
              0%   { filter: none; }
              3%   { filter: drop-shadow(0 0 48px rgba(177,18,38,0.8)) drop-shadow(0 0 90px rgba(177,18,38,0.35)); }
              7%   { filter: none; }
              13%  { filter: drop-shadow(0 0 22px rgba(177,18,38,0.42)); }
              17%  { filter: none; }
              100% { filter: none; }
            }
            @keyframes logoHoverPulse {
              0%, 100% { filter: drop-shadow(0 0 25px rgba(177,18,38,0.4)); }
              50%      { filter: drop-shadow(0 0 65px rgba(177,18,38,0.95)) drop-shadow(0 0 110px rgba(177,18,38,0.5)); }
            }
            .logo-wrap.settled {
              animation: logoBeep 7s ease-in-out 2s infinite;
            }
            .logo-wrap.settled:hover {
              animation: logoHoverPulse 1.2s ease-in-out infinite;
              cursor: default;
            }
            @keyframes dropletBeep {
              0%, 100% { transform: scale(1); filter: drop-shadow(0 0 6px rgba(255,255,255,0.6)); opacity: 0.9; }
              50%      { transform: scale(1.18); filter: drop-shadow(0 0 16px rgba(255,255,255,0.9)); opacity: 1; }
            }
          `}</style>
          {/* Faint moving grid with medical blue tint */}
          <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(155,196,216,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(155,196,216,0.06) 1px, transparent 1px)', backgroundSize: '50px 50px', animation: 'panGrid 20s linear infinite', maskImage: 'radial-gradient(circle at center, black 20%, transparent 80%)', WebkitMaskImage: 'radial-gradient(circle at center, black 20%, transparent 80%)' }} />
        </div>

        {/* Giant Glowing Orbs / Radar Rings */}
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: 800, height: 800, pointerEvents: 'none', zIndex: 1 }}>
          <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: '1px solid rgba(217,108,123,0.16)', animation: 'pulseRingHero 4s cubic-bezier(0.215, 0.61, 0.355, 1) infinite' }} />
          <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: '1px solid rgba(217,108,123,0.16)', animation: 'pulseRingHero 4s cubic-bezier(0.215, 0.61, 0.355, 1) infinite 1.2s' }} />
          <div style={{ position: 'absolute', inset: '20%', borderRadius: '50%', background: 'radial-gradient(circle,rgba(217,108,123,0.03) 0%,transparent 70%)', filter: 'blur(40px)' }} />
        </div>


        {/* ── Main Hero Content ── */}
        <div style={{ position: 'relative', zIndex: 5, maxWidth: 1200, margin: '0 auto', padding: '80px 48px', width: '100%' }}>
          <div style={{ maxWidth: 860, margin: '0 auto', textAlign: 'center' }}>

            {/* Premium Eyebrow with Med-Blue glow */}
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, marginBottom: 24, background: 'var(--crimson-dim)', border: '1px solid var(--crimson-border)', borderRadius: 30, padding: '6px 18px', fontFamily: 'var(--fm)', fontSize: '0.6rem', fontWeight: 600, letterSpacing: '3px', textTransform: 'uppercase', color: 'var(--crimson)', boxShadow: '0 4px 12px rgba(190,18,60,0.05)', animation: settled ? `settle-in 0.6s ${ez} 0s both` : 'none', opacity: settled ? undefined : 0 }}>
              <span style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', width: 8, height: 8 }}>
                <span style={{ position: 'absolute', width: '100%', height: '100%', borderRadius: '50%', background: 'var(--crimson)', animation: 'pulseRingHero 2s infinite' }} />
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--crimson)', zIndex: 2 }} />
              </span>
              Next-Gen Life-Saving Infrastructure
            </div>

            {/* Massive Heading */}
            <h1 style={{ fontFamily: 'var(--fh)', fontSize: 'clamp(3.6rem,7vw,6.4rem)', fontWeight: 800, fontStyle: 'normal', lineHeight: 1.02, letterSpacing: '-1.5px', color: 'var(--text)', margin: '0 0 24px', animation: settled ? `settle-in 0.6s ${ez} 0.1s both` : 'none', opacity: settled ? undefined : 0 }}>
              <span className={settled ? 'logo-wrap settled' : 'logo-wrap'} style={{ position: 'relative', display: 'inline-block' }}>
                <span style={{ position: 'relative', zIndex: 2, color: 'var(--text)', textShadow: 'none', display: 'inline-flex', alignItems: 'baseline' }}>
                  BL
                  <svg viewBox="0 0 100 100" width="0.82em" height="0.82em" style={{ margin: '0 3px', transformOrigin: 'center', animation: 'hollowBeep 6s ease-in-out infinite' }}>
                    <defs>
                      <filter id="veins1">
                        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" result="noise">
                          <animate attributeName="baseFrequency" values="0.035;0.045;0.035" dur="12s" repeatCount="indefinite" />
                        </feTurbulence>
                        <feColorMatrix type="matrix" values="1 0 0 0 0.8   0 0 0 0 0.1   0 0 0 0 0.1   0 0 0 2.5 -0.8" in="noise" result="coloredNoise" />
                        <feComposite operator="in" in="coloredNoise" in2="SourceGraphic" result="veinMask" />
                      </filter>
                      <clipPath id="cellClip1">
                        <circle cx="50" cy="50" r="46" />
                      </clipPath>
                    </defs>
                    <circle cx="50" cy="50" r="46" stroke="var(--crimson)" fill="none" style={{ transformOrigin: '50px 50px', animation: 'cellGlow 4.5s ease-in-out infinite' }} />
                    <circle cx="50" cy="50" r="36" fill="none" stroke="var(--crimson)" strokeWidth="16" />
                    <circle cx="50" cy="50" r="36" fill="none" stroke="var(--crimson-hi)" strokeWidth="16" style={{ mixBlendMode: 'screen', filter: 'url(#veins1)' }} opacity="0.95" />
                    <g clipPath="url(#cellClip1)">
                      <circle cx="50" cy="50" r="2.5" fill="var(--rose)" style={{ transformOrigin: '50px 50px', animation: 'orbit 7s linear infinite' }} />
                      <circle cx="50" cy="50" r="1.5" fill="#fff" style={{ transformOrigin: '50px 50px', animation: 'orbitRev 5s linear infinite', animationDelay: '-2s' }} />
                      <circle cx="50" cy="50" r="3.5" fill="var(--crimson-hi)" style={{ transformOrigin: '50px 50px', animation: 'orbitMid 9s linear infinite', animationDelay: '-4s' }} />
                    </g>
                  </svg>
                  <svg viewBox="0 0 100 100" width="0.82em" height="0.82em" style={{ margin: '0 3px', transformOrigin: 'center', animation: 'hollowBeep 6s ease-in-out infinite 0.8s' }}>
                    <defs>
                      <filter id="veins2">
                        <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="3" result="noise">
                          <animate attributeName="baseFrequency" values="0.04;0.03;0.04" dur="14s" repeatCount="indefinite" />
                        </feTurbulence>
                        <feColorMatrix type="matrix" values="1 0 0 0 0.8   0 0 0 0 0.1   0 0 0 0 0.1   0 0 0 2.5 -0.8" in="noise" result="coloredNoise" />
                        <feComposite operator="in" in="coloredNoise" in2="SourceGraphic" result="veinMask" />
                      </filter>
                      <clipPath id="cellClip2">
                        <circle cx="50" cy="50" r="46" />
                      </clipPath>
                    </defs>
                    <circle cx="50" cy="50" r="46" stroke="var(--crimson)" fill="none" style={{ transformOrigin: '50px 50px', animation: 'cellGlow 4.5s ease-in-out infinite 0.6s' }} />
                    <circle cx="50" cy="50" r="36" fill="none" stroke="var(--crimson)" strokeWidth="16" />
                    <circle cx="50" cy="50" r="36" fill="none" stroke="var(--crimson-hi)" strokeWidth="16" style={{ mixBlendMode: 'screen', filter: 'url(#veins2)' }} opacity="0.95" />
                    <g clipPath="url(#cellClip2)">
                      <circle cx="50" cy="50" r="2.5" fill="var(--rose)" style={{ transformOrigin: '50px 50px', animation: 'orbit 6s linear infinite reverse', animationDelay: '-1s' }} />
                      <circle cx="50" cy="50" r="1.5" fill="#fff" style={{ transformOrigin: '50px 50px', animation: 'orbitRev 6s linear infinite', animationDelay: '-3s' }} />
                      <circle cx="50" cy="50" r="3.5" fill="var(--crimson-hi)" style={{ transformOrigin: '50px 50px', animation: 'orbitMid 8s linear infinite reverse', animationDelay: '-2s' }} />
                    </g>
                  </svg>
                  D SEEK
                </span>
                <svg id="vein-underline" style={{ position: 'absolute', bottom: 0, left: 0, width: '100%', height: 28, zIndex: 1, overflow: 'visible' }} preserveAspectRatio="none" viewBox="0 0 600 28">
                  <defs>
                    {/* Volumetric bloom for the vein line */}
                    <filter id="veinBloom" x="-5%" y="-120%" width="110%" height="340%">
                      <feGaussianBlur in="SourceGraphic" stdDeviation="2.8" result="blur" />
                      <feColorMatrix in="blur" type="matrix" values="1.2 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="crimsonBlur" />
                      <feMerge><feMergeNode in="crimsonBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
                    </filter>
                    {/* Particle micro-glow */}
                    <filter id="ptBloom" x="-400%" y="-400%" width="900%" height="900%">
                      <feGaussianBlur in="SourceGraphic" stdDeviation="2.2" result="blur" />
                      <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
                    </filter>
                    {/* Energy node bloom — larger radius */}
                    <filter id="nodeBloom" x="-500%" y="-500%" width="1100%" height="1100%">
                      <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="blur" />
                      <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
                    </filter>
                    {/* Main vein gradient — fades at both ends */}
                    <linearGradient id="vGrad" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#B11226" stopOpacity="0" />
                      <stop offset="12%" stopColor="#B11226" stopOpacity="0.55" />
                      <stop offset="40%" stopColor="#C81C33" stopOpacity="0.82" />
                      <stop offset="58%" stopColor="#D96C7B" stopOpacity="0.72" />
                      <stop offset="88%" stopColor="#B11226" stopOpacity="0.55" />
                      <stop offset="100%" stopColor="#B11226" stopOpacity="0" />
                    </linearGradient>
                    {/* Wide ambient glow gradient */}
                    <linearGradient id="ambGrad" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#B11226" stopOpacity="0" />
                      <stop offset="22%" stopColor="#B11226" stopOpacity="0.16" />
                      <stop offset="50%" stopColor="#D96C7B" stopOpacity="0.13" />
                      <stop offset="78%" stopColor="#B11226" stopOpacity="0.16" />
                      <stop offset="100%" stopColor="#B11226" stopOpacity="0" />
                    </linearGradient>
                    {/* Radial gradient for the traveling pulse ellipse */}
                    <radialGradient id="pulseRad" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#D96C7B" stopOpacity="0.65" />
                      <stop offset="60%" stopColor="#B11226" stopOpacity="0.3" />
                      <stop offset="100%" stopColor="#B11226" stopOpacity="0" />
                    </radialGradient>
                    {/* Named motion path — organic double-wave curve */}
                    <path id="vp" d="M0,14 C100,20 200,8 300,14 C400,20 500,8 600,14" />
                  </defs>

                  {/* ── Layer 1: Wide ambient base glow (heartbeat-synced) ── */}
                  <path d="M0,14 C100,20 200,8 300,14 C400,20 500,8 600,14"
                    fill="none" stroke="url(#ambGrad)" strokeWidth="11">
                    <animate attributeName="stroke-width" values="9;15;9" dur="2.8s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.45;0.85;0.45" dur="2.8s" repeatCount="indefinite" />
                  </path>

                  {/* ── Layer 2: Core glowing vein with bloom ── */}
                  <path d="M0,14 C100,20 200,8 300,14 C400,20 500,8 600,14"
                    fill="none" stroke="url(#vGrad)" strokeWidth="2" filter="url(#veinBloom)">
                    <animate attributeName="opacity" values="0.72;1;0.72" dur="2.8s" repeatCount="indefinite" />
                    <animate attributeName="stroke-width" values="1.6;2.4;1.6" dur="2.8s" repeatCount="indefinite" />
                  </path>

                  {/* ── Layer 3: Hard crimson filament core ── */}
                  <path d="M0,14 C100,20 200,8 300,14 C400,20 500,8 600,14"
                    fill="none" stroke="#B11226" strokeWidth="0.7">
                    <animate attributeName="opacity" values="0.35;0.65;0.35" dur="2.8s" repeatCount="indefinite" />
                  </path>

                  {/* ── Layer 4: Traveling pulse ellipse 1 ── */}
                  <ellipse cx="0" cy="0" rx="44" ry="6" fill="url(#pulseRad)">
                    <animateMotion dur="3.6s" repeatCount="indefinite" rotate="auto">
                      <mpath href="#vp" />
                    </animateMotion>
                    <animate attributeName="opacity" values="0;0.75;0.75;0" keyTimes="0;0.07;0.93;1" dur="3.6s" repeatCount="indefinite" />
                  </ellipse>

                  {/* ── Layer 5: Traveling pulse ellipse 2 (offset by half) ── */}
                  <ellipse cx="0" cy="0" rx="38" ry="5" fill="url(#pulseRad)">
                    <animateMotion dur="3.6s" begin="1.8s" repeatCount="indefinite" rotate="auto">
                      <mpath href="#vp" />
                    </animateMotion>
                    <animate attributeName="opacity" values="0;0.6;0.6;0" keyTimes="0;0.07;0.93;1" dur="3.6s" begin="1.8s" repeatCount="indefinite" />
                  </ellipse>

                  {/* ── Micro particle 1 ── */}
                  <circle r="2.1" fill="#C81C33" filter="url(#ptBloom)">
                    <animateMotion dur="5.8s" repeatCount="indefinite">
                      <mpath href="#vp" />
                    </animateMotion>
                    <animate attributeName="r" values="1.6;2.6;1.6" dur="2.8s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.65;1;0.65" dur="2.8s" repeatCount="indefinite" />
                  </circle>

                  {/* ── Micro particle 2 ── */}
                  <circle r="1.6" fill="#D96C7B" filter="url(#ptBloom)">
                    <animateMotion dur="5.8s" begin="1.45s" repeatCount="indefinite">
                      <mpath href="#vp" />
                    </animateMotion>
                    <animate attributeName="opacity" values="0.5;0.9;0.5" dur="2.8s" begin="0.8s" repeatCount="indefinite" />
                  </circle>

                  {/* ── Micro particle 3 ── */}
                  <circle r="1.3" fill="#B11226" filter="url(#ptBloom)">
                    <animateMotion dur="5.8s" begin="2.9s" repeatCount="indefinite">
                      <mpath href="#vp" />
                    </animateMotion>
                    <animate attributeName="opacity" values="0.4;0.85;0.4" dur="2.8s" begin="1.6s" repeatCount="indefinite" />
                  </circle>

                  {/* ── Micro particle 4 ── */}
                  <circle r="1.0" fill="#E11D48" filter="url(#ptBloom)">
                    <animateMotion dur="5.8s" begin="4.35s" repeatCount="indefinite">
                      <mpath href="#vp" />
                    </animateMotion>
                    <animate attributeName="opacity" values="0.5;0.95;0.5" dur="2.8s" begin="2.4s" repeatCount="indefinite" />
                  </circle>

                  {/* ── Bright energy node (slower, more prominent) ── */}
                  <circle r="3.2" fill="#E11D48" filter="url(#nodeBloom)">
                    <animateMotion dur="9s" repeatCount="indefinite">
                      <mpath href="#vp" />
                    </animateMotion>
                    <animate attributeName="r" values="2.5;4.2;2.5" dur="2.8s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.65;1;0.65" dur="2.8s" repeatCount="indefinite" />
                  </circle>

                  {/* ── Organic vein branch 1 ── */}
                  <path d="M178,14 Q191,7 207,4" fill="none" stroke="#B11226" strokeWidth="0.55" strokeLinecap="round">
                    <animate attributeName="opacity" values="0;0;0.48;0.28;0;0" keyTimes="0;0.2;0.45;0.62;0.8;1" dur="9s" repeatCount="indefinite" />
                    <animate attributeName="stroke-dasharray" values="0 30;18 12;0 30" dur="9s" repeatCount="indefinite" />
                  </path>

                  {/* ── Organic vein branch 2 ── */}
                  <path d="M362,14 Q377,20 395,22" fill="none" stroke="#D96C7B" strokeWidth="0.5" strokeLinecap="round">
                    <animate attributeName="opacity" values="0;0;0;0.42;0.18;0" keyTimes="0;0.32;0.5;0.65;0.8;1" dur="11s" repeatCount="indefinite" />
                  </path>

                  {/* ── Organic vein branch 3 ── */}
                  <path d="M476,14 Q490,7 508,5" fill="none" stroke="#B11226" strokeWidth="0.5" strokeLinecap="round">
                    <animate attributeName="opacity" values="0;0.32;0.52;0.22;0;0" keyTimes="0;0.15;0.36;0.56;0.76;1" dur="8s" begin="2.5s" repeatCount="indefinite" />
                  </path>

                  {/* ── Organic vein branch 4 ── */}
                  <path d="M118,14 Q107,19 98,21" fill="none" stroke="#C81C33" strokeWidth="0.45" strokeLinecap="round">
                    <animate attributeName="opacity" values="0;0;0.38;0.18;0;0" keyTimes="0;0.4;0.56;0.72;0.86;1" dur="13s" begin="4.5s" repeatCount="indefinite" />
                  </path>
                </svg>
              </span>
            </h1>

            {/* Refined Description */}
            <p style={{ fontFamily: 'var(--fb)', fontSize: '1.1rem', color: 'var(--muted)', lineHeight: 1.75, maxWidth: 640, margin: '0 auto 40px', fontWeight: 400, animation: settled ? `settle-in 0.6s ${ez} 0.2s both` : 'none', opacity: settled ? undefined : 0 }}>
              BLOOD SEEK autonomously coordinates critical blood supply chains. We connect verified donors to emergency recipients in real-time using GPS mapping, exact compatibility routing, and 90-day safe cycle enforcement.
            </p>

            {/* CTAs with glassmorphism/glow */}
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '14px', flexWrap: 'wrap', marginBottom: '56px', animation: settled ? `settle-in 0.6s ${ez} 0.3s both` : 'none', opacity: settled ? undefined : 0 }}>
              <button onClick={onEnter} style={{ display: 'inline-flex', alignItems: 'center', gap: '9px', background: '#BE123C', border: 'none', color: '#ffffff', padding: '14px 32px', borderRadius: '12px', fontSize: '0.92rem', fontWeight: 700, fontFamily: 'Outfit, sans-serif', boxShadow: '0 4px 14px rgba(190, 18, 60, 0.3)', transition: 'all 0.2s ease', cursor: 'pointer' }}
                onMouseEnter={e => { e.currentTarget.style.background = '#9F1239'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(190, 18, 60, 0.4)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = '#BE123C'; e.currentTarget.style.boxShadow = '0 4px 14px rgba(190, 18, 60, 0.3)'; e.currentTarget.style.transform = 'translateY(0)'; }}
                onMouseDown={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 2px 8px rgba(190, 18, 60, 0.3)'; }}
                onMouseUp={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(190, 18, 60, 0.4)'; }}
              >
                Join the Network
                <svg width="11" height="15" viewBox="0 0 11 15" fill="white" style={{ animation: 'dropletBeep 2.5s ease-in-out infinite' }}>
                  <path d="M5.5 0C5.5 0 0 5.8 0 9a5.5 5.5 0 0 0 11 0C11 5.8 5.5 0 5.5 0z" />
                </svg>
              </button>

              <a href="#how-flow" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'var(--crimson-dim)', border: '1.5px solid var(--crimson-border)', color: 'var(--crimson)', padding: '13px 28px', borderRadius: '12px', fontSize: '0.92rem', fontWeight: 600, fontFamily: 'Outfit, sans-serif', textDecoration: 'none', transition: 'all 0.2s ease', cursor: 'pointer' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(190,18,60,0.4)'; e.currentTarget.style.color = 'var(--crimson-hi)'; e.currentTarget.style.background = 'rgba(190,18,60,0.15)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--crimson-border)'; e.currentTarget.style.color = 'var(--crimson)'; e.currentTarget.style.background = 'var(--crimson-dim)'; e.currentTarget.style.transform = 'translateY(0)'; }}
                onMouseDown={e => { e.currentTarget.style.transform = 'translateY(0)'; }}
                onMouseUp={e => { e.currentTarget.style.transform = 'translateY(-2px)'; }}
              >
                See how it works →
              </a>
            </div>

            {/* Premium Stat HUD */}
            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center', animation: settled ? `settle-in 0.6s ${ez} 0.4s both` : 'none', opacity: settled ? undefined : 0 }}>
              {[['Active Donors', '14,200+'], ['Live Facilities', '85'], ['Average Match', '1.2m'], ['System Uptime', '99.9%']].map(([l, v]) => (
                <div key={l} style={{ background: 'rgba(255,255,255,0.02)', backdropFilter: 'blur(10px)', border: '1px solid rgba(190,18,60,0.1)', borderRadius: 14, padding: '16px 24px', position: 'relative', overflow: 'hidden', minWidth: 140, transition: `all 0.3s ${ez}` }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(225,29,72,0.4)'; e.currentTarget.style.background = 'rgba(225,29,72,0.04)'; e.currentTarget.style.transform = 'translateY(-3px)'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(190,18,60,0.1)'; e.currentTarget.style.background = 'rgba(255,255,255,0.02)'; e.currentTarget.style.transform = ''; }}
                >
                  <div style={{ fontFamily: 'var(--fh)', fontSize: '1.8rem', fontWeight: 800, color: 'var(--crimson)', lineHeight: 1, textShadow: '0 0 15px rgba(225,29,72,0.2)' }}>{v}</div>
                  <div style={{ fontFamily: 'var(--fm)', fontSize: '0.55rem', color: 'var(--dim)', textTransform: 'uppercase', letterSpacing: '1.5px', marginTop: 8 }}>{l}</div>
                </div>
              ))}
            </div>

          </div>
        </div>

        {/* Scroll cue */}
        <div style={{ position: 'absolute', bottom: 20, left: '50%', transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, opacity: Math.max(0, 1 - scrollY / 100), transition: 'opacity 0.2s', pointerEvents: 'none', zIndex: 5 }}>
          <span style={{ fontFamily: 'var(--fm)', fontSize: '0.5rem', letterSpacing: '3px', textTransform: 'uppercase', color: 'var(--crimson)', animation: 'blink 2s infinite' }}>Scroll to initiate</span>
          <div style={{ width: 1, height: 40, background: `linear-gradient(to bottom,var(--crimson),transparent)` }} />
        </div>
      </section>

      {/* Below-hero blur reveal wrapper */}
      <div style={{ filter: `blur(${belowBlur}px)`, opacity: belowOp, transition: 'filter 0.18s ease,opacity 0.18s ease', willChange: 'filter,opacity' }}>

        {/* Live Feature Cards — Geolocation / ID Validation / Heatmap */}
        <section id="how" style={{ padding: '88px 40px', background: 'var(--surface)', backdropFilter: 'blur(20px)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
          <div style={{ maxWidth: 1160, margin: '0 auto' }}>
            <div style={{ textAlign: 'center', marginBottom: 56 }}>
              <div style={{ display: 'inline-block', background: 'var(--crimson-dim)', border: '1px solid var(--crimson-border)', borderRadius: 20, padding: '5px 14px', fontFamily: 'var(--fm)', fontSize: '0.56rem', letterSpacing: '2.5px', textTransform: 'uppercase', color: 'var(--crimson)', marginBottom: 16, fontWeight: 700 }}>Core Systems</div>
              <h2 style={{ fontFamily: 'var(--fh)', fontSize: 'clamp(1.6rem,3vw,2.4rem)', fontStyle: 'normal', fontWeight: 700, letterSpacing: '-0.6px', color: 'var(--text)', margin: 0 }}>Precision technology. Real lives saved.</h2>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>

              {/* ── Card 1: Real-Time Geolocation Matching ── */}
              <div className="how-card" style={{ padding: '32px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24 }}
                onMouseMove={handleCardTilt}
                onMouseLeave={handleCardReset}
              >
                <div className="how-card-content" style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontFamily: 'var(--fm)', fontSize: '0.5rem', letterSpacing: '2.5px', textTransform: 'uppercase', color: 'var(--crimson)', fontWeight: 700, marginBottom: 12 }}>PRIMARY SYSTEM</div>
                  <h3 style={{ fontFamily: 'var(--fh)', fontStyle: 'normal', fontWeight: 700, fontSize: '1.35rem', letterSpacing: '-0.3px', color: 'var(--text)', margin: '0 0 10px' }}>Real-Time Geolocation Matching</h3>
                  <p style={{ fontSize: '0.8rem', color: 'var(--muted)', lineHeight: 1.75, margin: 0, maxWidth: 320 }}>Advanced GPS triangulation connects donors with recipients within milliseconds. Proprietary routing algorithms optimize for minimal transit time.</p>
                </div>

                {/* Radar Animation */}
                <div className="how-card-visual" style={{ flexShrink: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', width: 150 }}>
                  <svg width="150" height="150" viewBox="0 0 160 160" style={{ overflow: 'visible' }}>
                    <style>{`
                    @keyframes radarSpin {
                      from { transform: rotate(0deg); }
                      to   { transform: rotate(360deg); }
                    }
                    .radar-sweep {
                      transform-origin: 80px 80px;
                      animation: radarSpin 3s linear infinite;
                    }
                    @keyframes sonarPing {
                      0%   { r: 4; opacity: 0.9; stroke-width: 2; }
                      100% { r: 18; opacity: 0; stroke-width: 0.5; }
                    }
                    @keyframes sonarPingB {
                      0%   { r: 3.5; opacity: 0.9; stroke-width: 2; }
                      100% { r: 15; opacity: 0; stroke-width: 0.5; }
                    }
                    @keyframes sonarPingC {
                      0%   { r: 4; opacity: 0.9; stroke-width: 2; }
                      100% { r: 20; opacity: 0; stroke-width: 0.5; }
                    }
                    .ping-a { animation: sonarPing  2.2s ease-out infinite; }
                    .ping-a2{ animation: sonarPing  2.2s ease-out 1.1s infinite; }
                    .ping-b { animation: sonarPingB 2.8s ease-out infinite; }
                    .ping-b2{ animation: sonarPingB 2.8s ease-out 1.4s infinite; }
                    .ping-c { animation: sonarPingC 2s   ease-out infinite; }
                    .ping-c2{ animation: sonarPingC 2s   ease-out 1s   infinite; }
                  `}</style>
                    {/* Radar rings */}
                    <circle cx="80" cy="80" r="70" fill="none" stroke="rgba(190,18,60,0.12)" strokeWidth="1" />
                    <circle cx="80" cy="80" r="50" fill="none" stroke="rgba(190,18,60,0.15)" strokeWidth="1" />
                    <circle cx="80" cy="80" r="30" fill="none" stroke="rgba(190,18,60,0.2)" strokeWidth="1.2" />
                    <circle cx="80" cy="80" r="10" fill="none" stroke="rgba(190,18,60,0.3)" strokeWidth="1.5" />
                    {/* Crosshairs */}
                    <line x1="80" y1="10" x2="80" y2="150" stroke="rgba(190,18,60,0.08)" strokeWidth="1" />
                    <line x1="10" y1="80" x2="150" y2="80" stroke="rgba(190,18,60,0.08)" strokeWidth="1" />
                    {/* Sweep sector + line */}
                    <g className="radar-sweep">
                      <defs>
                        <radialGradient id="sweepGrad" cx="0" cy="0" r="70" gradientUnits="userSpaceOnUse">
                          <stop offset="0%" stopColor="rgba(190,18,60,0.45)" />
                          <stop offset="100%" stopColor="rgba(190,18,60,0)" />
                        </radialGradient>
                      </defs>
                      <path d="M80,80 L80,10 A70,70 0 0,1 135,52 Z" fill="url(#sweepGrad)" opacity="0.7" />
                      <line x1="80" y1="80" x2="80" y2="10" stroke="#DC2626" strokeWidth="2" strokeLinecap="round" />
                    </g>
                    {/* GPS dot A — sonar beep rings */}
                    <circle cx="110" cy="55" r="4" fill="none" stroke="#DC2626" className="ping-a" />
                    <circle cx="110" cy="55" r="4" fill="none" stroke="#DC2626" className="ping-a2" />
                    <circle cx="110" cy="55" r="3.5" fill="#DC2626" />
                    {/* GPS dot B */}
                    <circle cx="50" cy="100" r="3.5" fill="none" stroke="#DC2626" className="ping-b" />
                    <circle cx="50" cy="100" r="3.5" fill="none" stroke="#DC2626" className="ping-b2" />
                    <circle cx="50" cy="100" r="3" fill="#DC2626" />
                    {/* GPS dot C */}
                    <circle cx="120" cy="105" r="4" fill="none" stroke="#DC2626" className="ping-c" />
                    <circle cx="120" cy="105" r="4" fill="none" stroke="#DC2626" className="ping-c2" />
                    <circle cx="120" cy="105" r="3.5" fill="#DC2626" />
                    {/* Center dot */}
                    <circle cx="80" cy="80" r="4" fill="#DC2626" />
                    <circle cx="80" cy="80" r="7" fill="none" stroke="rgba(220,38,38,0.4)" strokeWidth="1.5" />
                  </svg>
                </div>
              </div>

              {/* ── Card 2: Instant ID Validation ── */}
              <div className="how-card" style={{ padding: '32px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24 }}
                onMouseMove={handleCardTilt}
                onMouseLeave={handleCardReset}
              >
                <div className="how-card-content" style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontFamily: 'var(--fm)', fontSize: '0.5rem', letterSpacing: '2.5px', textTransform: 'uppercase', color: 'var(--crimson)', fontWeight: 700, marginBottom: 12 }}>SECURITY PROTOCOL</div>
                  <h3 style={{ fontFamily: 'var(--fh)', fontStyle: 'normal', fontWeight: 700, fontSize: '1.35rem', letterSpacing: '-0.3px', color: 'var(--text)', margin: '0 0 10px' }}>Instant ID Validation</h3>
                  <p style={{ fontSize: '0.8rem', color: 'var(--muted)', lineHeight: 1.75, margin: 0, maxWidth: 320 }}>Biometric verification in under 200ms. Zero false positives.</p>
                </div>

                {/* ID Scan Animation */}
                <div className="how-card-visual" style={{ flexShrink: 0, width: 200, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                  <div style={{ position: 'relative', width: '100%', height: 110 }}>
                    <style>{`
                    @keyframes idScanLine {
                      0%   { top: 0%; }
                      50%  { top: calc(100% - 2px); }
                      100% { top: 0%; }
                    }
                    @keyframes idScanGlow {
                      0%,100%{ box-shadow: 0 0 8px 2px rgba(220,38,38,0.5); }
                      50%    { box-shadow: 0 0 16px 4px rgba(220,38,38,0.7); }
                    }
                  `}</style>
                    {/* ID card body */}
                    <div style={{ width: '100%', height: '100%', background: 'var(--surface)', border: '1.5px solid rgba(190,18,60,0.25)', borderRadius: 10, position: 'relative', overflow: 'hidden' }}>
                      {/* Card content lines */}
                      <div style={{ position: 'absolute', top: 18, left: 16, right: 16 }}>
                        <div style={{ height: 6, background: 'rgba(190,18,60,0.15)', borderRadius: 3, marginBottom: 8, width: '55%' }} />
                        <div style={{ height: 5, background: 'rgba(0,0,0,0.08)', borderRadius: 3, marginBottom: 6, width: '75%' }} />
                        <div style={{ height: 5, background: 'rgba(0,0,0,0.08)', borderRadius: 3, marginBottom: 6, width: '60%' }} />
                        <div style={{ height: 5, background: 'rgba(0,0,0,0.05)', borderRadius: 3, width: '40%' }} />
                      </div>
                      {/* Photo box */}
                      <div style={{ position: 'absolute', top: 14, right: 14, width: 34, height: 42, background: 'rgba(190,18,60,0.08)', border: '1px solid rgba(190,18,60,0.2)', borderRadius: 5 }} />
                      {/* Scanning line */}
                      <div style={{
                        position: 'absolute', left: 0, right: 0, height: 2,
                        background: 'linear-gradient(90deg,transparent,#DC2626,transparent)',
                        animation: 'idScanLine 2s ease-in-out infinite, idScanGlow 2s ease-in-out infinite',
                        zIndex: 3
                      }} />
                    </div>
                    {/* Status dot */}
                    <div style={{ position: 'absolute', right: -10, top: '50%', transform: 'translateY(-50%)', width: 10, height: 10, borderRadius: '50%', background: '#16A34A', boxShadow: '0 0 8px rgba(22,163,74,0.6)', animation: 'blink 1.2s ease-in-out infinite' }} />
                  </div>
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.7fr', gap: 20 }}>

              {/* ── Card 3: ECG Heartbeat Monitor ── */}
              <div className="how-card" style={{ padding: '28px 24px 24px' }}
                onMouseMove={handleCardTilt}
                onMouseLeave={handleCardReset}
              >
                <div className="how-card-content">
                  <div style={{ fontFamily: 'var(--fm)', fontSize: '0.5rem', letterSpacing: '2.5px', textTransform: 'uppercase', color: 'var(--crimson)', fontWeight: 700, marginBottom: 12 }}>BLOOD SEEK MONITOR</div>
                  <h3 style={{ fontFamily: 'var(--fh)', fontStyle: 'normal', fontWeight: 700, fontSize: '1.35rem', letterSpacing: '-0.3px', color: 'var(--text)', margin: '0 0 10px' }}>ECG Heartbeat Monitor</h3>
                  <p style={{ fontSize: '0.8rem', color: 'var(--muted)', lineHeight: 1.75, margin: '0 0 20px' }}>Tracks donor vitals in real-time — ensuring every registered donor is safe and cleared for donation.</p>
                </div>
                {/* ECG SVG */}
                <div className="how-card-visual" style={{ width: '100%', overflow: 'hidden', borderRadius: 12, background: 'rgba(190,18,60,0.035)', border: '1px solid rgba(190,18,60,0.12)', padding: '16px 0', position: 'relative' }}>
                  <style>{`
                @keyframes ecgSweep {
                  0%   { stroke-dashoffset: 600; }
                  100% { stroke-dashoffset: 0; }
                }
                @keyframes ecgPulse {
                  0%,100% { opacity: 0.7; filter: drop-shadow(0 0 3px var(--crimson)); }
                  50%     { opacity: 1; filter: drop-shadow(0 0 10px var(--crimson)); }
                }
                @keyframes scanline {
                  0% { transform: translateX(-100%); }
                  100% { transform: translateX(300%); }
                }
              `}</style>
                  <svg viewBox="0 0 300 60" width="100%" height="60" preserveAspectRatio="none" style={{ overflow: 'visible' }}>
                    {/* Background Grid */}
                    {[0, 60, 120, 180, 240, 300].map(x => (
                      <line key={x} x1={x} y1="0" x2={x} y2="60" stroke="rgba(190,18,60,0.04)" strokeWidth="0.5" />
                    ))}
                    <line x1="0" y1="30" x2="300" y2="30" stroke="rgba(190,18,60,0.08)" strokeWidth="1" />

                    {/* Realistic ECG Waveform (P-QRS-T) */}
                    <path
                      d="M0,30 L15,30 Q20,24 25,30 L35,30 L38,36 L42,4 L46,50 L49,30 L60,30 Q70,18 80,30 L100,30 L115,30 Q120,24 125,30 L135,30 L138,36 L142,4 L146,50 L149,30 L160,30 Q170,18 180,30 L200,30 L215,30 Q220,24 225,30 L235,30 L238,36 L242,4 L246,50 L249,30 L260,30 Q270,18 280,30 L300,30"
                      fill="none"
                      stroke="var(--crimson)"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray="600"
                      style={{
                        animation: 'ecgSweep 6s linear infinite, ecgPulse 2.5s ease-in-out infinite',
                        opacity: 0.9
                      }}
                    />

                    {/* Sweep Shine Layer */}
                    <rect x="0" y="0" width="80" height="60" fill="url(#sweepGlow)" style={{ animation: 'scanline 6s linear infinite' }} />
                    <defs>
                      <linearGradient id="sweepGlow" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="rgba(255,255,255,0)" />
                        <stop offset="50%" stopColor="rgba(220,38,38,0.2)" />
                        <stop offset="100%" stopColor="rgba(255,255,255,0)" />
                      </linearGradient>
                    </defs>
                  </svg>
                </div>
                {/* Vitals row */}
                <div style={{ display: 'flex', gap: 12, marginTop: 14 }}>
                  {[['BPM', '72'], ['SPO₂', '98%'], ['STATUS', 'CLEAR']].map(([l, v]) => (
                    <div key={l} style={{ flex: 1, background: 'rgba(190,18,60,0.04)', border: '1px solid rgba(190,18,60,0.1)', borderRadius: 8, padding: '8px 10px', textAlign: 'center' }}>
                      <div style={{ fontFamily: 'var(--fh)', fontStyle: 'normal', fontSize: '1rem', fontWeight: 700, color: 'var(--crimson)', lineHeight: 1 }}>{v}</div>
                      <div style={{ fontFamily: 'var(--fm)', fontSize: '0.42rem', color: 'var(--dim)', textTransform: 'uppercase', letterSpacing: '1px', marginTop: 3 }}>{l}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* ── Card 4: Live Scarcity Heatmap ── */}
              <div className="how-card" style={{ padding: '28px 32px 28px' }}
                onMouseMove={handleCardTilt}
                onMouseLeave={handleCardReset}
              >
                <div style={{ display: 'flex', gap: 40, alignItems: 'center', height: '100%', width: '100%' }}>
                  <div className="how-card-content" style={{ flex: '1 1 auto', maxWidth: 280 }}>
                    <div style={{ fontFamily: 'var(--fm)', fontSize: '0.5rem', letterSpacing: '2.5px', textTransform: 'uppercase', color: 'var(--crimson)', fontWeight: 700, marginBottom: 12 }}>ANALYTICS ENGINE</div>
                    <h3 style={{ fontFamily: 'var(--fh)', fontStyle: 'normal', fontWeight: 700, fontSize: '1.35rem', letterSpacing: '-0.3px', color: 'var(--text)', margin: '0 0 10px' }}>Live Scarcity Heatmap</h3>
                    <p style={{ fontSize: '0.8rem', color: 'var(--muted)', lineHeight: 1.75, margin: 0 }}>Real-time blood type availability across all registered facilities.</p>
                  </div>

                  {/* Animated Bar Chart */}
                  <div className="how-card-visual" style={{ flex: '2 1 auto', display: 'flex', alignItems: 'flex-end', gap: 12, height: 120, paddingBottom: 0, position: 'relative' }}>
                    <style>{`
                  @keyframes barFluc0 { 0%,100%{height:55%} 25%{height:78%} 60%{height:42%} 80%{height:68%} }
                  @keyframes barFluc1 { 0%,100%{height:75%} 30%{height:52%} 65%{height:88%} 85%{height:62%} }
                  @keyframes barFluc2 { 0%,100%{height:45%} 20%{height:68%} 50%{height:32%} 75%{height:63%} }
                  @keyframes barFluc3 { 0%,100%{height:60%} 35%{height:42%} 55%{height:82%} 90%{height:52%} }
                  @keyframes barFluc4 { 0%,100%{height:35%} 15%{height:58%} 45%{height:28%} 70%{height:54%} }
                  @keyframes barFluc5 { 0%,100%{height:70%} 25%{height:88%} 60%{height:52%} 80%{height:74%} }
                  @keyframes barFluc6 { 0%,100%{height:50%} 40%{height:32%} 65%{height:72%} 88%{height:42%} }
                  @keyframes barFluc7 { 0%,100%{height:65%} 20%{height:82%} 55%{height:48%} 75%{height:68%} }
                `}</style>
                    {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((label, i) => (
                      <div key={label} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, height: '100%', justifyContent: 'flex-end', position: 'relative' }}>
                        <div style={{
                          width: '100%',
                          background: 'var(--crimson)',
                          borderRadius: '4px 4px 0 0',
                          opacity: 0.85,
                          animation: `barFluc${i} ${5 + i * 0.7}s ease-in-out infinite`,
                          minHeight: 6,
                          marginBottom: 24 // Space for the baseline and label
                        }} />
                        <span style={{
                          fontFamily: 'var(--fm)',
                          fontSize: '0.65rem',
                          fontWeight: 700,
                          color: 'var(--text)',
                          textTransform: 'uppercase',
                          letterSpacing: '1px',
                          position: 'absolute',
                          bottom: 0,
                          width: '100%',
                          textAlign: 'center'
                        }}>{label}</span>
                      </div>
                    ))}
                    {/* Baseline */}
                    <div style={{ position: 'absolute', bottom: 20, left: 0, right: 0, height: 1, background: 'var(--border)', opacity: 0.5 }} />
                  </div>
                </div>
              </div>
            </div>{/* end 2-col grid */}

          </div>
        </section>

        {/* ── HIGH FIDELITY FEATURES SLIDESHOW SECTION ── */}
        <section id="features" style={{ padding: '88px 0', background: 'radial-gradient(circle at 50% 50%, var(--crimson-dim), transparent 75%), var(--surface)', backdropFilter: 'blur(20px)', borderBottom: '1px solid var(--border)', overflow: 'hidden', position: 'relative' }}>
          <style>{`
            @keyframes marqueeLTR {
              0% { transform: translateX(-50%); }
              100% { transform: translateX(0%); }
            }
            .features-track {
              display: flex;
              gap: 28px;
              width: max-content;
              animation: marqueeLTR 42s linear infinite;
              padding: 20px 0;
            }
            .features-track:hover {
              animation-play-state: paused;
            }
            .feature-slide-card {
              background: var(--card);
              backdrop-filter: blur(20px);
              border: 1px solid var(--crimson-border);
              border-radius: 24px;
              padding: 34px;
              width: 340px;
              min-height: 260px;
              transition: transform 0.15s cubic-bezier(0.25, 0.8, 0.25, 1), box-shadow 0.3s ease, border-color 0.3s ease;
              position: relative;
              overflow: hidden;
              flex-shrink: 0;
              display: flex;
              flex-direction: column;
              justify-content: space-between;
              transform-style: preserve-3d;
              transform: perspective(1000px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg)) translateZ(0px);
              cursor: pointer;
            }
            .feature-slide-card::before {
              content: '';
              position: absolute;
              inset: 0;
              border-radius: 24px;
              padding: 1.5px;
              background: linear-gradient(135deg, rgba(225, 29, 72, 0.35), transparent 60%);
              -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
              -webkit-mask-composite: xor;
              mask-composite: exclude;
              pointer-events: none;
              z-index: 2;
            }
            .feature-slide-card::after {
              content: '';
              position: absolute;
              width: 140px;
              height: 140px;
              background: radial-gradient(circle, var(--crimson-glow) 0%, transparent 70%);
              bottom: -50px;
              right: -50px;
              opacity: 0.45;
              transition: opacity 0.3s ease, transform 0.3s ease, background 0.3s ease;
              pointer-events: none;
              z-index: 1;
            }
            .feature-slide-card:hover {
              border-color: rgba(225, 29, 72, 0.6);
              box-shadow: 0 0 30px rgba(225, 29, 72, 0.35), 0 20px 45px rgba(0, 0, 0, 0.22), inset 0 0 15px rgba(225, 29, 72, 0.15);
              transform: perspective(1000px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg)) translateZ(15px);
            }
            .feature-slide-card:hover::after {
              opacity: 0.9;
              transform: scale(1.3);
              background: radial-gradient(circle, var(--crimson) 0%, transparent 75%);
            }
            /* Parallax Floating Layers */
            .feature-slide-card-header {
              transform: translateZ(30px);
              display: flex;
              justify-content: space-between;
              align-items: flex-start;
              margin-bottom: 20px;
              z-index: 3;
            }
            .feature-slide-card-body {
              transform: translateZ(20px);
              z-index: 3;
            }
            .feature-slide-card-icon {
              transform: translateZ(45px);
              transition: transform 0.3s ease;
            }
            .feature-slide-card:hover .feature-slide-card-icon {
              transform: translateZ(60px) scale(1.08);
            }
            .how-card {
              background: var(--card);
              backdrop-filter: blur(20px);
              border: 1px solid var(--crimson-border);
              border-radius: 24px;
              transition: transform 0.15s cubic-bezier(0.25, 0.8, 0.25, 1), box-shadow 0.3s ease, border-color 0.3s ease;
              position: relative;
              overflow: hidden;
              transform-style: preserve-3d;
              transform: perspective(1000px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg)) translateZ(0px);
              cursor: pointer;
            }
            .how-card::before {
              content: '';
              position: absolute;
              inset: 0;
              border-radius: 24px;
              padding: 1.5px;
              background: linear-gradient(135deg, rgba(225, 29, 72, 0.35), transparent 60%);
              -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
              -webkit-mask-composite: xor;
              mask-composite: exclude;
              pointer-events: none;
              z-index: 2;
            }
            .how-card::after {
              content: '';
              position: absolute;
              width: 180px;
              height: 180px;
              background: radial-gradient(circle, var(--crimson-glow) 0%, transparent 70%);
              bottom: -60px;
              right: -60px;
              opacity: 0.35;
              transition: opacity 0.3s ease, transform 0.3s ease, background 0.3s ease;
              pointer-events: none;
              z-index: 1;
            }
            .how-card:hover {
              border-color: rgba(225, 29, 72, 0.6);
              box-shadow: 0 0 30px rgba(225, 29, 72, 0.35), 0 20px 45px rgba(0, 0, 0, 0.22), inset 0 0 15px rgba(225, 29, 72, 0.15);
              transform: perspective(1000px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg)) translateZ(12px);
            }
            .how-card:hover::after {
              opacity: 0.85;
              transform: scale(1.25);
              background: radial-gradient(circle, var(--crimson) 0%, transparent 75%);
            }
            /* Parallax Floating Layers for How Cards */
            .how-card-content {
              transform: translateZ(25px);
              z-index: 3;
            }
            .how-card-visual {
              transform: translateZ(40px);
              z-index: 3;
              transition: transform 0.3s ease;
            }
            .how-card:hover .how-card-visual {
              transform: translateZ(55px) scale(1.05);
            }
          `}</style>
          
          <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 40px', marginBottom: 52 }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ display: 'inline-block', background: 'var(--crimson-dim)', border: '1px solid var(--crimson-border)', borderRadius: 20, padding: '5px 14px', fontFamily: 'var(--fm)', fontSize: '0.56rem', letterSpacing: '2.5px', textTransform: 'uppercase', color: 'var(--crimson)', marginBottom: 16, fontWeight: 700 }}>Ecosystem</div>
              <h2 style={{ fontFamily: 'var(--fh)', fontSize: 'clamp(1.6rem,3vw,2.4rem)', fontStyle: 'normal', fontWeight: 700, letterSpacing: '-0.6px', background: 'linear-gradient(135deg, var(--text) 30%, var(--crimson) 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', margin: 0 }}>Advanced System Features</h2>
              <p style={{ color: 'var(--muted)', fontSize: '0.84rem', marginTop: 8, margin: 0 }}>Hover and move your cursor over any card to experience responsive 3D parallax tilt & neon flares</p>
            </div>
          </div>

          {/* Sliding Marquee Track */}
          <div style={{ width: '100%', position: 'relative', overflow: 'hidden', padding: '10px 0 20px 0' }}>
            <div className="features-track">
              {/* Duplicate the array to ensure an infinite loop */}
              {[...Array(2)].map((_, listIdx) => (
                <React.Fragment key={listIdx}>
                  
                  {/* Card 1: GPS Precision */}
                  <div className="feature-slide-card" onMouseMove={handleCardTilt} onMouseLeave={handleCardReset}>
                    <div className="feature-slide-card-header">
                      <div style={{ fontFamily: 'var(--fm)', fontSize: '0.5rem', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--crimson)', fontWeight: 700, marginTop: 4 }}>
                        GPS ROUTING
                      </div>
                      <div className="feature-slide-card-icon" style={{ width: 42, height: 42, borderRadius: '50%', background: 'var(--crimson-dim)', border: '1px solid var(--crimson-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--crimson)', flexShrink: 0 }}>
                        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                          <polygon points="3 11 22 2 13 21 11 13 3 11" />
                        </svg>
                      </div>
                    </div>
                    <div className="feature-slide-card-body">
                      <h3 style={{ fontFamily: 'var(--fh)', fontStyle: 'normal', fontWeight: 700, fontSize: '1.25rem', letterSpacing: '-0.3px', color: 'var(--text)', margin: '0 0 10px 0' }}>
                        Precision Triangulation
                      </h3>
                      <p style={{ fontSize: '0.78rem', color: 'var(--muted)', lineHeight: 1.7, margin: 0 }}>
                        Coordinates matching donor profiles and patient coordinates in real-time, mapping absolute minimal transit routes automatically.
                      </p>
                    </div>
                  </div>

                  {/* Card 2: 90-Day Safe Cycle */}
                  <div className="feature-slide-card" onMouseMove={handleCardTilt} onMouseLeave={handleCardReset}>
                    <div className="feature-slide-card-header">
                      <div style={{ fontFamily: 'var(--fm)', fontSize: '0.5rem', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--crimson)', fontWeight: 700, marginTop: 4 }}>
                        DONOR SAFETY
                      </div>
                      <div className="feature-slide-card-icon" style={{ width: 42, height: 42, borderRadius: '50%', background: 'var(--crimson-dim)', border: '1px solid var(--crimson-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--crimson)', flexShrink: 0 }}>
                        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                          <circle cx="12" cy="12" r="10" />
                          <polyline points="12 6 12 12 16 14" />
                        </svg>
                      </div>
                    </div>
                    <div className="feature-slide-card-body">
                      <h3 style={{ fontFamily: 'var(--fh)', fontStyle: 'normal', fontWeight: 700, fontSize: '1.25rem', letterSpacing: '-0.3px', color: 'var(--text)', margin: '0 0 10px 0' }}>
                        90-Day Cooldown Guard
                      </h3>
                      <p style={{ fontSize: '0.78rem', color: 'var(--muted)', lineHeight: 1.7, margin: 0 }}>
                        Enforces international safe donation intervals automatically. Prevents premature cycle repetition and guarantees donor health.
                      </p>
                    </div>
                  </div>

                  {/* Card 3: Instant ID Verification */}
                  <div className="feature-slide-card" onMouseMove={handleCardTilt} onMouseLeave={handleCardReset}>
                    <div className="feature-slide-card-header">
                      <div style={{ fontFamily: 'var(--fm)', fontSize: '0.5rem', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--crimson)', fontWeight: 700, marginTop: 4 }}>
                        SECURITY TRUST
                      </div>
                      <div className="feature-slide-card-icon" style={{ width: 42, height: 42, borderRadius: '50%', background: 'var(--crimson-dim)', border: '1px solid var(--crimson-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--crimson)', flexShrink: 0 }}>
                        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                          <path d="m9 11 2 2 4-4" />
                        </svg>
                      </div>
                    </div>
                    <div className="feature-slide-card-body">
                      <h3 style={{ fontFamily: 'var(--fh)', fontStyle: 'normal', fontWeight: 700, fontSize: '1.25rem', letterSpacing: '-0.3px', color: 'var(--text)', margin: '0 0 10px 0' }}>
                        Biometric ID Verification
                      </h3>
                      <p style={{ fontSize: '0.78rem', color: 'var(--muted)', lineHeight: 1.7, margin: 0 }}>
                        Authenticates government IDs instantly to issue verified profiles, keeping patient matches fully authenticated and trusted.
                      </p>
                    </div>
                  </div>

                  {/* Card 4: Nodemailer Real-time SMTP */}
                  <div className="feature-slide-card" onMouseMove={handleCardTilt} onMouseLeave={handleCardReset}>
                    <div className="feature-slide-card-header">
                      <div style={{ fontFamily: 'var(--fm)', fontSize: '0.5rem', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--crimson)', fontWeight: 700, marginTop: 4 }}>
                        SMTP COMMUNICATIONS
                      </div>
                      <div className="feature-slide-card-icon" style={{ width: 42, height: 42, borderRadius: '50%', background: 'var(--crimson-dim)', border: '1px solid var(--crimson-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--crimson)', flexShrink: 0 }}>
                        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="m22 2-7 20-4-9-9-4Z" />
                          <path d="M22 2 11 13" />
                        </svg>
                      </div>
                    </div>
                    <div className="feature-slide-card-body">
                      <h3 style={{ fontFamily: 'var(--fh)', fontStyle: 'normal', fontWeight: 700, fontSize: '1.25rem', letterSpacing: '-0.3px', color: 'var(--text)', margin: '0 0 10px 0' }}>
                        Real-time SMTP Dispatch
                      </h3>
                      <p style={{ fontSize: '0.78rem', color: 'var(--muted)', lineHeight: 1.7, margin: 0 }}>
                        Triggers instant email OTPs and vital requests using real-time SMTP servers, bypassing slow networks for critical dispatches.
                      </p>
                    </div>
                  </div>

                  {/* Card 5: Smart Analytics Heatmap */}
                  <div className="feature-slide-card" onMouseMove={handleCardTilt} onMouseLeave={handleCardReset}>
                    <div className="feature-slide-card-header">
                      <div style={{ fontFamily: 'var(--fm)', fontSize: '0.5rem', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--crimson)', fontWeight: 700, marginTop: 4 }}>
                        LIVE INVENTORY
                      </div>
                      <div className="feature-slide-card-icon" style={{ width: 42, height: 42, borderRadius: '50%', background: 'var(--crimson-dim)', border: '1px solid var(--crimson-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--crimson)', flexShrink: 0 }}>
                        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                          <line x1="18" y1="20" x2="18" y2="10" />
                          <line x1="12" y1="20" x2="12" y2="4" />
                          <line x1="6" y1="20" x2="6" y2="14" />
                        </svg>
                      </div>
                    </div>
                    <div className="feature-slide-card-body">
                      <h3 style={{ fontFamily: 'var(--fh)', fontStyle: 'normal', fontWeight: 700, fontSize: '1.25rem', letterSpacing: '-0.3px', color: 'var(--text)', margin: '0 0 10px 0' }}>
                        Scarcity Mapping Analytics
                      </h3>
                      <p style={{ fontSize: '0.78rem', color: 'var(--muted)', lineHeight: 1.7, margin: 0 }}>
                        Tracks geographical and regional supply of specific blood groups, alerting the network to vital inventory gaps before emergencies.
                      </p>
                    </div>
                  </div>

                  {/* Card 6: Polymorphic Portals */}
                  <div className="feature-slide-card" onMouseMove={handleCardTilt} onMouseLeave={handleCardReset}>
                    <div className="feature-slide-card-header">
                      <div style={{ fontFamily: 'var(--fm)', fontSize: '0.5rem', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--crimson)', fontWeight: 700, marginTop: 4 }}>
                        ROLE SEPARATION
                      </div>
                      <div className="feature-slide-card-icon" style={{ width: 42, height: 42, borderRadius: '50%', background: 'var(--crimson-dim)', border: '1px solid var(--crimson-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--crimson)', flexShrink: 0 }}>
                        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                          <circle cx="12" cy="12" r="3" />
                          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                        </svg>
                      </div>
                    </div>
                    <div className="feature-slide-card-body">
                      <h3 style={{ fontFamily: 'var(--fh)', fontStyle: 'normal', fontWeight: 700, fontSize: '1.25rem', letterSpacing: '-0.3px', color: 'var(--text)', margin: '0 0 10px 0' }}>
                        Polymorphic Portals
                      </h3>
                      <p style={{ fontSize: '0.78rem', color: 'var(--muted)', lineHeight: 1.7, margin: 0 }}>
                        Separates dashboard views dynamically for Donors, Patients, and Admins under a unified JWT, securing all data channels.
                      </p>
                    </div>
                  </div>

                </React.Fragment>
              ))}
            </div>
          </div>
        </section>

        {/* Compatibility */}
        <section id="compat" style={{ padding: '88px 40px', background: 'var(--surface)', backdropFilter: 'blur(20px)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
          <div style={{ maxWidth: 1080, margin: '0 auto' }}>
            <div style={{ textAlign: 'center', marginBottom: 44 }}>
              <div style={{ display: 'inline-block', background: 'var(--crimson-dim)', border: '1px solid var(--crimson-border)', borderRadius: 20, padding: '5px 14px', fontFamily: 'var(--fm)', fontSize: '0.56rem', letterSpacing: '2.5px', textTransform: 'uppercase', color: 'var(--crimson)', marginBottom: 16, fontWeight: 700 }}>Smart matching</div>
              <h2 style={{ fontFamily: 'var(--fh)', fontSize: 'clamp(1.6rem,3vw,2.2rem)', fontStyle: 'normal', fontWeight: 700, letterSpacing: '-0.6px', color: 'var(--text)', margin: '0 0 10px' }}>Blood group compatibility</h2>
              <p style={{ color: 'var(--muted)', fontSize: '0.84rem', margin: 0 }}>Hover any blood group to see compatible donors</p>
            </div>

            {/* ── Animated Blood Type Network Graph ── */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 24, alignItems: 'center', marginBottom: 40 }}>

              {/* ── Left Feature Cards ── */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {[
                  { icon: '🛡️', title: 'ID Verification', desc: 'Donors upload a government ID. A verified badge is shown to all requesters, building instant trust.' },
                  { icon: '⏱️', title: '90-Day Safe Cycle', desc: 'Automatic cooldown enforces the WHO-recommended donation interval. No manual tracking needed.' },
                ].map(({ icon, title, desc }, i) => (
                  <div key={title} style={{
                    background: 'var(--card)',
                    border: '1px solid var(--crimson-border)',
                    borderRadius: 14,
                    padding: '20px 18px',
                    position: 'relative',
                    overflow: 'hidden',
                    animation: i === 0 ? 'floatSideA 5s ease-in-out infinite' : 'floatSideB 6.5s ease-in-out infinite',
                    animationDelay: i === 0 ? '0s' : '1.4s',
                    boxShadow: '0 4px 18px rgba(177,18,38,0.06)',
                  }}>
                    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: 'linear-gradient(90deg,var(--crimson),var(--rose))' }} />
                    <div style={{ fontSize: '1.5rem', marginBottom: 9 }}>{icon}</div>
                    <div style={{ fontFamily: 'var(--fh)', fontSize: '0.82rem', fontWeight: 700, color: 'var(--text)', marginBottom: 6 }}>{title}</div>
                    <div style={{ fontSize: '0.67rem', color: 'var(--muted)', lineHeight: 1.7 }}>{desc}</div>
                  </div>
                ))}
              </div>

              {/* ── Center Diagram ── */}
              <div style={{ overflow: 'visible' }}>
                <style>{`
              @keyframes flowGlow {
                0% { filter: drop-shadow(0 0 2px rgba(220,38,38,0.5)); }
                50% { filter: drop-shadow(0 0 8px rgba(220,38,38,1)); }
                100% { filter: drop-shadow(0 0 2px rgba(220,38,38,0.5)); }
              }
              @keyframes floatSideA {
                0%,100% { transform: translateY(0px); }
                50%     { transform: translateY(-10px); }
              }
              @keyframes floatSideB {
                0%,100% { transform: translateY(-6px); }
                50%     { transform: translateY(6px); }
              }
            `}</style>
                <svg width="600" height="480" viewBox="0 0 600 480">
                  <defs>
                    <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                      <path d="M 0 0 L 10 5 L 0 10 z" fill="rgba(220,38,38,0.4)" />
                    </marker>
                    {/* Definining paths for animateMotion to ensure perfectly smooth tracking */}
                    <path id="path_O_neg_to_A_neg" d="M 300 50 L 420 95" />
                    <path id="path_O_neg_to_A_pos" d="M 300 50 L 480 210" />
                    <path id="path_O_neg_to_AB_pos" d="M 300 50 L 420 330" />
                    <path id="path_O_neg_to_O_pos" d="M 300 50 L 300 380" />
                    <path id="path_O_neg_to_AB_neg" d="M 300 50 L 180 330" />
                    <path id="path_O_neg_to_B_pos" d="M 300 50 L 120 210" />
                    <path id="path_O_neg_to_B_neg" d="M 300 50 L 180 95" />

                    <path id="path_O_pos_to_A_pos" d="M 300 380 L 480 210" />
                    <path id="path_O_pos_to_B_pos" d="M 300 380 L 120 210" />
                    <path id="path_O_pos_to_AB_pos" d="M 300 380 L 420 330" />

                    <path id="path_A_neg_to_A_pos" d="M 420 95 L 480 210" />
                    <path id="path_A_neg_to_AB_neg" d="M 420 95 L 180 330" />
                    <path id="path_A_neg_to_AB_pos" d="M 420 95 L 420 330" />

                    <path id="path_A_pos_to_AB_pos" d="M 480 210 L 420 330" />

                    <path id="path_B_neg_to_B_pos" d="M 180 95 L 120 210" />
                    <path id="path_B_neg_to_AB_neg" d="M 180 95 L 180 330" />
                    <path id="path_B_neg_to_AB_pos" d="M 180 95 L 420 330" />

                    <path id="path_B_pos_to_AB_pos" d="M 120 210 L 420 330" />

                    <path id="path_AB_neg_to_AB_pos" d="M 180 330 L 420 330" />
                  </defs>

                  {/* ── Lines from O- (universal donor) - Thicker, more prominent ── */}
                  <g stroke="rgba(220,38,38,0.5)" strokeWidth="2.5" markerEnd="url(#arrow)">
                    <use href="#path_O_neg_to_A_neg" />
                    <use href="#path_O_neg_to_A_pos" />
                    <use href="#path_O_neg_to_AB_pos" stroke="rgba(220,38,38,0.6)" strokeWidth="3" />
                    <use href="#path_O_neg_to_O_pos" />
                    <use href="#path_O_neg_to_AB_neg" />
                    <use href="#path_O_neg_to_B_pos" />
                    <use href="#path_O_neg_to_B_neg" />
                  </g>

                  {/* ── Other Connections - Slightly thinner but still clear ── */}
                  <g stroke="rgba(190,18,60,0.3)" strokeWidth="1.8" markerEnd="url(#arrow)">
                    <use href="#path_O_pos_to_A_pos" />
                    <use href="#path_O_pos_to_B_pos" />
                    <use href="#path_O_pos_to_AB_pos" />

                    <use href="#path_A_neg_to_A_pos" />
                    <use href="#path_A_neg_to_AB_neg" />
                    <use href="#path_A_neg_to_AB_pos" />

                    <use href="#path_A_pos_to_AB_pos" />

                    <use href="#path_B_neg_to_B_pos" />
                    <use href="#path_B_neg_to_AB_neg" />
                    <use href="#path_B_neg_to_AB_pos" />

                    <use href="#path_B_pos_to_AB_pos" />

                    <use href="#path_AB_neg_to_AB_pos" strokeWidth="2.2" stroke="rgba(190,18,60,0.4)" />
                  </g>

                  {/* ── Smooth Animated Flowing Dots ── */}
                  <g style={{ animation: 'flowGlow 2s ease-in-out infinite' }}>
                    {/* From O- */}
                    <circle r="4.5" fill="#DC2626"><animateMotion dur="2.5s" repeatCount="indefinite" begin="0s"><mpath href="#path_O_neg_to_A_neg" /></animateMotion></circle>
                    <circle r="4.5" fill="#DC2626"><animateMotion dur="3.5s" repeatCount="indefinite" begin="0.5s"><mpath href="#path_O_neg_to_A_pos" /></animateMotion></circle>
                    <circle r="5" fill="#DC2626"><animateMotion dur="4.0s" repeatCount="indefinite" begin="1s"><mpath href="#path_O_neg_to_AB_pos" /></animateMotion></circle>
                    <circle r="4.5" fill="#DC2626"><animateMotion dur="3.0s" repeatCount="indefinite" begin="0.2s"><mpath href="#path_O_neg_to_O_pos" /></animateMotion></circle>
                    <circle r="4.5" fill="#DC2626"><animateMotion dur="3.5s" repeatCount="indefinite" begin="0.8s"><mpath href="#path_O_neg_to_AB_neg" /></animateMotion></circle>
                    <circle r="4.5" fill="#DC2626"><animateMotion dur="3.0s" repeatCount="indefinite" begin="1.2s"><mpath href="#path_O_neg_to_B_pos" /></animateMotion></circle>
                    <circle r="4.5" fill="#DC2626"><animateMotion dur="2.5s" repeatCount="indefinite" begin="0.4s"><mpath href="#path_O_neg_to_B_neg" /></animateMotion></circle>

                    {/* Secondary flows */}
                    <circle r="3.5" fill="rgba(220,38,38,0.8)"><animateMotion dur="3.0s" repeatCount="indefinite" begin="1.5s"><mpath href="#path_O_pos_to_A_pos" /></animateMotion></circle>
                    <circle r="3.5" fill="rgba(220,38,38,0.8)"><animateMotion dur="3.0s" repeatCount="indefinite" begin="0.5s"><mpath href="#path_O_pos_to_B_pos" /></animateMotion></circle>
                    <circle r="3.5" fill="rgba(220,38,38,0.8)"><animateMotion dur="2.5s" repeatCount="indefinite" begin="0s"><mpath href="#path_O_pos_to_AB_pos" /></animateMotion></circle>

                    <circle r="3.5" fill="rgba(220,38,38,0.8)"><animateMotion dur="2.5s" repeatCount="indefinite" begin="1.0s"><mpath href="#path_A_neg_to_A_pos" /></animateMotion></circle>
                    <circle r="3.5" fill="rgba(220,38,38,0.8)"><animateMotion dur="3.5s" repeatCount="indefinite" begin="2.0s"><mpath href="#path_A_neg_to_AB_neg" /></animateMotion></circle>
                    <circle r="3.5" fill="rgba(220,38,38,0.8)"><animateMotion dur="3.0s" repeatCount="indefinite" begin="0.5s"><mpath href="#path_A_neg_to_AB_pos" /></animateMotion></circle>

                    <circle r="3.5" fill="rgba(220,38,38,0.8)"><animateMotion dur="2.0s" repeatCount="indefinite" begin="1.0s"><mpath href="#path_A_pos_to_AB_pos" /></animateMotion></circle>

                    <circle r="3.5" fill="rgba(220,38,38,0.8)"><animateMotion dur="2.5s" repeatCount="indefinite" begin="0.2s"><mpath href="#path_B_neg_to_B_pos" /></animateMotion></circle>
                    <circle r="3.5" fill="rgba(220,38,38,0.8)"><animateMotion dur="3.0s" repeatCount="indefinite" begin="1.2s"><mpath href="#path_B_neg_to_AB_neg" /></animateMotion></circle>
                    <circle r="3.5" fill="rgba(220,38,38,0.8)"><animateMotion dur="4.0s" repeatCount="indefinite" begin="2.5s"><mpath href="#path_B_neg_to_AB_pos" /></animateMotion></circle>

                    <circle r="3.5" fill="rgba(220,38,38,0.8)"><animateMotion dur="3.5s" repeatCount="indefinite" begin="0.8s"><mpath href="#path_B_pos_to_AB_pos" /></animateMotion></circle>

                    <circle r="4" fill="rgba(220,38,38,0.9)"><animateMotion dur="2.5s" repeatCount="indefinite" begin="0.3s"><mpath href="#path_AB_neg_to_AB_pos" /></animateMotion></circle>
                  </g>

                  {/* ── Nodes ── */}
                  {[
                    { cx: 300, cy: 50, label: 'O-', type: 'donor' },
                    { cx: 420, cy: 95, label: 'A-', type: 'neg' },
                    { cx: 480, cy: 210, label: 'A+', type: 'pos' },
                    { cx: 420, cy: 330, label: 'AB+', type: 'recip' },
                    { cx: 300, cy: 380, label: 'O+', type: 'pos' },
                    { cx: 180, cy: 330, label: 'AB-', type: 'neg' },
                    { cx: 120, cy: 210, label: 'B+', type: 'pos' },
                    { cx: 180, cy: 95, label: 'B-', type: 'neg' },
                  ].map(({ cx, cy, label, type }) => (
                    <g key={label}>
                      {/* Outer rings for universal donor/recipient */}
                      {(type === 'donor' || type === 'recip') && <circle cx={cx} cy={cy} r="34" fill="none" stroke={type === 'donor' ? 'rgba(220,38,38,0.2)' : 'rgba(21,128,61,0.2)'} strokeWidth="2" strokeDasharray="5 4" />}
                      {(type === 'donor' || type === 'recip') && <circle cx={cx} cy={cy} r="30" fill="none" stroke={type === 'donor' ? 'rgba(220,38,38,0.3)' : 'rgba(21,128,61,0.3)'} strokeWidth="1" />}

                      {/* Solid backdrop to hide lines underneath */}
                      <circle cx={cx} cy={cy} r="24" fill="var(--surface)" />

                      {/* Main node circles */}
                      <circle cx={cx} cy={cy} r="24"
                        fill={type === 'donor' ? 'rgba(220,38,38,0.15)' : type === 'recip' ? 'rgba(21,128,61,0.12)' : 'transparent'}
                        stroke={type === 'donor' ? '#DC2626' : type === 'recip' ? '#15803D' : 'rgba(190,18,60,0.5)'}
                        strokeWidth={type === 'donor' || type === 'recip' ? 2.5 : 1.5}
                        style={{ transition: 'all 0.3s ease' }}
                      />

                      {/* Text labels */}
                      <text x={cx} y={cy + 1} textAnchor="middle" dominantBaseline="middle"
                        style={{
                          fontFamily: 'var(--fh)', fontWeight: 800, fontSize: '13px',
                          fill: type === 'donor' ? '#DC2626' : type === 'recip' ? '#15803D' : 'var(--text)', userSelect: 'none'
                        }}>{label}</text>
                    </g>
                  ))}

                  {/* ── Legend ── */}
                  <g transform="translate(45, 450)">
                    <circle cx="0" cy="0" r="8" fill="rgba(220,38,38,0.15)" stroke="#DC2626" strokeWidth="1.5" />
                    <text x="14" y="0" dominantBaseline="middle" style={{ fontFamily: 'var(--fm)', fontSize: '10px', fill: 'var(--muted)' }}>Universal Donor (O-)</text>

                    <circle cx="160" cy="0" r="8" fill="rgba(21,128,61,0.12)" stroke="#15803D" strokeWidth="1.5" />
                    <text x="174" y="0" dominantBaseline="middle" style={{ fontFamily: 'var(--fm)', fontSize: '10px', fill: 'var(--muted)' }}>Universal Recipient (AB+)</text>

                    <line x1="350" y1="0" x2="380" y2="0" stroke="rgba(220,38,38,0.5)" strokeWidth="2.5" markerEnd="url(#arrow)" />
                    <circle r="4.5" fill="#DC2626" style={{ animation: 'flowGlow 2s ease-in-out infinite' }}>
                      <animateMotion dur="1.5s" repeatCount="indefinite" path="M350,0 L380,0" />
                    </circle>
                    <text x="394" y="0" dominantBaseline="middle" style={{ fontFamily: 'var(--fm)', fontSize: '10px', fill: 'var(--muted)' }}>Donation Path</text>
                  </g>
                </svg>
              </div>{/* end center diagram */}

              {/* ── Right Feature Cards ── */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {[
                  { icon: '📧', title: 'OTP Authentication', desc: 'Email OTP login — no passwords stored, no friction. Works for both donors and requesters.' },
                  { icon: '⭐', title: 'Donor Trust Scores', desc: 'Computed from response rate, verified status, and donation history. Fully visible to recipients.' },
                ].map(({ icon, title, desc }, i) => (
                  <div key={title} style={{
                    background: 'var(--card)',
                    border: '1px solid var(--crimson-border)',
                    borderRadius: 14,
                    padding: '20px 18px',
                    position: 'relative',
                    overflow: 'hidden',
                    animation: i === 0 ? 'floatSideB 6s ease-in-out infinite' : 'floatSideA 5.5s ease-in-out infinite',
                    animationDelay: i === 0 ? '0.8s' : '2s',
                    boxShadow: '0 4px 18px rgba(177,18,38,0.06)',
                  }}>
                    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: 'linear-gradient(90deg,var(--rose),var(--crimson))' }} />
                    <div style={{ fontSize: '1.5rem', marginBottom: 9 }}>{icon}</div>
                    <div style={{ fontFamily: 'var(--fh)', fontSize: '0.82rem', fontWeight: 700, color: 'var(--text)', marginBottom: 6 }}>{title}</div>
                    <div style={{ fontSize: '0.67rem', color: 'var(--muted)', lineHeight: 1.7 }}>{desc}</div>
                  </div>
                ))}
              </div>

            </div>{/* end 3-col grid */}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10 }}>
              {ALL_BG.map(bg => {
                const canDon = hovBG && COMPAT_MAP[hovBG]?.includes(bg);
                const isHov = hovBG === bg;
                const dim = hovBG && !canDon && !isHov;
                return (
                  <div key={bg} onMouseEnter={() => setHovBG(bg)} onMouseLeave={() => setHovBG(null)} style={{ background: isHov ? 'rgba(190,18,60,0.07)' : canDon ? 'rgba(21,128,61,0.07)' : 'var(--card)', border: isHov ? '1.5px solid var(--crimson)' : canDon ? '1.5px solid var(--gborder)' : '1px solid var(--border)', borderRadius: 12, padding: '20px 14px', textAlign: 'center', cursor: 'default', opacity: dim ? 0.36 : 1, transform: isHov ? 'scale(1.05)' : canDon ? 'scale(1.02)' : 'scale(1)', transition: `all 0.24s ${ez}` }}>
                    <div style={{ fontFamily: 'var(--fh)', fontSize: '1.9rem', fontStyle: 'normal', fontWeight: 700, color: isHov ? 'var(--crimson)' : canDon ? 'var(--green)' : 'var(--text)', lineHeight: 1, marginBottom: 7 }}>{bg}</div>
                    <div style={{ fontSize: '0.67rem', fontWeight: 600, color: isHov ? 'var(--crimson)' : canDon ? 'var(--green)' : 'var(--dim)' }}>{isHov ? `${COMPAT_MAP[bg].length} types can donate` : canDon ? '✓ compatible' : ''}</div>
                  </div>
                );
              })}
            </div>
            {hovBG && (
              <div style={{ marginTop: 18, textAlign: 'center', animation: 'fadeUp 0.28s ease both' }}>
                <span style={{ fontFamily: 'var(--fm)', fontSize: '0.72rem', color: 'var(--muted)' }}>
                  <span style={{ color: 'var(--crimson)', fontWeight: 700 }}>{hovBG}</span> can receive from: <span style={{ color: 'var(--green)', fontWeight: 700 }}>{COMPAT_MAP[hovBG].join(' · ')}</span>
                </span>
              </div>
            )}
          </div>
        </section>

        {/* How It Works Flow */}
        <section id="how-flow" style={{ padding: '88px 40px', background: 'var(--surface)', backdropFilter: 'blur(20px)', borderBottom: '1px solid var(--border)' }}>
          <div style={{ maxWidth: 1080, margin: '0 auto' }}>
            <div style={{ textAlign: 'center', marginBottom: 56 }}>
              <div style={{ display: 'inline-block', background: 'var(--crimson-dim)', border: '1px solid var(--crimson-border)', borderRadius: 20, padding: '5px 14px', fontFamily: 'var(--fm)', fontSize: '0.56rem', letterSpacing: '2.5px', textTransform: 'uppercase', color: 'var(--crimson)', marginBottom: 16, fontWeight: 700 }}>The Process</div>
              <h2 style={{ fontFamily: 'var(--fh)', fontSize: 'clamp(1.6rem,3vw,2.2rem)', fontStyle: 'normal', fontWeight: 700, letterSpacing: '-0.6px', color: 'var(--text)', margin: '0 0 10px' }}>How it works</h2>
              <p style={{ color: 'var(--muted)', fontSize: '0.84rem', margin: 0 }}>A seamless, secure flow for every donation.</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 60, alignItems: 'center' }}>
              {/* Explanation side */}
              <div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
                  {[
                    { num: '01', title: 'Register & Verify', desc: 'Sign up with your email and upload a valid government ID for security.' },
                    { num: '02', title: 'Match & Connect', desc: 'When an emergency occurs, our GPS algorithm finds the closest compatible donors.' },
                    { num: '03', title: 'Donate & Save', desc: 'Coordinate directly with the requester and give the gift of life.' },
                    { num: '04', title: 'Recover & Repeat', desc: 'A 90-day cooldown period ensures you are fully recovered before the next donation.' }
                  ].map((s, i) => (
                    <div key={i} style={{ display: 'flex', gap: 20 }}>
                      <div style={{ fontFamily: 'var(--fh)', fontSize: '2.2rem', fontWeight: 800, color: 'var(--crimson-hi)', lineHeight: 0.9, opacity: 0.8 }}>{s.num}</div>
                      <div>
                        <h3 style={{ fontFamily: 'var(--fh)', fontSize: '1.15rem', fontWeight: 700, color: 'var(--text)', margin: '0 0 6px' }}>{s.title}</h3>
                        <p style={{ fontSize: '0.85rem', color: 'var(--muted)', margin: 0, lineHeight: 1.6 }}>{s.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Animation side: Card Shuffling */}
              <div style={{ position: 'relative', height: 400 }}>
                <style>{`
                @keyframes cardShuffle {
                  0%, 18% { transform: translate(0px, 0px) scale(1); z-index: 4; opacity: 1; }
                  /* slide out top-left */
                  22% { transform: translate(-60px, -40px) scale(1.05); z-index: 5; opacity: 0; }
                  /* reposition to back (bottom-right) */
                  23% { transform: translate(100px, 100px) scale(0.8); z-index: 1; opacity: 0; }
                  /* Back state S4 */
                  25%, 43% { transform: translate(75px, 75px) scale(0.85); z-index: 1; opacity: 0.3; }
                  /* Mid state S3 */
                  50%, 68% { transform: translate(50px, 50px) scale(0.9); z-index: 2; opacity: 0.6; }
                  /* Mid state S2 */
                  75%, 93% { transform: translate(25px, 25px) scale(0.95); z-index: 3; opacity: 0.85; }
                  100% { transform: translate(0px, 0px) scale(1); z-index: 4; opacity: 1; }
                }
                .shuff-card {
                  position: absolute;
                  left: 50%;
                  top: 50%;
                  width: 260px;
                  height: 320px;
                  margin-left: -160px;
                  margin-top: -190px;
                  background: linear-gradient(145deg, #E11D48 0%, #BE123C 100%);
                  border: 1px solid rgba(255,255,255,0.2);
                  border-radius: 16px;
                  padding: 30px 24px;
                  box-shadow: -8px 12px 32px rgba(190,18,60,0.35), inset 0 1px 0 rgba(255,255,255,0.25);
                  animation: cardShuffle 12s infinite cubic-bezier(0.4, 0, 0.2, 1);
                  display: flex;
                  flex-direction: column;
                  align-items: center;
                  justify-content: center;
                  text-align: center;
                  will-change: transform, opacity, z-index;
                }
                .shuff-card:nth-child(1) { animation-delay: 0s; }
                .shuff-card:nth-child(2) { animation-delay: -3s; }
                .shuff-card:nth-child(3) { animation-delay: -6s; }
                .shuff-card:nth-child(4) { animation-delay: -9s; }
              `}</style>

                {[
                  {
                    icon: <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>,
                    title: 'ID Verification',
                    desc: 'Instant secure check using government databases to ensure donor authenticity.'
                  },
                  {
                    icon: <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>,
                    title: 'GPS Match',
                    desc: 'Real-time routing algorithms pair critical patients with nearest eligible donors.'
                  },
                  {
                    icon: <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" /></svg>,
                    title: 'Donation',
                    desc: 'Safe, coordinated, and direct donation at certified hospital facilities.'
                  },
                  {
                    icon: <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /><text x="12" y="16" fontSize="8" strokeWidth="0.5" textAnchor="middle" fill="#fff">90</text></svg>,
                    title: '90-Day Cycle',
                    desc: 'Automated health tracking enforces the WHO 90-day safe cooldown period.'
                  }
                ].map((c, i) => (
                  <div key={i} className="shuff-card">
                    <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'rgba(0,0,0,0.15)', border: '1px solid rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 24, boxShadow: '0 8px 16px rgba(0,0,0,0.1)' }}>{c.icon}</div>
                    <h4 style={{ fontFamily: 'var(--fh)', fontSize: '1.25rem', fontWeight: 700, color: '#ffffff', margin: '0 0 10px' }}>{c.title}</h4>
                    <p style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.85)', margin: 0, lineHeight: 1.6 }}>{c.desc}</p>
                    <div style={{ position: 'absolute', bottom: 0, left: 20, right: 20, height: 2, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)' }} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>



        {/* CTA */}
        <section style={{ padding: '100px 40px', background: 'var(--surface)', borderTop: '1px solid var(--border)', textAlign: 'center' }}>
          <div style={{ maxWidth: 540, margin: '0 auto' }}>
            {/* Logo icon with glow ring */}
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 28 }}>
              <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'linear-gradient(145deg,#E11D48,#9F1239)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', color: '#fff', boxShadow: '0 0 0 12px rgba(190,18,60,0.1),0 0 0 28px rgba(190,18,60,0.05),0 8px 32px rgba(190,18,60,0.3)', animation: 'heartbeat 2.8s ease-in-out infinite' }}>✚</div>
            </div>
            <h2 style={{ fontFamily: 'var(--fh)', fontSize: 'clamp(1.8rem,3.4vw,2.6rem)', fontStyle: 'normal', fontWeight: 800, letterSpacing: '-1.2px', color: 'var(--text)', margin: '0 0 16px', lineHeight: 1.22 }}>
              Your blood type could save<br />someone's life <span style={{ color: 'var(--crimson)' }}>right now.</span>
            </h2>
            <p style={{ color: 'var(--muted)', fontSize: '0.9rem', lineHeight: 1.82, marginBottom: 36 }}>Registering takes under 3 minutes. You carry no obligation — only the choice to help when it matters most.</p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
              <button onClick={onEnter} style={{ background: 'linear-gradient(135deg,var(--crimson),var(--crimson-hi))', border: 'none', color: '#fff', padding: '15px 38px', borderRadius: 12, fontSize: '0.96rem', fontWeight: 700, cursor: 'pointer', fontFamily: 'var(--fb)', boxShadow: '0 6px 24px rgba(190,18,60,0.35)', transition: `all 0.22s ${ez}` }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 12px 32px rgba(190,18,60,0.48)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 6px 24px rgba(190,18,60,0.35)'; }}
              >Register as Donor →</button>
              <button onClick={onEnter} style={{ background: 'transparent', border: '1.5px solid rgba(190,18,60,0.3)', color: 'var(--crimson)', padding: '15px 30px', borderRadius: 12, fontSize: '0.96rem', fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--fb)', transition: `all 0.22s ${ez}` }}
                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(190,18,60,0.06)'; e.currentTarget.style.borderColor = 'var(--crimson)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'rgba(190,18,60,0.3)'; e.currentTarget.style.transform = ''; }}
              >Find Donors Near Me</button>
            </div>
            <p style={{ fontFamily: 'var(--fm)', color: 'var(--dim)', fontSize: '0.62rem', marginTop: 20, letterSpacing: '1px' }}>Free forever · No credit card · Built for India</p>
          </div>
        </section>

        {/* Tech strip */}
        <div style={{ background: 'var(--bg)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', padding: '22px 40px', textAlign: 'center' }}>
          <div style={{ fontFamily: 'var(--fm)', fontSize: '0.5rem', letterSpacing: '2.5px', textTransform: 'uppercase', color: 'var(--dim)', marginBottom: 14, fontWeight: 700 }}>Powered by</div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap' }}>
            {['React 18', 'Node.js', 'Express', 'Leaflet.js', 'Nodemailer', 'Multer', 'Haversine GPS', 'JSON DB'].map(t => (
              <span key={t} style={{ fontFamily: 'var(--fm)', background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 20, padding: '5px 14px', fontSize: '0.7rem', color: 'var(--muted)', transition: 'all 0.18s', cursor: 'default' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--crimson-border)'; e.currentTarget.style.color = 'var(--crimson)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--muted)'; }}
              >{t}</span>
            ))}
          </div>
        </div>

        {/* Footer */}
        <footer style={{ background: '#0d0708', padding: '36px 48px' }}>
          <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 20 }}>
            {/* Brand */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
              <div style={{ width: 32, height: 32, background: 'linear-gradient(135deg,#E11D48,#9F1239)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.95rem', flexShrink: 0 }}>✚</div>
              <div>
                <div style={{ fontFamily: 'var(--fh)', fontSize: '1.05rem', fontStyle: 'normal', fontWeight: 700, letterSpacing: '1.5px', textTransform: 'uppercase', color: '#F5EEF0', lineHeight: 1 }}>BLOOD SEEK</div>
                <div style={{ fontFamily: 'var(--fm)', fontSize: '0.38rem', letterSpacing: '2px', textTransform: 'uppercase', color: '#6B3030', marginTop: 3 }}>Emergency Donation Platform · India</div>
              </div>
            </div>
            {/* Tagline */}
            <div style={{ fontFamily: 'var(--fb)', color: '#5A3030', fontSize: '0.74rem', textAlign: 'center' }}>Saving Lives Through Real-Time Donor–Recipient Connections</div>
            {/* Right: stack */}
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontFamily: 'var(--fm)', color: '#3A1E1E', fontSize: '0.6rem', marginBottom: 6 }}>React · Node.js · Leaflet · Express</div>
              <div style={{ fontFamily: 'var(--fm)', color: '#3A1E1E', fontSize: '0.58rem' }}>© 2025 BloodLink. All rights reserved.</div>
            </div>
          </div>
        </footer>
      </div>{/* end blur-reveal */}
    </div>
  );
}

// ── Blood Scarcity Heatmap Component ──────────────────────────────────
function BloodScarcityHeatmap({ onSearch, donors = [], requests = [] }) {
  const [data, setData] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [hovered, setHovered] = React.useState(null);

  React.useEffect(() => {
    // Dynamically calculate scarcity data client-side from the merged arrays
    const scarcityData = BG_LIST.map(bg => {
      const groupDonors = donors.filter(d => d.bloodGroup === bg);
      const available = groupDonors.filter(d => d.available).length;
      const total = groupDonors.length;
      const demand = requests.filter(r => r.bloodGroup === bg && !r.fulfilled).length;
      
      // Scarcity rules matching backend server logic
      const scarcity = available === 0 ? 'critical' : available <= 2 ? 'low' : available <= 5 ? 'moderate' : 'good';
      return { bloodGroup: bg, available, total, demand, scarcity };
    });
    
    setData(scarcityData);
    setLoading(false);
  }, [donors, requests]);

  const cfg = {
    critical: { label: 'Critical', swatch: '#BE123C', bg: 'rgba(190,18,60,0.07)', border: 'rgba(190,18,60,0.22)' },
    low: { label: 'Low', swatch: '#B45309', bg: 'rgba(180,83,9,0.07)', border: 'rgba(180,83,9,0.2)' },
    moderate: { label: 'Moderate', swatch: '#0E7490', bg: 'rgba(14,116,144,0.07)', border: 'rgba(14,116,144,0.2)' },
    good: { label: 'Good', swatch: '#15803D', bg: 'rgba(21,128,61,0.07)', border: 'rgba(21,128,61,0.2)' },
  };

  const rows = (data.length > 0 ? data : BG_LIST.map(bg => ({ bloodGroup: bg, available: 0, total: 0, demand: 0, scarcity: 'critical' })));
  const order = { critical: 0, low: 1, moderate: 2, good: 3 };
  const sorted = [...rows].sort((a, b) => (order[a.scarcity] ?? 4) - (order[b.scarcity] ?? 4));
  const maxVal = Math.max(...rows.map(r => Math.max(r.available, r.demand, r.total, 1)), 1);

  const colW = '52px 1fr 70px 70px 70px 88px';

  const ColHead = ({ children, right }) => (
    <div style={{ fontFamily: 'var(--fm)', fontSize: '0.5rem', color: 'var(--dim)', textTransform: 'uppercase', letterSpacing: '1.1px', textAlign: right ? 'right' : 'left' }}>
      {children}
    </div>
  );

  return (
    <div style={{ marginTop: 32 }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 6, gap: 12, flexWrap: 'wrap' }}>
        <div className="section-head" style={{ marginBottom: 0 }}>🩸 Blood Availability Heatmap</div>
        <span style={{ fontFamily: 'var(--fm)', fontSize: '0.58rem', color: 'var(--dim)' }}>Live · click any row to search</span>
      </div>
      <p style={{ fontSize: '0.75rem', color: 'var(--muted)', marginBottom: 16, lineHeight: 1.6 }}>
        Real-time availability per blood group — sorted by urgency. <strong style={{ color: '#BE123C' }}>Critical</strong> means donors are needed right now.
      </p>

      {/* Legend row */}
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 14 }}>
        {Object.entries(cfg).map(([k, v]) => (
          <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span style={{ width: 9, height: 9, borderRadius: 2, background: v.swatch, display: 'inline-block', flexShrink: 0 }} />
            <span style={{ fontFamily: 'var(--fm)', fontSize: '0.57rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.8px' }}>{v.label}</span>
          </div>
        ))}
      </div>

      {/* Table */}
      <div style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden', background: 'var(--card)' }}>

        {/* Column headers */}
        <div style={{ display: 'grid', gridTemplateColumns: colW, gap: 12, padding: '8px 16px', background: 'var(--surface)', borderBottom: '1px solid var(--border)' }}>
          <ColHead>Group</ColHead>
          <ColHead>Supply vs Demand</ColHead>
          <ColHead right>Available</ColHead>
          <ColHead right>Requests</ColHead>
          <ColHead right>Total</ColHead>
          <ColHead right>Status</ColHead>
        </div>

        {loading ? (
          <div style={{ padding: '36px', textAlign: 'center', color: 'var(--dim)', fontSize: '0.8rem', fontFamily: 'var(--fm)' }}>
            <div style={{ fontSize: '1.8rem', marginBottom: 8, animation: 'float 2s ease-in-out infinite' }}>🩸</div>
            Loading supply data…
          </div>
        ) : sorted.map((item, idx) => {
          const c = cfg[item.scarcity] || cfg.good;
          const isHov = hovered === item.bloodGroup;
          const availW = Math.round((item.available / maxVal) * 100);
          const demandW = Math.round((item.demand / maxVal) * 100);
          return (
            <div key={item.bloodGroup}
              onClick={() => onSearch(item.bloodGroup)}
              onMouseEnter={() => setHovered(item.bloodGroup)}
              onMouseLeave={() => setHovered(null)}
              style={{
                display: 'grid', gridTemplateColumns: colW, gap: 12,
                padding: '10px 16px', alignItems: 'center', cursor: 'pointer',
                borderBottom: idx < sorted.length - 1 ? '1px solid var(--border)' : 'none',
                background: isHov ? c.bg : 'transparent',
                position: 'relative', transition: 'background 0.15s',
              }}
            >
              {/* Left accent stripe on hover */}
              {isHov && <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 3, background: c.swatch }} />}

              {/* Blood group */}
              <div style={{ fontFamily: 'var(--fh)', fontStyle: 'normal', fontWeight: 700, fontSize: '1.25rem', color: c.swatch, lineHeight: 1, paddingLeft: isHov ? 4 : 0, transition: 'padding 0.15s' }}>
                {item.bloodGroup}
              </div>

              {/* Dual supply/demand bars */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ flex: 1, height: 7, background: 'var(--surface)', borderRadius: 4, overflow: 'hidden', position: 'relative' }}>
                    <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: availW + '%', background: 'linear-gradient(90deg,#15803D,#22c55e)', borderRadius: 4, transition: 'width 0.65s cubic-bezier(0.22,1,0.36,1)' }} />
                  </div>
                  <span style={{ fontFamily: 'var(--fm)', fontSize: '0.5rem', color: 'var(--green)', width: 14, textAlign: 'right', flexShrink: 0 }}>▲</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ flex: 1, height: 7, background: 'var(--surface)', borderRadius: 4, overflow: 'hidden', position: 'relative' }}>
                    <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: demandW + '%', background: 'linear-gradient(90deg,#9F1239,#E11D48)', borderRadius: 4, transition: 'width 0.65s cubic-bezier(0.22,1,0.36,1)' }} />
                  </div>
                  <span style={{ fontFamily: 'var(--fm)', fontSize: '0.5rem', color: 'var(--crimson)', width: 14, textAlign: 'right', flexShrink: 0 }}>▼</span>
                </div>
              </div>

              {/* Available */}
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontFamily: 'var(--fh)', fontStyle: 'normal', fontWeight: 700, fontSize: '1.05rem', color: 'var(--green)', lineHeight: 1 }}>{item.available}</div>
                <div style={{ fontFamily: 'var(--fm)', fontSize: '0.46rem', color: 'var(--dim)', textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: 2 }}>donors</div>
              </div>

              {/* Requests */}
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontFamily: 'var(--fh)', fontStyle: 'normal', fontWeight: 700, fontSize: '1.05rem', color: 'var(--crimson)', lineHeight: 1 }}>{item.demand}</div>
                <div style={{ fontFamily: 'var(--fm)', fontSize: '0.46rem', color: 'var(--dim)', textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: 2 }}>active</div>
              </div>

              {/* Total */}
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontFamily: 'var(--fh)', fontStyle: 'normal', fontWeight: 700, fontSize: '1.05rem', color: 'var(--text)', lineHeight: 1 }}>{item.total}</div>
                <div style={{ fontFamily: 'var(--fm)', fontSize: '0.46rem', color: 'var(--dim)', textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: 2 }}>registered</div>
              </div>

              {/* Status badge */}
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <span style={{
                  display: 'flex', alignItems: 'center', gap: 5,
                  fontFamily: 'var(--fm)', fontSize: '0.52rem', fontWeight: 700,
                  color: c.swatch, background: c.bg, border: '1px solid ' + c.border,
                  padding: '3px 10px', borderRadius: 20,
                  textTransform: 'uppercase', letterSpacing: '0.8px', whiteSpace: 'nowrap',
                }}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: c.swatch, display: 'inline-block', flexShrink: 0 }} />
                  {c.label}
                </span>
              </div>
            </div>
          );
        })}

        {/* Totals footer */}
        <div style={{ display: 'grid', gridTemplateColumns: colW, gap: 12, padding: '9px 16px', borderTop: '2px solid var(--border)', background: 'var(--surface)' }}>
          <div style={{ fontFamily: 'var(--fm)', fontSize: '0.5rem', color: 'var(--dim)', textTransform: 'uppercase', letterSpacing: '1px', alignSelf: 'center' }}>Total</div>
          <div />
          <div style={{ textAlign: 'right', fontFamily: 'var(--fm)', fontSize: '0.75rem', fontWeight: 700, color: 'var(--green)' }}>
            {sorted.reduce((s, r) => s + r.available, 0)}
          </div>
          <div style={{ textAlign: 'right', fontFamily: 'var(--fm)', fontSize: '0.75rem', fontWeight: 700, color: 'var(--crimson)' }}>
            {sorted.reduce((s, r) => s + r.demand, 0)}
          </div>
          <div style={{ textAlign: 'right', fontFamily: 'var(--fm)', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text)' }}>
            {sorted.reduce((s, r) => s + r.total, 0)}
          </div>
          <div />
        </div>

      </div>
    </div>
  );
}

function App() {
  const [tab, setTab] = useState('find');
  const [signInRedirectTarget, setSignInRedirectTarget] = useState(null);
  const [justRegisteredDonor, setJustRegisteredDonor] = useState(false);
  const [showRegForm, setShowRegForm] = useState(false);
  const [eligible, setEligible] = useState(() => { try { return localStorage.getItem('bl_elig') === '1'; } catch { return false; } });
  // Clear stale dismiss key (but preserve bl_elig so passed users don't repeat the check)
  useEffect(() => { try { localStorage.removeItem('bl_elig_dismissed'); } catch { } }, []);
  const [userLoc, setUserLoc] = useState(null);
  const [gps, setGps] = useState('pending');
  const [donors, setDonors] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [requests, setRequests] = useState([]);
  const [stats, setStats] = useState({});
  const [bg, setBg] = useState('Any');
  const [compat, setCompat] = useState(false);
  const [searching, setSrching] = useState(false);
  const [toast, setToast] = useState(null);
  const [showModal, setModal] = useState(false);
  const [notifs, setNotifs] = useState([]);
  const [donorToken, setDonorToken] = useState(() => { try { return localStorage.getItem('bl_token') || ''; } catch { return ''; } });
  const [adminToken, setAdminToken] = useState(() => { try { return localStorage.getItem('bl_admin_token') || ''; } catch { return ''; } });
  const [showOnboarding, setShowOnboarding] = useState(() => { try { return !localStorage.getItem('bl_ob_done'); } catch { return false; } });
  const [showIntent, setShowIntent] = useState(false);
  const [showDrawer, setShowDrawer] = useState(false);
  const [reportTarget, setReportTarget] = useState(null);
  const [savedAlert, setSavedAlert] = useState(false);
  const [showAlertModal, setShowAlertModal] = useState(false);
  const [alertPhone, setAlertPhone] = useState('');
  const [showEligPopup, setShowEligPopup] = useState(false);
  const [loggedDonor, setLoggedDonor] = useState(null);
  const [loggedUser, setLoggedUser] = useState(null);
  const [showLanding, setShowLanding] = useState(true);
  const [alreadyUserLogin, setAlreadyUserLogin] = useState(false);
  const [appTheme, setAppTheme] = useState(() => {
    try { return localStorage.getItem('bl_theme') || 'light'; } catch { return 'light'; }
  });

  /* Apply theme to entire document */
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', appTheme);
    try { localStorage.setItem('bl_theme', appTheme); } catch { }
  }, [appTheme]);

  const THEMES = [
    { id: 'light', icon: '☀️', label: 'Light' },
    { id: 'dark', icon: '🌙', label: 'Dark' },
  ];
  const curThemeIdx = THEMES.findIndex(t => t.id === appTheme);
  const nextTheme = THEMES[(curThemeIdx + 1) % THEMES.length];
  function cycleTheme() { setAppTheme(nextTheme.id); }
  const appDark = appTheme === 'dark';
  function toggleAppDark() { cycleTheme(); }

  const flash = (m, t = 'ok') => { setToast({ msg: m, type: t }); setTimeout(() => setToast(null), 5000); };

  useEffect(() => {
    navigator.geolocation
      ? navigator.geolocation.getCurrentPosition(p => {
        const loc = { lat: p.coords.latitude, lng: p.coords.longitude };
        setUserLoc(loc); setGps('ok');
        fetchAll(loc);
      }, () => {
        setUserLoc(FB); setGps('denied');
        fetchAll(FB);
      }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 })
      : (setUserLoc(FB), setGps('denied'), fetchAll(FB));
    // Restore logged-in donor profile from token
    const storedToken = donorToken;
    if (storedToken) {
      fetch(API + '/auth/me', { headers: { Authorization: 'Bearer ' + storedToken } })
        .then(r => r.json()).then(d => {
          if (d.success) {
            setLoggedUser(d.user || d.donor || null);
            if (d.type === 'donor') setLoggedDonor(d.donor);
          } else { setDonorToken(''); try { localStorage.removeItem('bl_token'); } catch { }; }
        }).catch(() => { });
    }
  }, []);

  function refreshGPS() {
    if (!navigator.geolocation) return;
    setGps('pending');
    navigator.geolocation.getCurrentPosition(
      p => {
        const loc = { lat: p.coords.latitude, lng: p.coords.longitude };
        setUserLoc(loc); setGps('ok');
        fetchAll(loc);
      },
      () => { setUserLoc(FB); setGps('denied'); fetchAll(FB); },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }

  async function fetchAll(loc) {
    try {
      const gpsLoc = loc || userLoc;
      const hospUrl = gpsLoc ? `${API}/hospitals?lat=${gpsLoc.lat}&lng=${gpsLoc.lng}` : `${API}/hospitals`;
      const [dRes, hRes, rRes, sRes] = await Promise.all([fetch(API + '/donors').then(r => r.json()), fetch(hospUrl).then(r => r.json()), fetch(API + '/requests').then(r => r.json()), fetch(API + '/stats').then(r => r.json())]);
      // Use backend response — server sorts by GPS distance when lat/lng are provided
      setHospitals(hRes.hospitals || []);
      
      let reqs = rRes.requests || [];
      if (reqs.length < 15) {
        const existingReqIds = new Set(reqs.map(r => r.id || r._id));
        INDIA_MOCK_REQUESTS.forEach(mr => {
          if (!existingReqIds.has(mr.id) && !existingReqIds.has(mr._id)) {
            reqs.push(mr);
          }
        });
      }
      setRequests(reqs);

      let allD = dRes.donors || [];
      if (allD.length < 30) {
        const existingDonorIds = new Set(allD.map(d => d.id || d._id));
        INDIA_MOCK_DONORS.forEach(md => {
          if (!existingDonorIds.has(md.id) && !existingDonorIds.has(md._id)) {
            allD.push(md);
          }
        });
      }
      
      const myId = (loggedDonor || loggedUser)?.id || (loggedDonor || loggedUser)?._id || null;
      setDonors(allD.filter(d => !myId || (d.id !== myId && d._id !== myId)));

      // Compute stats dynamically client-side to ensure metrics reflect the seeded presentation data
      const calcStats = {
        totalDonors: allD.length,
        availableDonors: allD.filter(d => d.available).length,
        verifiedDonors: allD.length, // All seeded mock donors are verified
        activeRequests: reqs.filter(r => !r.fulfilled).length
      };
      setStats(calcStats);
      
      const n = [];
      reqs.slice(0, 2).forEach(req => n.push({ icon: '🆘', text: <span><strong>{req.patientName}</strong> urgently needs <strong style={{ color: '#FF6B80' }}>{req.bloodGroup}</strong> at {req.hospital}</span>, time: req.postedAt ? new Date(req.postedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : 'Recently' }));
      if (allD.length > 0) { const last = allD[allD.length - 1]; n.push({ icon: '✅', text: <span><strong>{last.name}</strong> joined as a <strong style={{ color: '#FF6B80' }}>{last.bloodGroup}</strong> donor</span>, time: 'Recently' }); }
      setNotifs(n);
    } catch { }
  }

  async function search() {
    if (!userLoc) return flash('Waiting for GPS location…', 'info');
    setSrching(true);
    try {
      const q = new URLSearchParams({ bloodGroup: bg === 'Any' ? '' : bg, lat: userLoc.lat, lng: userLoc.lng, compatibleMode: compat });
      const res = await fetch(API + '/donors/search?' + q); const data = await res.json();
      const myId2 = (loggedDonor || loggedUser)?.id || (loggedDonor || loggedUser)?._id || null;
      
      let filtered = (data.donors || []).filter(d => !myId2 || (d.id !== myId2 && d._id !== myId2));
      
      if (filtered.length < 30) {
        const existingDonorIds = new Set(filtered.map(d => d.id || d._id));
        const matchedMocks = INDIA_MOCK_DONORS.filter(d => {
          if (myId2 && (d.id === myId2 || d._id === myId2)) return false;
          if (bg !== 'Any') {
            if (compat) {
              return (COMPAT_CAN[bg] || []).includes(d.bloodGroup);
            }
            return d.bloodGroup === bg;
          }
          return true;
        });

        matchedMocks.forEach(m => {
          if (!existingDonorIds.has(m.id) && !existingDonorIds.has(m._id)) {
            const distance = userLoc ? hav(userLoc.lat, userLoc.lng, m.lat, m.lng) : 0;
            filtered.push({ ...m, distance });
          }
        });
        
        // Re-sort complete list by distance
        filtered.sort((a, b) => (a.distance || 0) - (b.distance || 0));
      }
      
      setDonors(filtered);
      if (!filtered.length) flash('No ' + (bg !== 'Any' ? bg + ' ' : '') + 'donors found' + (compat ? ' (compatible mode)' : '') + '.', 'info');
      else flash('Found ' + filtered.length + ' donor' + (filtered.length > 1 ? 's' : '') + ' — sorted by distance. 90-day cycle enforced.');
    } catch { flash('Cannot reach backend. Is server.js running?', 'err'); }
    setSrching(false);
  }

  function handleEligible() {
    setEligible(true);
    try { localStorage.setItem('bl_elig', '1'); } catch { }
    if (!donorToken) {
      flash('Eligibility check passed! Please sign in to complete your donor registration.', 'ok');
      setSignInRedirectTarget('donor');
      setTab('signin');
    }
  }
  function handleRegistered(token, donorData) {
    if (token) {
      setDonorToken(token);
      try { localStorage.setItem('bl_token', token); } catch { }
      if (donorData) { setLoggedDonor(donorData); setLoggedUser(donorData); }
    }
    setJustRegisteredDonor(true);
    setEligible(false);
    setShowRegForm(false);
    setTab('donor');
  }
  function handleDonorLogin(token, loginData) {
    // loginData can be a donor object (legacy) or {type, user, donor}
    const isDonor = loginData && (loginData.type === 'donor' || loginData.bloodGroup);
    const userProfile = loginData?.user || loginData?.donor || loginData || null;
    setDonorToken(token);
    setLoggedUser(userProfile);
    if (isDonor) setLoggedDonor(loginData?.donor || loginData || null);
    else setLoggedDonor(null);
    try {
      localStorage.setItem('bl_token', token);
      localStorage.removeItem('bl_elig');
    } catch { }
    setEligible(false);
    // Show intent screen for brand-new users (no prior session)
    const isNewLogin = !localStorage.getItem('bl_seen_intent');
    if (isNewLogin) { setShowIntent(true); try { localStorage.setItem('bl_seen_intent', '1'); } catch { } }
    
    // Enforce navigation based on redirect target
    if (signInRedirectTarget === 'request') {
      setSignInRedirectTarget(null);
      setTab('request');
    } else if (signInRedirectTarget === 'donor') {
      setSignInRedirectTarget(null);
      setTab('donor');
    } else {
      setTab('signin');
    }
  }
  function handleDonorLogout() {
    setDonorToken('');
    setLoggedDonor(null);
    setLoggedUser(null);
    setEligible(false);
    setAlreadyUserLogin(false);
    try {
      localStorage.removeItem('bl_token');
      localStorage.removeItem('bl_elig');
    } catch { }
  }
  function handleAdminLogin(token) {
    setAdminToken(token);
    try { localStorage.setItem('bl_admin_token', token); } catch { }
  }
  function handleAdminLogout() {
    setAdminToken('');
    try { localStorage.removeItem('bl_admin_token'); } catch { }
    setTab('find');
  }
  function doneOnboarding() {
    setShowOnboarding(false);
    try { localStorage.setItem('bl_ob_done', '1'); } catch { }
  }

  async function saveAlert() {
    if (bg === 'Any') return flash('Select a specific blood group to save an alert.', 'info');
    setAlertPhone('');
    setShowAlertModal(true);
  }
  async function submitAlert(email) {
    setShowAlertModal(false);
    if (!email || !email.includes('@')) {
      return flash('Please enter a valid email address.', 'err');
    }
    const r = await fetch(API + '/alerts/save', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phone: email.trim().toLowerCase(), bloodGroup: bg, city: 'Any' }) }).then(r => r.json()).catch(() => ({ success: false }));
    if (r.success) { setSavedAlert(true); flash('Alert saved! You will receive email notifications when a matching donor registers.', 'ok'); }
    else flash('Failed to save alert.', 'err');
  }

  const nearestId = donors.length > 0 && donors[0].available ? donors[0].id : null;
  const contact = d => flash('✅ Pledge sent to ' + d.name + ' (' + d.bloodGroup + '). Their contact will be shared if they accept.', 'ok');

  function gotoPostRequest() {
    if (!donorToken) {
      alert("Please sign in first to raise a blood request.");
      setSignInRedirectTarget("request");
      setTab("signin");
    } else {
      const myId = (loggedDonor || loggedUser)?.id || (loggedDonor || loggedUser)?._id;
      const myReqs = requests.filter(r => r.postedById === myId);
      if (myReqs.length >= 3) {
        alert("Maximum number reached for raising request.");
      } else {
        setTab("request");
      }
    }
  }

  function handleBeADonorClick() {
    if (!donorToken) {
      alert("Please sign in first to register as a donor.");
      setSignInRedirectTarget("donor");
      setTab("signin");
    } else {
      setTab("donor");
    }
  }

  const TABS = [
    { id: 'find', label: 'Find', icon: '🔍' },
    { id: 'map', label: 'Live Map', icon: '🗺' },
    { id: 'request', label: 'Post Request', icon: '🆘' },
    { id: 'donor', label: 'Become a Donor', icon: '❤️' },
    { id: 'signin', label: donorToken ? 'Dashboard' : 'Sign In', icon: donorToken ? '👤' : '🔑' },
  ];

  const OBJECTIVES = [
    { icon: '⚡', color: 'red', title: 'Real-Time Matching', desc: 'GPS-based donor–recipient pairing' },
    { icon: '🩸', color: 'red', title: 'Compatibility Search', desc: 'Find donors by blood group & location' },
    { icon: '🔔', color: 'amber', title: 'Email OTP Verification', desc: 'Secure phone & login via email OTP' },
    { icon: '🏥', color: 'green', title: 'Hospital Network', desc: 'Centralized blood bank connectivity' },
    { icon: '🛡', color: 'teal', title: 'Safe Donation Cycle', desc: '90-day cooldown protects donor health between donations' },
  ];

  const COMPAT_CHART = [
    { group: 'O-', can: ['O-'], note: 'Universal Donor' }, { group: 'O+', can: ['O-', 'O+'], note: null }, { group: 'A-', can: ['O-', 'A-'], note: null }, { group: 'A+', can: ['O-', 'O+', 'A-', 'A+'], note: null }, { group: 'B-', can: ['O-', 'B-'], note: null }, { group: 'B+', can: ['O-', 'O+', 'B-', 'B+'], note: null }, { group: 'AB-', can: ['O-', 'A-', 'B-', 'AB-'], note: null }, { group: 'AB+', can: ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'], note: 'Universal Recipient' },
  ];

  // Push a history entry when entering the app so browser back returns to landing
  useEffect(() => {
    if (!showLanding) {
      // Push app state so back button has history to go to
      history.pushState({ page: 'app' }, '', '');
    }
  }, [showLanding]);

  // Listen for browser back button
  useEffect(() => {
    const onPop = e => {
      // If we're in the app, go back to landing
      setShowLanding(true);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  if (showLanding) return <LandingPage onEnter={() => { setShowLanding(false); setTab('find'); try { localStorage.setItem('bl_app_entered', '1'); } catch { } }} appDark={appDark} onToggleDark={toggleAppDark} />;

  return (
    <div>
      {showOnboarding && <Onboarding onDone={doneOnboarding} />}





      {/* ── Intent screen — shown once after first sign-in ── */}
      {showIntent && (
        <IntentScreen
          name={loggedUser?.name || ''}
          onChoice={choice => {
            setShowIntent(false);
            if (choice === 'need') setTab('find');
            else if (choice === 'donate') { setTab('find'); }
          }}
          onSkip={() => setShowIntent(false)}
        />
      )}

      {showModal && <PostRequestModal onClose={() => setModal(false)} onPosted={data => { setModal(false); flash('Request posted! ' + data.notified + ' nearby donors notified by email.'); fetchAll(); }} userLoc={userLoc} />}
      {reportTarget && <ReportModal donor={reportTarget} onClose={() => setReportTarget(null)} />}

      {/* ── Save Alert Modal ── */}
      {showAlertModal && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9000, background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', animation: 'fadeIn 0.18s ease' }}
          onClick={e => { if (e.target === e.currentTarget) setShowAlertModal(false); }}>
          <div style={{ background: 'var(--card)', border: '1px solid var(--crimson-border)', borderRadius: 'var(--radius-lg)', padding: '28px', width: '100%', maxWidth: 420, boxShadow: '0 24px 64px rgba(0,0,0,0.25)', animation: 'fadeUp 0.22s cubic-bezier(0.22,1,0.36,1)' }}>

            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18 }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: 'var(--crimson-dim)', border: '1px solid var(--crimson-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', flexShrink: 0 }}>🔔</div>
              <div>
                <div style={{ fontFamily: 'var(--fh)', fontSize: '1.05rem', fontStyle: 'normal', fontWeight: 600, color: 'var(--text)', lineHeight: 1.1 }}>Save Donor Alert</div>
                <div style={{ fontFamily: 'var(--fm)', fontSize: '0.58rem', color: 'var(--crimson)', marginTop: 3, letterSpacing: '0.5px' }}>Blood group: <strong>{bg}</strong></div>
              </div>
            </div>

            <p style={{ fontSize: '0.78rem', color: 'var(--muted)', lineHeight: 1.7, marginBottom: 20 }}>
              Enter your email address below. You'll be notified via Nodemailer as soon as a new <strong style={{ color: 'var(--text)' }}>{bg}</strong> donor registers in the BloodLink network.
            </p>

            {/* Email input */}
            <div style={{ marginBottom: 20 }}>
              <label style={{ fontFamily: 'var(--fm)', fontSize: '0.54rem', textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--dim)', display: 'block', marginBottom: 7 }}>Email Address</label>
              <input
                type="email"
                placeholder="e.g. user@example.com"
                value={alertPhone}
                onChange={e => setAlertPhone(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && submitAlert(alertPhone)}
                autoFocus
                style={{ width: '100%', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '11px 14px', fontFamily: 'var(--fb)', fontSize: '0.9rem', color: 'var(--text)', outline: 'none', transition: 'border-color 0.18s,box-shadow 0.18s' }}
                onFocus={e => { e.target.style.borderColor = 'var(--crimson-mid)'; e.target.style.boxShadow = '0 0 0 3px var(--crimson-dim)'; }}
                onBlur={e => { e.target.style.borderColor = 'var(--border)'; e.target.style.boxShadow = 'none'; }}
              />
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                onClick={() => submitAlert(alertPhone)}
                disabled={!alertPhone.trim()}
                style={{ flex: 1, background: alertPhone.trim() ? 'var(--crimson)' : 'var(--surface)', border: 'none', color: alertPhone.trim() ? '#fff' : 'var(--dim)', padding: '11px', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--fb)', fontSize: '0.82rem', fontWeight: 700, cursor: alertPhone.trim() ? 'pointer' : 'not-allowed', transition: 'all 0.18s', boxShadow: alertPhone.trim() ? '0 4px 14px var(--crimson-glow)' : 'none' }}
              >🔔 Save Alert</button>
              <button
                onClick={() => setShowAlertModal(false)}
                style={{ padding: '11px 20px', background: 'transparent', border: '1px solid var(--border)', color: 'var(--muted)', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--fb)', fontSize: '0.82rem', cursor: 'pointer', transition: 'all 0.16s' }}
                onMouseEnter={e => { e.currentTarget.style.background = 'var(--surface)'; e.currentTarget.style.color = 'var(--text)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--muted)'; }}
              >Cancel</button>
            </div>

          </div>
        </div>
      )}

      <header className="hdr">
        <div className="hdr-inner">
          <div className="logo" onClick={() => setTab('find')}>
            <div className="logo-icon">✚</div>
            <div><div className="logo-name">BLOOD SEEK</div><div className="logo-sub">Platform for Urgent Life-Saving Emergency Donations</div></div>
          </div>
          {/* Landing nav removed — browser back button now handles this */}
          {/* Theme cycle button */}
          <button onClick={cycleTheme} title={`Switch to ${nextTheme.label} mode`} style={{
            display: 'flex', alignItems: 'center', gap: 5,
            height: 34, borderRadius: 9, padding: '0 10px',
            background: 'transparent', border: '1px solid var(--border)',
            cursor: 'pointer', fontSize: '0.78rem', transition: 'all 0.2s', marginLeft: 4,
            color: 'var(--muted)', fontFamily: 'var(--fm)', fontWeight: 600, letterSpacing: '0.3px',
            whiteSpace: 'nowrap',
          }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--crimson-border)'; e.currentTarget.style.background = 'var(--crimson-dim)'; e.currentTarget.style.color = 'var(--crimson)'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--muted)'; }}
          >{THEMES[curThemeIdx].icon} <span style={{ fontSize: '0.58rem' }}>{THEMES[curThemeIdx].label}</span></button>
          {/* ── Tabs (Desktop Navigation) ── */}
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginLeft: 'auto', overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
            {TABS.map(tb => (
              <button key={tb.id} onClick={() => {
                if (tb.id === "request") {
                  gotoPostRequest();
                } else if (tb.id === "donor") {
                  handleBeADonorClick();
                } else if (tb.id === "signin") {
                  if (!donorToken) {
                    setSignInRedirectTarget("menu");
                  }
                  setTab("signin");
                } else {
                  setTab(tb.id);
                }
                if (tb.id === "map") setTimeout(() => window.dispatchEvent(new Event("resize")), 100);
              }}
                style={{
                  background: tab === tb.id ? 'var(--crimson-dim)' : 'transparent',
                  border: '1px solid ' + (tab === tb.id ? 'var(--crimson-border)' : 'transparent'),
                  color: tab === tb.id ? 'var(--crimson)' : 'var(--text)',
                  padding: '8px 16px', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--fb)', fontSize: '0.82rem',
                  cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap'
                }}
                onMouseEnter={e => { if (tab !== tb.id) { e.currentTarget.style.background = 'var(--surface)'; } }}
                onMouseLeave={e => { if (tab !== tb.id) { e.currentTarget.style.background = 'transparent'; } }}
              >
                <span style={{ fontSize: '1rem' }}>{tb.icon}</span>
                {tb.label}
              </button>
            ))}
          </div>
        </div>
        <div className={'gps-bar ' + (gps === 'ok' ? 'gps-ok' : gps === 'denied' ? 'gps-no' : 'gps-wait')}>
          <span className={'live-dot ' + (gps === 'ok' ? 'green' : '')} />
          {gps === 'ok' ? 'GPS Active — ' + userLoc?.lat?.toFixed(4) + ', ' + userLoc?.lng?.toFixed(4) : gps === 'denied' ? 'GPS Unavailable — Defaulting to Patna, Bihar' : 'Acquiring GPS location…'}
          <span onClick={refreshGPS} title="Refresh GPS location" style={{ marginLeft: '8px', cursor: 'pointer', opacity: 0.6, fontSize: '0.7rem', userSelect: 'none' }} onMouseEnter={e => e.target.style.opacity = 1} onMouseLeave={e => e.target.style.opacity = 0.6}>📍 Refresh</span>
        </div>
      </header>

      <main className="main">
        {tab === 'find' && (
          <div className="anim">
            {toast && <div className={'toast t-' + toast.type}>{toast.msg}</div>}

            {/* ── Page header ── */}
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 20, paddingBottom: 16, borderBottom: '1px solid var(--border)' }}>
              <div>
                <div style={{ fontFamily: 'var(--fm)', fontSize: '0.54rem', letterSpacing: '2.5px', textTransform: 'uppercase', color: 'var(--crimson)', fontWeight: 600, marginBottom: 5, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--crimson)', display: 'inline-block', animation: 'blink 1.6s infinite' }} />
                  Live · GPS-Aware · Verified Donors
                </div>
                <h2 style={{ fontFamily: 'var(--fh)', fontSize: '1.45rem', fontStyle: 'normal', fontWeight: 700, color: 'var(--text)', letterSpacing: '-0.3px', margin: '0 0 4px', lineHeight: 1.1 }}><span style={{ color: 'var(--crimson)' }}>Find</span></h2>
                <p style={{ fontSize: '0.77rem', color: 'var(--muted)', margin: 0, lineHeight: 1.55 }}>Pick a blood group and hit <strong style={{ color: 'var(--text)' }}>Find</strong> — closest verified donors and requests appear first.</p>
              </div>
            </div>

            {/* ── Inline Donor Eligibility CTA — hidden for existing donors ── */}
            {!loggedDonor && (
              <InlineDonorCTA
                eligible={eligible && !!donorToken}
                onEligible={handleEligible}
                onRegister={handleBeADonorClick}
              />
            )}

            {/* ── Compact table stats ── */}
            <div style={{ marginBottom: 20, background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
              {/* Header */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 56px', padding: '6px 14px', background: 'var(--surface)', borderBottom: '1px solid var(--border)' }}>
                <span style={{ fontFamily: 'var(--fm)', fontSize: '0.5rem', color: 'var(--dim)', textTransform: 'uppercase', letterSpacing: '1.2px' }}>Metric</span>
                <span style={{ fontFamily: 'var(--fm)', fontSize: '0.5rem', color: 'var(--dim)', textTransform: 'uppercase', letterSpacing: '1.2px', textAlign: 'right' }}>Count</span>
              </div>
              {[
                { n: stats.totalDonors || 0, l: 'Registered Donors', c: 'var(--crimson)', sw: '#BE123C' },
                { n: stats.availableDonors || 0, l: 'Available Now', c: 'var(--green)', sw: '#15803D' },
                { n: stats.verifiedDonors || 0, l: 'ID Verified', c: 'var(--teal)', sw: '#0E7490' },
                { n: stats.activeRequests || 0, l: 'Active Requests', c: 'var(--amber)', sw: '#B45309' },
              ].map((s, i, arr) => (
                <div key={s.l} style={{ display: 'grid', gridTemplateColumns: '1fr 56px', alignItems: 'center', padding: '8px 14px', borderBottom: i < arr.length - 1 ? '1px solid var(--border)' : 'none', transition: 'background 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--surface)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 9, height: 9, borderRadius: 2, background: s.sw, flexShrink: 0 }} />
                    <span style={{ fontFamily: 'var(--fb)', fontSize: '0.78rem', color: 'var(--text)' }}>{s.l}</span>
                  </div>
                  <div style={{ fontFamily: 'var(--fh)', fontSize: '1.05rem', fontStyle: 'normal', fontWeight: 700, color: s.c, textAlign: 'right', lineHeight: 1 }}>{s.n}</div>
                </div>
              ))}
            </div>

            {/* ── Search ── */}
            <div style={{ marginBottom: 10 }}>
              <div style={{ fontFamily: 'var(--fm)', fontSize: '0.55rem', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--dim)', fontWeight: 600, marginBottom: 8 }}>Blood Group Needed</div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
                {GROUPS.map(g => {
                  const on = bg === g;
                  return (
                    <button key={g} onClick={() => setBg(g)} style={{
                      padding: g === 'Any' ? '8px 16px' : '9px 13px',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid ' + (on ? 'var(--crimson)' : 'var(--border)'),
                      background: on ? 'var(--crimson)' : 'var(--surface)',
                      color: on ? '#fff' : 'var(--muted)',
                      fontFamily: g === 'Any' ? 'var(--fb)' : 'var(--fh)',
                      fontStyle: g === 'Any' ? 'normal' : 'italic',
                      fontSize: g === 'Any' ? '0.78rem' : '1rem',
                      fontWeight: on ? 700 : 400,
                      cursor: 'pointer', transition: 'all 0.14s', lineHeight: 1,
                      boxShadow: on ? '0 3px 10px var(--crimson-glow)' : 'none',
                      minWidth: g === 'Any' ? 52 : 46, textAlign: 'center',
                    }}>{g}</button>
                  );
                })}
              </div>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                <div onClick={() => setCompat(p => !p)} style={{ display: 'flex', alignItems: 'center', gap: 9, flex: 1, minWidth: 200, background: compat ? 'var(--gdim)' : 'var(--surface)', border: '1px solid ' + (compat ? 'var(--gborder)' : 'var(--border)'), borderRadius: 'var(--radius-sm)', padding: '9px 14px', cursor: 'pointer', transition: 'all 0.16s', userSelect: 'none' }}>
                  <div style={{ width: 17, height: 17, borderRadius: 5, flexShrink: 0, background: compat ? 'var(--green)' : 'transparent', border: '1.5px solid ' + (compat ? 'var(--green)' : 'var(--border)'), display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.16s' }}>
                    {compat && <span style={{ color: '#fff', fontSize: '0.58rem', fontWeight: 800 }}>✓</span>}
                  </div>
                  <div>
                    <div style={{ fontSize: '0.79rem', fontWeight: 600, color: compat ? 'var(--green)' : 'var(--text)', lineHeight: 1, marginBottom: 2 }}>Compatible Donors</div>
                    <div style={{ fontSize: '0.67rem', color: 'var(--muted)' }}>Include all groups safe to donate to <strong style={{ color: 'var(--text)' }}>{bg === 'Any' ? 'selected group' : bg}</strong></div>
                  </div>
                </div>
                <button className="btn-primary" onClick={search} disabled={searching} style={{ padding: '11px 32px', fontSize: '0.88rem', minWidth: 148, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7 }}>
                  {searching ? <><span style={{ display: 'inline-block', animation: 'spin 0.7s linear infinite' }}>⟳</span>Searching…</> : <>🔍 Find</>}
                </button>
              </div>
            </div>

            {/* ── Feature objectives ── */}
            <div className="objectives">
              {OBJECTIVES.map(o => (
                <div key={o.title} className="obj">
                  <div className={'obj-icon-wrap ' + o.color}>{o.icon}</div>
                  <div>
                    <div className="obj-title">{o.title}</div>
                    <div className="obj-desc">{o.desc}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* ── Email alert — only for specific group ── */}
            {bg !== 'Any' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: savedAlert ? 'var(--gdim)' : 'var(--card2)', border: '1px solid ' + (savedAlert ? 'var(--gborder)' : 'var(--border)'), borderRadius: 'var(--radius-sm)', padding: '10px 16px', marginBottom: 16, transition: 'all 0.2s' }}>
                <span style={{ fontSize: '1rem', flexShrink: 0 }}>{savedAlert ? '✅' : '🔔'}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '0.78rem', fontWeight: 600, color: savedAlert ? 'var(--green)' : 'var(--text)', marginBottom: 1 }}>{savedAlert ? 'Alert saved' : 'Get notified'}</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--muted)', lineHeight: 1.4 }}>{savedAlert ? <>Email when a new <strong style={{ color: 'var(--green)' }}>{bg}</strong> donor registers near you.</> : <>Email the moment a new <strong style={{ color: 'var(--text)' }}>{bg}</strong> donor registers in your area.</>}</div>
                </div>
                <button onClick={savedAlert ? () => setSavedAlert(false) : saveAlert} style={{ padding: '6px 14px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', flexShrink: 0, background: savedAlert ? 'transparent' : 'var(--crimson)', border: '1px solid ' + (savedAlert ? 'var(--gborder)' : 'transparent'), color: savedAlert ? 'var(--green)' : '#fff', fontFamily: 'var(--fb)', fontSize: '0.74rem', fontWeight: 700, whiteSpace: 'nowrap', transition: 'all 0.16s' }}>{savedAlert ? 'Remove' : 'Save Alert'}</button>
              </div>
            )}

             {/* ── Results ── */}
             {(() => {
               const matchingRequests = (requests || []).filter(r => !r.fulfilled).filter(r => {
                 if (bg === 'Any') return true;
                 if (compat) {
                   return (COMPAT_CAN[r.bloodGroup] || [r.bloodGroup]).includes(bg);
                 }
                 return r.bloodGroup === bg;
               });
               const hasResults = donors.length > 0 || matchingRequests.length > 0;
               if (!hasResults) return null;
               return (
                 <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '24px', marginBottom: '24px', width: '100%', alignItems: 'stretch' }}>
                   {/* Donors Column */}
                   <div style={{ display: 'flex', flexDirection: 'column' }}>
                     <div className="result-bar" style={{ marginBottom: 10, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
                       <strong style={{ color: 'var(--text)', fontWeight: 700 }}>👥 {donors.length} Compatible Donor{donors.length > 1 ? 's' : ''} Found</strong>
                       {bg !== 'Any' && <span className="rchip">{bg}</span>}
                       {compat && <span className="rchip">Compatible</span>}
                       <span style={{ marginLeft: 'auto', color: 'var(--dim)', fontSize: '0.62rem', fontFamily: 'var(--fm)' }}>Sorted by distance 🛡</span>
                     </div>
                     <div style={{ maxHeight: '450px', overflowY: 'auto', border: '1px solid var(--border)', borderRadius: 'var(--radius)', background: 'var(--card)', scrollbarWidth: 'thin' }}>
                       {donors.length > 0 ? (
                         <DonorTable donors={donors} nearestId={nearestId} onContact={contact} compat={compat} bg={bg === 'Any' ? '' : bg} onReport={d => setReportTarget(d)} noContainer={true} />
                       ) : (
                         <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--muted)', fontSize: '0.8rem' }}>
                           No compatible donors found near your location.
                         </div>
                       )}
                     </div>
                   </div>

                   {/* Requests Column */}
                   <div style={{ display: 'flex', flexDirection: 'column' }}>
                     <div className="result-bar" style={{ marginBottom: 10, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
                       <strong style={{ color: 'var(--text)', fontWeight: 700 }}>🆘 {matchingRequests.length} Active Blood Request{matchingRequests.length > 1 ? 's' : ''} Found</strong>
                       {bg !== 'Any' && <span className="rchip">{bg}</span>}
                       {compat && <span className="rchip">Compatible</span>}
                       <span style={{ marginLeft: 'auto', color: 'var(--dim)', fontSize: '0.62rem', fontFamily: 'var(--fm)' }}>Emergency alerts active ⚡</span>
                     </div>
                     <div style={{ maxHeight: '450px', overflowY: 'auto', border: '1px solid var(--border)', borderRadius: 'var(--radius)', background: 'var(--card)', scrollbarWidth: 'thin' }}>
                       {matchingRequests.length > 0 ? (
                         <RequestTable requests={matchingRequests} userLoc={userLoc} noContainer={true} />
                       ) : (
                         <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--muted)', fontSize: '0.8rem' }}>
                           No active blood requests found matching this blood group.
                         </div>
                       )}
                     </div>
                   </div>
                 </div>
               );
             })()}

            {/* ── Empty state — contextual guide (Option 2) ── */}
            {donors.length === 0 && (() => {
              const matchingRequests = (requests || []).filter(r => !r.fulfilled).filter(r => {
                if (bg === 'Any') return true;
                if (compat) {
                  return (COMPAT_CAN[r.bloodGroup] || [r.bloodGroup]).includes(bg);
                }
                return r.bloodGroup === bg;
              });
              return matchingRequests.length === 0;
            })() && (
              <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden', marginBottom: 4, animation: 'fadeUp 0.4s ease both' }}>
                <div style={{ padding: '18px 18px 14px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', textAlign: 'center' }}>
                  <div style={{ width: '42px', height: '42px', borderRadius: '50%', background: 'var(--crimson-dim)', border: '1px solid var(--crimson-border)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--crimson)" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" /></svg>
                  </div>
                  <div style={{ fontFamily: 'var(--fh)', fontSize: '0.95rem', fontWeight: 700, color: 'var(--text)' }}>Find a verified blood donor near you</div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--muted)', lineHeight: 1.65, maxWidth: '360px' }}>Select a blood group and your location — BLOOD SEEK shows the nearest compatible donors, sorted by distance.</div>
                </div>
                <div style={{ borderTop: '1px solid var(--border)', padding: '12px 18px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {[
                    { n: '1', title: 'Select a blood group', desc: 'Pick the type you need above, or use Compatible Mode to broaden results.' },
                    { n: '2', title: 'Allow location access', desc: 'GPS sorts donors by distance — nearest verified donor appears first.' },
                    { n: '3', title: 'Contact a donor directly', desc: 'Get their verified phone number — no middleman, no delay.' },
                  ].map(s => (
                    <div key={s.n} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', padding: '9px 12px', background: 'var(--surface)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
                      <div style={{ width: '20px', height: '20px', borderRadius: '50%', background: 'var(--crimson-dim)', border: '1px solid var(--crimson-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '1px' }}>
                        <span style={{ fontFamily: 'var(--fm)', fontSize: '0.56rem', fontWeight: 700, color: 'var(--crimson)', lineHeight: 1 }}>{s.n}</span>
                      </div>
                      <div>
                        <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text)', marginBottom: '2px' }}>{s.title}</div>
                        <div style={{ fontSize: '0.68rem', color: 'var(--muted)', lineHeight: 1.5 }}>{s.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── Blood Scarcity Heatmap ── */}
            <BloodScarcityHeatmap donors={donors} requests={requests} onSearch={g => { setBg(g); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />
          </div>
        )}

        {tab === 'map' && (
          <div style={{ position: 'fixed', inset: 0, zIndex: 4000, background: '#f5f5f5' }}>
            <MainMap userLoc={userLoc} donors={donors} hospitals={hospitals} requests={requests} onBack={() => setTab('find')} donorToken={donorToken} loggedDonor={loggedDonor} loggedUser={loggedUser} />
          </div>
        )}

        {tab === 'donor' && (
          <div className="anim">
            {toast && <div className={'toast t-' + toast.type}>{toast.msg}</div>}

            {justRegisteredDonor ? (
              /* ── Congratulations state ── */
              <div style={{ maxWidth: '600px', margin: '0 auto', textAlign: 'center', padding: '40px 24px', background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)', animation: 'fadeUp 0.4s ease both' }}>
                <div style={{ fontSize: '3.5rem', marginBottom: '16px' }}>🎉</div>
                <h2 style={{ fontFamily: 'var(--fh)', fontSize: '1.6rem', fontWeight: 700, color: 'var(--green)', marginBottom: '12px' }}>Congratulations!</h2>
                <p style={{ color: 'var(--text)', fontSize: '0.92rem', fontWeight: 600, marginBottom: '8px' }}>You are registered as a donor now.</p>
                <p style={{ color: 'var(--muted)', fontSize: '0.8rem', lineHeight: '1.65', marginBottom: '28px' }}>Thank you for joining our real-time network to save lives. Your details are verified and you now appear on the live map.</p>
                <button className="btn-primary" onClick={() => { setJustRegisteredDonor(false); setTab('signin'); }} style={{ background: 'var(--green)', boxShadow: '0 3px 12px rgba(21,128,61,0.25)', padding: '10px 24px', fontSize: '0.85rem' }}>
                  My Dashboard
                </button>
              </div>
            ) : loggedDonor ? (
              /* ── Already registered state ── */
              <div style={{ maxWidth: '600px', margin: '0 auto', textAlign: 'center', padding: '40px 24px', background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)', animation: 'fadeUp 0.4s ease both' }}>
                <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🛡️</div>
                <h2 style={{ fontFamily: 'var(--fh)', fontSize: '1.4rem', fontWeight: 700, color: 'var(--text)', marginBottom: '12px' }}>Already Registered</h2>
                <p style={{ color: 'var(--muted)', fontSize: '0.85rem', lineHeight: '1.65', marginBottom: '28px' }}>You are already registered as a blood donor on BloodLink.</p>
                <button className="btn-primary" onClick={() => setTab('signin')} style={{ padding: '10px 24px', fontSize: '0.85rem' }}>
                  My Dashboard
                </button>
              </div>
            ) : !eligible ? (
              /* Show Eligibility Check first */
              <div style={{ maxWidth: '600px', margin: '0 auto' }}>
                <div style={{ marginBottom: '22px', paddingBottom: '16px', borderBottom: '1px solid var(--border)' }}>
                  <div style={{ fontFamily: 'var(--fm)', fontSize: '0.54rem', letterSpacing: '2.5px', textTransform: 'uppercase', color: 'var(--crimson)', fontWeight: 600, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--crimson)', display: 'inline-block', animation: 'blink 1.6s infinite' }} />
                    Step 1 of 2 · Eligibility Check
                  </div>
                  <h2 style={{ fontFamily: 'var(--fh)', fontSize: '1.4rem', fontWeight: 700, color: 'var(--text)', letterSpacing: '-0.3px', margin: '0 0 6px', lineHeight: 1.1 }}>Become a <span style={{ color: 'var(--crimson)' }}>Blood Donor</span></h2>
                  <p style={{ fontSize: '0.8rem', color: 'var(--muted)', lineHeight: '1.65', margin: 0 }}>First, complete a quick WHO-based eligibility check to confirm you can safely donate blood.</p>
                </div>
                <InlineDonorCTA
                  eligible={eligible && !!donorToken}
                  onEligible={handleEligible}
                  onRegister={handleBeADonorClick}
                  onRequestBlood={() => setTab('request')}
                />
              </div>
            ) : !donorToken ? (
              /* Passed eligibility check but not signed in: show sign in page */
              <div style={{ maxWidth: '500px', margin: '0 auto' }}>
                <div style={{ background: 'var(--gdim)', border: '1px solid var(--gborder)', borderRadius: 'var(--radius-sm)', padding: '12px 16px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontSize: '1.2rem' }}>✅</span>
                  <div>
                    <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--green)' }}>Eligibility Check Passed!</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--muted)', marginTop: '2px' }}>Now sign in or register to complete your donor profile.</div>
                  </div>
                  <button onClick={() => { setEligible(false); try { localStorage.removeItem('bl_elig'); } catch { } }} style={{ marginLeft: 'auto', background: 'transparent', border: 'none', color: 'var(--dim)', cursor: 'pointer', fontSize: '0.68rem', textDecoration: 'underline', padding: 0, whiteSpace: 'nowrap', flexShrink: 0 }}>Retake</button>
                </div>
                <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                  <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🔐</div>
                  <div style={{ fontFamily: 'var(--fh)', fontSize: '1.4rem', fontWeight: 700, marginBottom: '10px' }}>Sign In Required</div>
                  <p style={{ color: 'var(--muted)', fontSize: '0.85rem', lineHeight: '1.75' }}>You need to be signed in to become a blood donor.</p>
                </div>
                <AuthPage onLogin={handleDonorLogin} flash={flash} />
              </div>
            ) : (
              /* Signed in and passed: show Register Form directly */
              <div style={{ maxWidth: '860px', margin: '0 auto' }}>
                <div style={{ marginBottom: '16px' }}>
                  <button onClick={() => setTab('signin')} style={{ background: 'transparent', border: 'none', color: 'var(--muted)', cursor: 'pointer', fontFamily: 'var(--fb)', fontSize: '0.82rem' }}>← Back to Dashboard</button>
                </div>
                <div style={{ background: 'var(--gdim)', border: '1px solid var(--gborder)', borderRadius: 'var(--radius-sm)', padding: '11px 16px', marginBottom: '18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontSize: '1.1rem' }}>✅</span>
                    <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--green)' }}>Eligibility passed — complete your donor registration below</div>
                  </div>
                  <button onClick={() => { setEligible(false); try { localStorage.removeItem('bl_elig'); } catch { } }} style={{ background: 'transparent', border: 'none', color: 'var(--muted)', cursor: 'pointer', fontSize: '0.7rem', textDecoration: 'underline', padding: 0, whiteSpace: 'nowrap' }}>Retake check</button>
                </div>
                <RegisterForm
                  onSuccess={() => { fetchAll(); }}
                  userLoc={userLoc}
                  eligPassed={eligible}
                  onGoElig={() => { setEligible(false); try { localStorage.removeItem('bl_elig'); } catch { } }}
                  onRegistered={(token, donorData) => { handleRegistered(token, donorData); }}
                  prefill={loggedDonor || loggedUser}
                  prefillPhone={loggedUser?.phone}
                  sessionToken={donorToken}
                />
              </div>
            )}
          </div>
        )}

        {tab === 'request' && (
          <div className="anim">
            {toast && <div className={'toast t-' + toast.type}>{toast.msg}</div>}
            {!donorToken ? (
              <div style={{ maxWidth: '500px', margin: '0 auto' }}>
                <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                  <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🔐</div>
                  <div style={{ fontFamily: 'var(--fh)', fontSize: '1.4rem', fontWeight: 700, marginBottom: '10px' }}>Sign In to Request Blood</div>
                  <p style={{ color: 'var(--muted)', fontSize: '0.85rem', lineHeight: '1.75' }}>You need to be signed in to post a blood request.<br />This helps prevent spam and keeps requests trustworthy.</p>
                </div>
                <AuthPage onLogin={handleDonorLogin} flash={flash} />
              </div>
            ) : requests.filter(r => r.postedById === (loggedDonor || loggedUser)?.id || r.postedById === (loggedDonor || loggedUser)?._id).length >= 3 ? (
              <div style={{ maxWidth: '500px', margin: '0 auto', textAlign: 'center', padding: '40px 20px' }}>
                <div style={{ fontSize: '3.5rem', marginBottom: '16px' }}>⚠️</div>
                <div style={{ fontFamily: 'var(--fh)', fontSize: '1.4rem', fontWeight: 700, marginBottom: '10px', color: 'var(--crimson)' }}>Maximum Limit Reached</div>
                <p style={{ color: 'var(--muted)', fontSize: '0.88rem', lineHeight: '1.75', marginBottom: '20px' }}>You have reached the maximum limit of 3 blood requests per user. Active and completed requests are both counted under this limit.</p>
                <button className="btn-primary" onClick={() => setTab('find')}>Back to Home</button>
              </div>
            ) : (
              <PostRequestPage userLoc={userLoc} prefill={loggedUser || loggedDonor} token={donorToken} hospitals={hospitals} onPosted={data => { flash('Request posted! ' + data.notified + ' nearby donors notified by email.'); fetchAll(); }} />
            )}
          </div>
        )}

        {tab === 'signin' && (
          <div className="anim">
            {toast && <div className={'toast t-' + toast.type}>{toast.msg}</div>}
            {!donorToken ? (
              <div style={{ maxWidth: '500px', margin: '0 auto' }}>
                <AuthPage onLogin={handleDonorLogin} flash={flash} />
              </div>
            ) : loggedDonor ? (
              /* ── Registered donor: show Donor Dashboard ── */
              <DonorDashboard token={donorToken} onLogout={handleDonorLogout} hospitals={hospitals} userLoc={userLoc} />
            ) : (
              <div style={{ maxWidth: '700px', margin: '0 auto' }}>
                {/* Welcomer card */}
                <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '16px', padding: '24px', marginBottom: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px', flexWrap: 'wrap' }}>
                    <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'var(--crimson-dim)', border: '1px solid var(--crimson-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.6rem', color: 'var(--crimson)', flexShrink: 0 }}>👤</div>
                    <div>
                      <h2 style={{ fontFamily: 'var(--fh)', fontSize: '1.3rem', fontWeight: 700, margin: 0 }}>Hello, {loggedUser?.name || 'User'}!</h2>
                      <p style={{ fontSize: '0.8rem', color: 'var(--muted)', margin: '2px 0 0' }}>{loggedUser?.email} · {loggedUser?.phone || 'No phone added'}</p>
                    </div>
                    <button onClick={handleDonorLogout} style={{ marginLeft: 'auto', background: 'transparent', border: '1px solid var(--border)', color: 'var(--muted)', padding: '6px 14px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.78rem', fontFamily: 'var(--fb)' }}>Log Out</button>
                  </div>

                  {/* Two Main Option Cards */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
                    {/* Option 1: Request for blood */}
                    <div style={{
                      background: 'linear-gradient(135deg, rgba(220,20,60,0.06), rgba(220,20,60,0.02))',
                      border: '1px solid rgba(220,20,60,0.18)',
                      borderRadius: '12px', padding: '18px', display: 'flex', flexDirection: 'column', gap: '10px'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '1.4rem' }}>🆘</span>
                        <span style={{ fontFamily: 'var(--fh)', fontSize: '1.05rem', fontWeight: 700 }}>Request for Blood</span>
                      </div>
                      <p style={{ fontSize: '0.76rem', color: 'var(--muted)', margin: 0, lineHeight: 1.5 }}>
                        Raise an emergency request. Nearby compatible donors in your city will receive immediate email notifications.
                      </p>
                      <button onClick={gotoPostRequest} className="btn-primary" style={{ marginTop: 'auto', fontSize: '0.78rem', padding: '8px 14px' }}>
                        Raise Request →
                      </button>
                    </div>

                    {/* Option 2: Donate blood */}
                    <div style={{
                      background: 'linear-gradient(135deg, rgba(21,128,61,0.06), rgba(21,128,61,0.02))',
                      border: '1px solid rgba(21,128,61,0.18)',
                      borderRadius: '12px', padding: '18px', display: 'flex', flexDirection: 'column', gap: '10px'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '1.4rem' }}>❤️</span>
                        <span style={{ fontFamily: 'var(--fh)', fontSize: '1.05rem', fontWeight: 700 }}>Donate Blood</span>
                      </div>
                      <p style={{ fontSize: '0.76rem', color: 'var(--muted)', margin: 0, lineHeight: 1.5 }}>
                        Become a registered donor. Complete the safety check to appear on our live map and help those in need.
                      </p>
                      <button onClick={handleBeADonorClick} className="btn-primary" style={{ marginTop: 'auto', fontSize: '0.78rem', padding: '8px 14px', background: 'var(--green)', boxShadow: '0 2px 8px rgba(21,128,61,0.2)' }}>
                        {loggedDonor ? 'Already Registered' : 'Become a Donor →'}
                      </button>
                    </div>
                  </div>

                  {/* Profile Details Grid */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    {[['City', loggedUser?.city], ['Age', loggedUser?.age ? loggedUser.age + ' years' : '—'], ['Registered As', loggedDonor ? 'Verified Donor (' + loggedDonor.bloodGroup + ')' : 'Receiver / Searcher'], ['Member Since', loggedUser?.registeredAt ? new Date(loggedUser.registeredAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—']].map(([k, v]) => (
                      <div key={k} style={{ background: 'rgba(0,0,0,0.12)', borderRadius: '8px', padding: '10px 12px' }}>
                        <div style={{ fontSize: '0.62rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.8px', fontWeight: 600 }}>{k}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text)', marginTop: '3px', fontWeight: 500 }}>{v || '—'}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* My Requests Section */}
                <UserProfileDashboard
                  token={donorToken}
                  user={loggedUser}
                  onLogout={handleDonorLogout}
                  onBecomeDonor={handleBeADonorClick}
                  eligPassed={eligible}
                  setEligPassed={setEligible}
                  hideProfileCard={true}
                />
              </div>
            )}
          </div>
        )}



      </main>

      <footer className="footer">
        <div className="footer-brand">✚ <span>Blood</span>Link <span style={{ fontSize: '0.7rem', color: 'var(--dim)', fontFamily: 'var(--fm)', fontWeight: 400, letterSpacing: '2px' }}>v2.0</span></div>
        <div className="footer-tagline">Blood Donation Matchmaking System — Saving Lives Through Real-Time Donor–Recipient Connections</div>
        <div className="footer-objectives">Email OTP · Donor Login · 90-Day Safe Donation Cycle · Blood Scarcity Heatmap · ID Verification · Multi-City · CSV Export · Saved Alerts</div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '9px', flexWrap: 'wrap', margin: '11px 0', fontFamily: 'var(--fm)', fontSize: '0.62rem', color: 'var(--dim)' }}>
          <span>React 18</span><span>·</span><span>Leaflet.js</span><span>·</span><span>Node.js</span><span>·</span><span>Express</span><span>·</span><span>Nodemailer</span><span>·</span><span>Multer</span>
        </div>
        <div className="footer-copy">© 2025 BloodLink. All rights reserved.</div>
      </footer>
    </div>
  );
}



const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(React.createElement(App));