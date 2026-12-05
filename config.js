/**
 * ============================================================================
 * ZION GLOBAL WORSHIP CENTRE (ZGWC) — KINGDOM PURPOSE
 * ZERO-BUILD CENTRAL CONFIGURATION
 * Edit fees, dates, contact info, or Google Form/Sheet URLs anytime here.
 * ============================================================================
 */
window.PROGRAM_CONFIG = {
  churchShortName: 'ZGWC',
  churchFullName: 'Zion Global Worship Centre',
  programTitle: 'Church Media Training Program',
  brandTheme: 'KINGDOM PURPOSE',

  // Easily update fees anytime here:
  registrationFee: 0,
  monthlyFee: 500,
  currencySymbol: '₹',
  feeNote: 'Introductory batch rate • Subject to future program updates',

  // Schedule & Launch:
  startDateDisplay: 'Saturday, 12 December 2026',
  startDateISO: '2026-12-12T15:00:00+05:30',
  recurringDay: 'Every Saturday',
  recurringTime: '3:00 PM onwards (IST)',
  formatLabel: 'Offline In-Person + Live on Zoom',

  // Eligibility & Gear:
  minAge: 16,
  branches: ['Panipat', 'Karnal', 'Delhi', 'Other'],

  // Contact & Community:
  enquiries: {
    phoneDisplay: '+91 9996733689',
    phoneHref: 'tel:+919996733689',
    whatsappNumber: '919996733689',
    email: 'wilsonkujur123@outlook.com',
  },
  whatsappCommunityUrl: 'https://chat.whatsapp.com/IYgrGMrAFKeAPqrwRr8QyO',

  // Google Form & Google Sheets Integration:
  // 1. After deploying `google-scripts/website-sheet-webhook.gs`, paste Web App URL here:
  googleSheetWebhookUrl: 'https://script.google.com/macros/s/AKfycbw6zKTc0BiKX9bHnkWcni0etGJjEmqS0ZD4iSDq3sNZ4o9rQtwUY5fntP2ZLWVUOaKW/exec',
  // 2. After running `google-scripts/create-google-form.gs`, paste Public Form URL here:
  googleFormUrl: '',
};
