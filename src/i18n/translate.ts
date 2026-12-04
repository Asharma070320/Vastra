export type Language = 'en' | 'hi';

export const LANGUAGES: { id: Language; label: string }[] = [
  { id: 'en', label: 'English' },
  { id: 'hi', label: 'हिन्दी' },
];

/**
 * Hindi for the words that frame the app: tabs, the More menu and the
 * Settings page. Text not listed here stays in English, so adding a screen
 * is a matter of adding its words, never of changing the screen.
 */
const HINDI: Record<string, string> = {
  Home: 'होम',
  Catalogue: 'कैटलॉग',
  Orders: 'ऑर्डर',
  Inventory: 'स्टॉक',
  More: 'और',
  Customers: 'ग्राहक',
  Suppliers: 'सप्लायर',
  Quotations: 'कोटेशन',
  Purchase: 'खरीद',
  Production: 'उत्पादन',
  Karigars: 'कारीगर',
  Packing: 'पैकिंग',
  Dispatch: 'डिस्पैच',
  Invoices: 'इनवॉइस',
  Returns: 'रिटर्न',
  Accounts: 'खाते',
  Reports: 'रिपोर्ट',
  Employees: 'कर्मचारी',
  Settings: 'सेटिंग्स',
  Subscription: 'सब्सक्रिप्शन',
  Support: 'सहायता',
  'Log out': 'लॉग आउट',
  Language: 'भाषा',
  'Business defaults': 'व्यवसाय सेटिंग',
  'Change MPIN': 'MPIN बदलें',
  'Sync & updates': 'सिंक और अपडेट',
};

export function translate(language: Language, text: string): string {
  return language === 'hi' ? HINDI[text] ?? text : text;
}

/** Whatever was stored, as a language the app knows. */
export function normalizeLanguage(raw: unknown): Language {
  return raw === 'hi' ? 'hi' : 'en';
}
