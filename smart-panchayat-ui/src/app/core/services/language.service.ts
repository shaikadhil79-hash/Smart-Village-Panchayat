import { Injectable } from '@angular/core';

export type SupportedLanguage = 'en' | 'ta' | 'hi';

export const AVAILABLE_LANGUAGES: Array<{ code: SupportedLanguage; nativeName: string; englishName: string }> = [
  { code: 'ta', nativeName: '\u0ba4\u0bae\u0bbf\u0bb4\u0bcd', englishName: 'Tamil' },
  { code: 'en', nativeName: 'English', englishName: 'English' },
  { code: 'hi', nativeName: '\u0939\u093f\u0928\u094d\u0926\u0940', englishName: 'Hindi' }
];

const TRANSLATIONS: Record<SupportedLanguage, Record<string, string>> = {
  en: {
    'language.chooseTitle': 'Choose Your Language',
    'language.chooseSubtitle': 'Select your preferred language to continue',
    'language.continueLogin': 'Continue to Login',
    'language.continueRegister': 'Continue to Register',
    'language.change': 'Change language',
    'language.english': 'English',
    'language.tamil': 'Tamil',
    'language.hindi': 'Hindi',
    'auth.portalTitle': 'Smart Panchayat Portal',
    'auth.login.button': 'Login',
    'auth.login.phoneOrEmail': 'Phone or Email',
    'auth.login.password': 'Password',
    'auth.login.noAccount': "Don't have an account?",
    'auth.login.failed': 'Login failed',
    'auth.login.missingUser': 'Login response is missing user information.',
    'auth.register.title': 'User Registration',
    'auth.register.button': 'Register',
    'auth.register.haveAccount': 'Already have an account?',
    'auth.register.failed': 'Registration failed',
    'auth.register.success': 'Registered successfully',
    'auth.register.name': 'Name',
    'auth.register.phone': 'Phone',
    'auth.register.email': 'Email',
    'auth.register.password': 'Password',
    'auth.register.state': 'State',
    'auth.register.district': 'District',
    'auth.register.panchayat': 'Panchayat',
    'auth.register.village': 'Village',
    'auth.register.ward': 'Ward',
    'auth.register.switchManual': 'Switch to Manual',
    'auth.register.switchGeo': 'Switch to Geo Location',
    'auth.register.autoDetect': 'Auto Detect Location',
    'auth.register.detectLocation': 'Detect My Location',
    'auth.register.locationCaptured': 'Location captured successfully',
    'auth.register.geoNotSupported': 'Geolocation not supported',
    'auth.register.geoUnavailable': 'Unable to fetch location',
    'auth.register.loadStatesFailed': 'Failed to load states'
  },
  ta: {
    'language.chooseTitle': '\u0b89\u0b99\u0bcd\u0b95\u0bb3\u0bcd \u0bae\u0bca\u0bb4\u0bbf\u0baf\u0bc8 \u0ba4\u0bc7\u0bb0\u0bcd\u0bb5\u0bc1 \u0b9a\u0bc6\u0baf\u0bcd\u0baf\u0bc1\u0b99\u0bcd\u0b95\u0bb3\u0bcd',
    'language.chooseSubtitle': '\u0ba4\u0bca\u0b9f\u0bb0 \u0b89\u0b99\u0bcd\u0b95\u0bb3\u0bc1\u0b95\u0bcd\u0b95\u0bc1 \u0bb5\u0bbf\u0bb0\u0bc1\u0baa\u0bcd\u0baa\u0bae\u0bbe\u0ba9 \u0bae\u0bca\u0bb4\u0bbf\u0baf\u0bc8 \u0ba4\u0bc7\u0bb0\u0bcd\u0bb5\u0bc1 \u0b9a\u0bc6\u0baf\u0bcd\u0baf\u0bc1\u0b99\u0bcd\u0b95\u0bb3\u0bcd',
    'language.continueLogin': '\u0b89\u0bb3\u0bcd\u0ba8\u0bc1\u0bb4\u0bc8\u0bb5\u0bc1 \u0baa\u0b95\u0bcd\u0b95\u0ba4\u0bcd\u0ba4\u0bbf\u0bb1\u0bcd\u0b95\u0bc1 \u0ba4\u0bca\u0b9f\u0bb0\u0bb5\u0bc1\u0bae\u0bcd',
    'language.continueRegister': '\u0baa\u0ba4\u0bbf\u0bb5\u0bc1 \u0baa\u0b95\u0bcd\u0b95\u0ba4\u0bcd\u0ba4\u0bbf\u0bb1\u0bcd\u0b95\u0bc1 \u0ba4\u0bca\u0b9f\u0bb0\u0bb5\u0bc1\u0bae\u0bcd',
    'language.change': '\u0bae\u0bca\u0bb4\u0bbf\u0baf\u0bc8 \u0bae\u0bbe\u0bb1\u0bcd\u0bb1\u0bc1',
    'language.english': '\u0b86\u0b99\u0bcd\u0b95\u0bbf\u0bb2\u0bae\u0bcd',
    'language.tamil': '\u0ba4\u0bae\u0bbf\u0bb4\u0bcd',
    'language.hindi': '\u0bb9\u0bbf\u0ba8\u0bcd\u0ba4\u0bbf',
    'auth.portalTitle': '\u0bb8\u0bcd\u0bae\u0bbe\u0bb0\u0bcd\u0b9f\u0bcd \u0baa\u0b9e\u0bcd\u0b9a\u0bbe\u0baf\u0ba4\u0bcd\u0ba4\u0bc1 \u0ba4\u0bb3\u0bae\u0bcd',
    'auth.login.button': '\u0b89\u0bb3\u0bcd\u0ba8\u0bc1\u0bb4\u0bc8\u0baf',
    'auth.login.phoneOrEmail': '\u0ba4\u0bca\u0bb2\u0bc8\u0baa\u0bc7\u0b9a\u0bbf \u0b85\u0bb2\u0bcd\u0bb2\u0ba4\u0bc1 \u0bae\u0bbf\u0ba9\u0bcd\u0ba9\u0b9e\u0bcd\u0b9a\u0bb2\u0bcd',
    'auth.login.password': '\u0b95\u0b9f\u0bb5\u0bc1\u0b9a\u0bcd\u0b9a\u0bca\u0bb2\u0bcd',
    'auth.login.noAccount': '\u0b95\u0ba3\u0b95\u0bcd\u0b95\u0bc1 \u0b87\u0bb2\u0bcd\u0bb2\u0bc8\u0baf\u0bbe?',
    'auth.login.failed': '\u0b89\u0bb3\u0bcd\u0ba8\u0bc1\u0bb4\u0bc8\u0bb5\u0bc1 \u0ba4\u0bcb\u0bb2\u0bcd\u0bb5\u0bbf',
    'auth.login.missingUser': '\u0b89\u0bb3\u0bcd\u0ba8\u0bc1\u0bb4\u0bc8\u0bb5\u0bc1 \u0baa\u0ba4\u0bbf\u0bb2\u0bbf\u0bb2\u0bcd \u0baa\u0baf\u0ba9\u0bb0\u0bcd \u0ba4\u0b95\u0bb5\u0bb2\u0bcd \u0b87\u0bb2\u0bcd\u0bb2\u0bc8.',
    'auth.register.title': '\u0baa\u0baf\u0ba9\u0bb0\u0bcd \u0baa\u0ba4\u0bbf\u0bb5\u0bc1',
    'auth.register.button': '\u0baa\u0ba4\u0bbf\u0bb5\u0bc1 \u0b9a\u0bc6\u0baf\u0bcd\u0baf',
    'auth.register.haveAccount': '\u0b8f\u0bb1\u0bcd\u0b95\u0ba9\u0bb5\u0bc7 \u0b95\u0ba3\u0b95\u0bcd\u0b95\u0bc1 \u0b89\u0bb3\u0bcd\u0bb3\u0ba4\u0bbe?',
    'auth.register.failed': '\u0baa\u0ba4\u0bbf\u0bb5\u0bc1 \u0ba4\u0bcb\u0bb2\u0bcd\u0bb5\u0bbf',
    'auth.register.success': '\u0baa\u0ba4\u0bbf\u0bb5\u0bc1 \u0bb5\u0bc6\u0bb1\u0bcd\u0bb1\u0bbf\u0b95\u0bb0\u0bae\u0bbe\u0b95 \u0bae\u0bc1\u0b9f\u0bbf\u0ba8\u0bcd\u0ba4\u0ba4\u0bc1',
    'auth.register.name': '\u0baa\u0bc6\u0baf\u0bb0\u0bcd',
    'auth.register.phone': '\u0ba4\u0bca\u0bb2\u0bc8\u0baa\u0bc7\u0b9a\u0bbf',
    'auth.register.email': '\u0bae\u0bbf\u0ba9\u0bcd\u0ba9\u0b9e\u0bcd\u0b9a\u0bb2\u0bcd',
    'auth.register.password': '\u0b95\u0b9f\u0bb5\u0bc1\u0b9a\u0bcd\u0b9a\u0bca\u0bb2\u0bcd',
    'auth.register.state': '\u0bae\u0bbe\u0ba8\u0bbf\u0bb2\u0bae\u0bcd',
    'auth.register.district': '\u0bae\u0bbe\u0bb5\u0b9f\u0bcd\u0b9f\u0bae\u0bcd',
    'auth.register.panchayat': '\u0baa\u0b9e\u0bcd\u0b9a\u0bbe\u0baf\u0ba4\u0bcd\u0ba4\u0bc1',
    'auth.register.village': '\u0b95\u0bbf\u0bb0\u0bbe\u0bae\u0bae\u0bcd',
    'auth.register.ward': '\u0bb5\u0bbe\u0bb0\u0bcd\u0b9f\u0bc1',
    'auth.register.switchManual': '\u0b95\u0bc8\u0bae\u0bc1\u0bb1\u0bc8 \u0bae\u0bc1\u0bb1\u0bc8\u0b95\u0bcd\u0b95\u0bc1 \u0bae\u0bbe\u0bb1\u0bcd\u0bb1\u0bc1',
    'auth.register.switchGeo': '\u0b87\u0bb0\u0bc1\u0baa\u0bcd\u0baa\u0bbf\u0b9f \u0bae\u0bc1\u0bb1\u0bc8\u0b95\u0bcd\u0b95\u0bc1 \u0bae\u0bbe\u0bb1\u0bcd\u0bb1\u0bc1',
    'auth.register.autoDetect': '\u0b87\u0bb0\u0bc1\u0baa\u0bcd\u0baa\u0bbf\u0b9f\u0ba4\u0bcd\u0ba4\u0bc8 \u0ba4\u0bbe\u0ba9\u0bbe\u0b95 \u0b95\u0ba3\u0bcd\u0b9f\u0bb1\u0bbf\u0ba4\u0bb2\u0bcd',
    'auth.register.detectLocation': '\u0b8e\u0ba9\u0bcd \u0b87\u0bb0\u0bc1\u0baa\u0bcd\u0baa\u0bbf\u0b9f\u0ba4\u0bcd\u0ba4\u0bc8 \u0b95\u0ba3\u0bcd\u0b9f\u0bb1\u0bbf',
    'auth.register.locationCaptured': '\u0b87\u0bb0\u0bc1\u0baa\u0bcd\u0baa\u0bbf\u0b9f\u0bae\u0bcd \u0bb5\u0bc6\u0bb1\u0bcd\u0bb1\u0bbf\u0b95\u0bb0\u0bae\u0bbe\u0b95 \u0baa\u0bc6\u0bb1\u0baa\u0bcd\u0baa\u0b9f\u0bcd\u0b9f\u0ba4\u0bc1',
    'auth.register.geoNotSupported': '\u0b87\u0bb0\u0bc1\u0baa\u0bcd\u0baa\u0bbf\u0b9f \u0bb5\u0b9a\u0ba4\u0bbf \u0b86\u0ba4\u0bb0\u0bbf\u0b95\u0bcd\u0b95\u0baa\u0bcd\u0baa\u0b9f\u0bb5\u0bbf\u0bb2\u0bcd\u0bb2\u0bc8',
    'auth.register.geoUnavailable': '\u0b87\u0bb0\u0bc1\u0baa\u0bcd\u0baa\u0bbf\u0b9f\u0ba4\u0bcd\u0ba4\u0bc8 \u0baa\u0bc6\u0bb1 \u0bae\u0bc1\u0b9f\u0bbf\u0baf\u0bb5\u0bbf\u0bb2\u0bcd\u0bb2\u0bc8',
    'auth.register.loadStatesFailed': '\u0bae\u0bbe\u0ba8\u0bbf\u0bb2\u0b99\u0bcd\u0b95\u0bb3\u0bc8 \u0b8f\u0bb1\u0bcd\u0bb1 \u0bae\u0bc1\u0b9f\u0bbf\u0baf\u0bb5\u0bbf\u0bb2\u0bcd\u0bb2\u0bc8'
  },
  hi: {
    'language.chooseTitle': '\u0905\u092a\u0928\u0940 \u092d\u093e\u0937\u093e \u091a\u0941\u0928\u0947\u0902',
    'language.chooseSubtitle': '\u0906\u0917\u0947 \u092c\u0922\u093c\u0928\u0947 \u0915\u0947 \u0932\u093f\u090f \u0905\u092a\u0928\u0940 \u092a\u0938\u0902\u0926\u0940\u0926\u093e \u092d\u093e\u0937\u093e \u091a\u0941\u0928\u0947\u0902',
    'language.continueLogin': '\u0932\u0949\u0917\u093f\u0928 \u092a\u0947\u091c \u092a\u0930 \u091c\u093e\u090f\u0902',
    'language.continueRegister': '\u0930\u091c\u093f\u0938\u094d\u091f\u0930 \u092a\u0947\u091c \u092a\u0930 \u091c\u093e\u090f\u0902',
    'language.change': '\u092d\u093e\u0937\u093e \u092c\u0926\u0932\u0947\u0902',
    'language.english': 'English',
    'language.tamil': '\u0924\u092e\u093f\u0932',
    'language.hindi': '\u0939\u093f\u0928\u094d\u0926\u0940',
    'auth.portalTitle': '\u0938\u094d\u092e\u093e\u0930\u094d\u091f \u092a\u0902\u091a\u093e\u092f\u0924 \u092a\u094b\u0930\u094d\u091f\u0932',
    'auth.login.button': '\u0932\u0949\u0917\u093f\u0928',
    'auth.login.phoneOrEmail': '\u092b\u094b\u0928 \u092f\u093e \u0908\u092e\u0947\u0932',
    'auth.login.password': '\u092a\u093e\u0938\u0935\u0930\u094d\u0921',
    'auth.login.noAccount': '\u0915\u094d\u092f\u093e \u0906\u092a\u0915\u093e \u0905\u0915\u093e\u0909\u0902\u091f \u0928\u0939\u0940\u0902 \u0939\u0948?',
    'auth.login.failed': '\u0932\u0949\u0917\u093f\u0928 \u0935\u093f\u092b\u0932 \u0930\u0939\u093e',
    'auth.login.missingUser': '\u0932\u0949\u0917\u093f\u0928 \u0930\u093f\u0938\u094d\u092a\u0949\u0928\u094d\u0938 \u092e\u0947\u0902 \u092f\u0942\u091c\u0930 \u091c\u093e\u0928\u0915\u093e\u0930\u0940 \u0928\u0939\u0940\u0902 \u0939\u0948\u0964',
    'auth.register.title': '\u092f\u0942\u091c\u0930 \u0930\u091c\u093f\u0938\u094d\u091f\u094d\u0930\u0947\u0936\u0928',
    'auth.register.button': '\u0930\u091c\u093f\u0938\u094d\u091f\u0930',
    'auth.register.haveAccount': '\u0915\u094d\u092f\u093e \u0906\u092a\u0915\u093e \u092a\u0939\u0932\u0947 \u0938\u0947 \u0905\u0915\u093e\u0909\u0902\u091f \u0939\u0948?',
    'auth.register.failed': '\u0930\u091c\u093f\u0938\u094d\u091f\u094d\u0930\u0947\u0936\u0928 \u0935\u093f\u092b\u0932 \u0930\u0939\u093e',
    'auth.register.success': '\u0930\u091c\u093f\u0938\u094d\u091f\u094d\u0930\u0947\u0936\u0928 \u0938\u092b\u0932 \u0930\u0939\u093e',
    'auth.register.name': '\u0928\u093e\u092e',
    'auth.register.phone': '\u092b\u094b\u0928',
    'auth.register.email': '\u0908\u092e\u0947\u0932',
    'auth.register.password': '\u092a\u093e\u0938\u0935\u0930\u094d\u0921',
    'auth.register.state': '\u0930\u093e\u091c\u094d\u092f',
    'auth.register.district': '\u091c\u093f\u0932\u093e',
    'auth.register.panchayat': '\u092a\u0902\u091a\u093e\u092f\u0924',
    'auth.register.village': '\u0917\u093e\u0901\u0935',
    'auth.register.ward': '\u0935\u093e\u0930\u094d\u0921',
    'auth.register.switchManual': '\u092e\u0948\u0928\u0941\u0905\u0932 \u092e\u094b\u0921 \u092a\u0930 \u091c\u093e\u090f\u0902',
    'auth.register.switchGeo': '\u091c\u093f\u0913 \u0932\u094b\u0915\u0947\u0936\u0928 \u092e\u094b\u0921 \u092a\u0930 \u091c\u093e\u090f\u0902',
    'auth.register.autoDetect': '\u0932\u094b\u0915\u0947\u0936\u0928 \u0915\u094b \u0938\u094d\u0935\u0924\u0903 \u092a\u0939\u091a\u093e\u0928\u0947\u0902',
    'auth.register.detectLocation': '\u092e\u0947\u0930\u0940 \u0932\u094b\u0915\u0947\u0936\u0928 \u092a\u0924\u093e \u0915\u0930\u0947\u0902',
    'auth.register.locationCaptured': '\u0932\u094b\u0915\u0947\u0936\u0928 \u0938\u092b\u0932\u0924\u093e\u092a\u0942\u0930\u094d\u0935\u0915 \u0938\u0947 \u0938\u0947\u0935 \u0939\u094b \u0917\u0908',
    'auth.register.geoNotSupported': '\u091c\u093f\u0913\u0932\u094b\u0915\u0947\u0936\u0928 \u0938\u092a\u094b\u0930\u094d\u091f \u0928\u0939\u0940\u0902 \u0939\u0948',
    'auth.register.geoUnavailable': '\u0932\u094b\u0915\u0947\u0936\u0928 \u0928\u0939\u0940\u0902 \u092e\u093f\u0932 \u0938\u0915\u0940',
    'auth.register.loadStatesFailed': '\u0930\u093e\u091c\u094d\u092f \u0932\u094b\u0921 \u0928\u0939\u0940\u0902 \u0939\u094b \u0938\u0915\u0947'
  }
};

@Injectable({
  providedIn: 'root'
})
export class LanguageService {
  private readonly storageKey = 'language';

  get currentLanguage(): SupportedLanguage {
    const stored = localStorage.getItem(this.storageKey);
    if (stored === 'ta' || stored === 'hi') {
      return stored;
    }
    return 'en';
  }

  hasSelectedLanguage(): boolean {
    return localStorage.getItem(this.storageKey) !== null;
  }

  setLanguage(language: SupportedLanguage): void {
    localStorage.setItem(this.storageKey, language);
  }

  text(key: string): string {
    const primary = this.currentLanguage;
    const secondary: SupportedLanguage = primary === 'en' ? 'ta' : 'en';
    const primaryText = TRANSLATIONS[primary][key] ?? key;
    const secondaryText = TRANSLATIONS[secondary][key] ?? key;
    return `${primaryText} / ${secondaryText}`;
  }
}
