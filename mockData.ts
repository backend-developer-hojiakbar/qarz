import { LoanStatus, type User, type Loan, type MyIdProfile, type Lawyer } from './types';

export const MOCK_USERS: User[] = [
  { id: 11111111, name: 'Akmal Isroilov', rating: 4.8, verified: true, passportVerified: true, addressVerified: true, password: 'password123', pinfl: '31001851234567', passData: 'AD1234567' },
  { id: 22222222, name: 'Dilnoza Karimova', rating: 4.5, verified: true, passportVerified: true, addressVerified: false, password: 'password123', pinfl: '42503901234567', passData: 'AB7654321' },
  { id: 33333333, name: 'Sardorbek Olimov', rating: 4.9, verified: true, passportVerified: true, addressVerified: true, password: 'password123', pinfl: '30508881234567', passData: 'AC1122334' },
  { id: 44444444, name: 'Anvar Rustamov', rating: 5.0, verified: true, passportVerified: true, addressVerified: true, password: 'password123', pinfl: '31112911234567', passData: 'AD9988776' },
  { id: 55555555, name: 'Zarina Abdullaeva', rating: 4.2, verified: false, passportVerified: false, addressVerified: false, password: 'password123', pinfl: '40101991234567', passData: 'AC5566778' },
  { id: 66666666, name: 'Shohruh Qosimov', rating: 4.7, verified: true, passportVerified: true, addressVerified: true, password: 'password123', pinfl: '31507891234567', passData: 'AC8877665' },
  { id: 77777777, name: 'Kamola Rixsieva', rating: 4.6, verified: true, passportVerified: true, addressVerified: false, password: 'password123', pinfl: '40209931234567', passData: 'AD4433221' },
  { 
    id: 88888888, 
    name: 'Nodirbek Yuldashev', 
    rating: 4.9, 
    verified: true, 
    passportVerified: true, 
    addressVerified: true, 
    password: 'password123', 
    pinfl: '31205951234567',
    passData: 'AC1234567'
  },
];

export const MOCK_LOANS: Loan[] = [
  // Awaiting approval by a specific user
  { id: 1, borrower: MOCK_USERS[1], lender: MOCK_USERS[0], amount: 5000000, currency: 'UZS', term: 6, purpose: "Oilaviy tadbir uchun", status: LoanStatus.AWAITING_APPROVAL, requestDate: '2025-08-15', dueDate: '2026-02-15', events: [{date: '2025-08-15T10:00:00Z', description: 'Taklif yuborildi'}], payments: [], isPublic: false },
  // Awaiting approval from a specific lender
  { id: 2, borrower: MOCK_USERS[0], lender: MOCK_USERS[2], amount: 10000000, currency: 'UZS', term: 12, purpose: "Avtomobil ta'miri", status: LoanStatus.AWAITING_APPROVAL, requestDate: '2025-08-16', dueDate: '2026-08-16', events: [{date: '2025-08-16T11:30:00Z', description: 'Taklif yuborildi'}], payments: [], isPublic: false },
  // Active loan in USD with a witness
  { id: 3, borrower: MOCK_USERS[0], lender: MOCK_USERS[3], amount: 200, currency: 'USD', exchangeRate: 12650.00, term: 3, purpose: "Qisqa muddatli biznes xarajatlari", status: LoanStatus.ACTIVE, requestDate: '2025-07-01', fundingDate: '2025-07-05', dueDate: '2025-10-05', events: [{date: '2025-07-01T14:00:00Z', description: 'Taklif yuborildi'}, {date: '2025-07-05T09:00:00Z', description: 'Shartnoma imzolandi'}, {date: '2025-07-05T09:06:00Z', description: "Shartnoma kuchga kirdi"}], payments: [], borrowerSigned: '2025-07-04T10:00:00Z', lenderSigned: '2025-07-05T09:00:00Z', legalDocument: "Yuridik hujjat matni shu yerda bo'ladi...", isPublic: false, witnesses: [MOCK_USERS[6]] },
  // Declined loan
  { id: 4, borrower: MOCK_USERS[4], lender: MOCK_USERS[0], amount: 1000000, currency: 'UZS', term: 2, purpose: "Maishiy texnika xaridi", status: LoanStatus.DECLINED, requestDate: '2025-08-17', dueDate: '2025-10-17', events: [{date: '2025-08-17T18:00:00Z', description: 'Taklif yuborildi'}, {date: '2025-08-17T19:00:00Z', description: 'Shartnoma rad etildi'}], payments: [], isPublic: false },
  // Overdue loan
  { id: 5, borrower: MOCK_USERS[0], lender: MOCK_USERS[5], amount: 7000000, currency: 'UZS', term: 9, purpose: "Biznesni kengaytirish uchun sarmoya", status: LoanStatus.OVERDUE, requestDate: '2024-11-10', fundingDate: '2024-11-12', dueDate: '2025-08-12', events: [{date: '2024-11-10T08:00:00Z', description: 'Taklif yuborildi'}, {date: '2024-11-12T16:20:00Z', description: 'Shartnoma imzolandi'}, {date: '2024-11-12T16:23:00Z', description: "Shartnoma kuchga kirdi"}], payments: [], borrowerSigned: '2024-11-12T10:00:00Z', lenderSigned: '2024-11-12T16:20:00Z', legalDocument: "OVERDUE LOAN LEGAL DOC...", isPublic: false },
   // Active loan
  { id: 6, borrower: MOCK_USERS[2], lender: MOCK_USERS[0], amount: 3000000, currency: 'UZS', term: 4, purpose: "O'qish kontrakti uchun", status: LoanStatus.ACTIVE, requestDate: '2025-06-20', fundingDate: '2025-06-22', dueDate: '2025-10-22', events: [{date: '2025-06-20T12:00:00Z', description: 'Taklif yuborildi'}, {date: '2025-06-22T13:00:00Z', description: 'Shartnoma imzolandi'}, {date: '2025-06-22T13:06:00Z', description: "Shartnoma kuchga kirdi"}], payments: [], borrowerSigned: '2025-06-22T11:00:00Z', lenderSigned: '2025-06-22T13:00:00Z', isPublic: false },
   // Paid loan
  { id: 7, borrower: MOCK_USERS[1], lender: MOCK_USERS[0], amount: 15000000, currency: 'UZS', term: 24, purpose: "Uy-joy qurilishi uchun", status: LoanStatus.PAID, requestDate: '2023-08-01', fundingDate: '2023-08-05', dueDate: '2025-08-05', events: [{date: '2023-08-01T09:30:00Z', description: 'Taklif yuborildi'}, {date: '2023-08-05T11:00:00Z', description: 'Shartnoma imzolandi'}, {date: '2023-08-05T11:06:00Z', description: "Shartnoma kuchga kirdi"}, {date: '2025-08-04T17:00:00Z', description: "Qarz to'liq qaytarildi"}], payments: [], borrowerSigned: '2023-08-05T10:00:00Z', lenderSigned: '2023-08-05T11:00:00Z', isPublic: false },
  // Awaiting approval from a specific lender
  { id: 8, borrower: MOCK_USERS[4], lender: MOCK_USERS[0], amount: 8000000, currency: 'UZS', term: 18, purpose: "Shaxsiy ehtiyojlar", status: LoanStatus.AWAITING_APPROVAL, requestDate: '2025-08-20', dueDate: '2027-02-20', events: [{date: '2025-08-20T10:00:00Z', description: 'Taklif yuborildi'}], payments: [], evidence: [], isPublic: false },
];

export const MOCK_MYID_PROFILE: MyIdProfile = {
  common_data: {
    first_name: "Nodirbek",
    last_name: "Yuldashev",
    pinfl: "31205951234567",
    birth_date: "1995-05-12"
  },
  doc_data: {
    pass_data: "AC1234567"
  },
  address: {
    permanent_address: "Toshkent shahri, Yunusobod tumani, 19-mavze, 1-uy, 2-xonadon"
  }
};

export const MOCK_LAWYERS: Lawyer[] = [
  {
    id: 1,
    name: 'Javohir Tursunov',
    photoUrl: 'placeholder',
    specialization: 'Qarz undirish masalalari',
    experience: 12,
    successRate: 95,
    description: "Fuqarolik va iqtisodiy nizolar bo'yicha katta tajribaga ega. Qarz undirish bo'yicha murakkab ishlarni muvaffaqiyatli hal qiladi."
  },
  {
    id: 2,
    name: 'Madina Azimova',
    photoUrl: 'placeholder',
    specialization: 'Ijro ishi yuritish',
    experience: 8,
    successRate: 92,
    description: "Sud qarorlarini ijro etish va majburiy ijro byurosi bilan ishlash bo'yicha mutaxassis. Mijozlar huquqlarini samarali himoya qiladi."
  },
  {
    id: 3,
    name: 'Rustam Qodirov',
    photoUrl: 'placeholder',
    specialization: 'Shartnomaviy huquq',
    experience: 15,
    successRate: 98,
    description: "Moliyaviy nizolar va shartnomaviy majburiyatlarni buzish bilan bog'liq ishlarda yuqori malakaga ega. Muzokaralar olib borishda usta."
  },
   {
    id: 4,
    name: 'Sevara Alimova',
    photoUrl: 'placeholder',
    specialization: 'Mediatsiya va nizolarni sudsiz hal qilish',
    experience: 10,
    successRate: 89,
    description: "Tomonlarni kelishtirish va nizolarni sudgacha hal etish bo'yicha mutaxassis. Vaqt va mablag'ni tejashga yordam beradi."
  }
];