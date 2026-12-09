export const CATEGORIES = [
  'ID Cards & Documents',
  'Electronics & Accessories',
  'Wallets & Bags',
  'Water Bottles & Tiffins',
  'Books & Stationery',
  'Keys',
  'Other',
];

export const LOCATIONS = [
  'Main Library',
  'Canteen / Food Court',
  'CSE / AI-DS Block',
  'Mechanical Block',
  'Auditorium',
  'Sports Complex',
  'Admin Block',
];

export const COLOURS = [
  { name: 'Black', hex: '#1e293b' },
  { name: 'White', hex: '#f8fafc', border: true },
  { name: 'Blue', hex: '#2563eb' },
  { name: 'Navy', hex: '#1e3a8a' },
  { name: 'Red', hex: '#dc2626' },
  { name: 'Green', hex: '#16a34a' },
  { name: 'Silver', hex: '#94a3b8' },
  { name: 'Brown', hex: '#92400e' },
  { name: 'Yellow', hex: '#eab308' },
  { name: 'Purple', hex: '#9333ea' },
  { name: 'Orange', hex: '#ea580c' },
  { name: 'Multicolour', hex: 'linear-gradient(135deg, #6366f1, #ec4899, #10b981)' },
];

export const DEPARTMENTS = [
  'Computer Science & Engineering',
  'AI & Data Science',
  'Electronics & Communication',
  'Mechanical Engineering',
  'Civil Engineering',
  'Information Science',
  'Campus Administration',
];

export const STATUS_STYLES = {
  Open: 'bg-slate-100 text-slate-700 border-slate-200',
  'Potential Match': 'bg-amber-50 text-amber-700 border-amber-200',
  'Claim Pending': 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Recovered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

export const DEMO_USERS = {
  Student: {
    uid: 'demo-student-01',
    fullName: 'Aarav Sharma',
    collegeId: '1BM25AD001',
    email: 'aarav.ad25@campus.edu',
    department: 'AI & Data Science',
    role: 'Student',
  },
  Faculty: {
    uid: 'demo-faculty-01',
    fullName: 'Dr. Meera Nair',
    collegeId: 'FAC-CSE-014',
    email: 'meera.nair@campus.edu',
    department: 'Computer Science & Engineering',
    role: 'Faculty',
  },
  Admin: {
    uid: 'demo-admin-01',
    fullName: 'Rajesh Kulkarni',
    collegeId: 'ADM-SEC-002',
    email: 'security.admin@campus.edu',
    department: 'Campus Administration',
    role: 'Admin',
  },
};
