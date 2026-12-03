// Swasth Sakhi: Multilingual Support Across Indian Languages
// Combines instant offline UI translations for major scripts + Google Translate Web Bridge
// for full-document translation across India's scheduled languages.

export const INDIAN_LANGUAGES = [
  { code: 'en', native: 'English', english: 'English' },
  { code: 'hi', native: 'हिन्दी', english: 'Hindi' },
  { code: 'bn', native: 'বাংলা', english: 'Bengali' },
  { code: 'te', native: 'తెలుగు', english: 'Telugu' },
  { code: 'mr', native: 'मराठी', english: 'Marathi' },
  { code: 'ta', native: 'தமிழ்', english: 'Tamil' },
  { code: 'gu', native: 'ગુજરાતી', english: 'Gujarati' },
  { code: 'kn', native: 'ಕನ್ನಡ', english: 'Kannada' },
  { code: 'ml', native: 'മലയാളം', english: 'Malayalam' },
  { code: 'pa', native: 'ਪੰਜਾਬੀ', english: 'Punjabi' },
  { code: 'or', native: 'ଓଡ଼ିଆ', english: 'Odia' },
  { code: 'as', native: 'অসমীয়া', english: 'Assamese' },
  { code: 'ur', native: 'اردو', english: 'Urdu' },
  { code: 'mai', native: 'मैथिली', english: 'Maithili' },
  { code: 'ne', native: 'नेपाली', english: 'Nepali' },
  { code: 'kok', native: 'कोंकणी', english: 'Konkani' },
  { code: 'sd', native: 'सिन्धी / سنڌي', english: 'Sindhi' },
  { code: 'doi', native: 'डोगरी', english: 'Dogri' },
  { code: 'mni', native: 'মৈতৈলোন্', english: 'Manipuri' },
  { code: 'sat', native: 'ᱥᱟᱱᱛᱟᱲᱤ', english: 'Santali' },
  { code: 'ks', native: 'कॉशुर / کٲشُر', english: 'Kashmiri' },
  { code: 'sa', native: 'संस्कृतम्', english: 'Sanskrit' }
];

const UI_STRINGS = {
  en: {
    appTagline: 'India Women’s Preventive Health & Care Plan',
    safetyNotice: 'For health awareness only. Not a medical diagnosis or prescription.',
    navPlan: 'Dashboard',
    navChecklist: 'Schedule',
    navVault: 'Scan Report / Rx',
    navAnalyzer: 'Lab Check',
    navStats: 'Data & Gap',
    navProfiles: 'Family',
    langBtn: 'अ/A'
  },
  hi: {
    appTagline: 'भारतीय महिलाओं का स्वास्थ्य व जांच प्लान',
    safetyNotice: 'केवल स्वास्थ्य जागरूकता के लिए। यह डॉक्टरी सलाह या इलाज नहीं है।',
    navPlan: 'डैशबोर्ड',
    navChecklist: 'शेड्यूल',
    navVault: 'रिपोर्ट व पर्ची',
    navAnalyzer: 'रिपोर्ट समझें',
    navStats: 'आंकड़े',
    navProfiles: 'परिवार',
    langBtn: 'हिन्दी'
  },
  bn: {
    appTagline: 'ভারতীয় নারীদের স্বাস্থ্য ও স্ক্রিনিং প্ল্যান',
    safetyNotice: 'স্বাস্থ্য সচেতনতার জন্য। এটি ডাক্তারি পরামর্শ নয়।',
    navPlan: 'হেলথ প্ল্যান',
    navChecklist: 'চেকলিস্ট',
    navVault: 'রিপোর্ট স্ক্যান',
    navAnalyzer: 'রিপোর্ট বুঝুন',
    navStats: 'তথ্য ও পরিসংখ্যান',
    navProfiles: 'পরিবার',
    langBtn: 'বাংলা'
  },
  te: {
    appTagline: 'భారతీయ మహిళల ఆరోగ్య & స్క్రీనింగ్ ప్లాన్',
    safetyNotice: 'ఆరోగ్య అవగాహన కోసం మాత్రమే. ఇది వైద్య నిర్ధారణ కాదు.',
    navPlan: 'హెల్త్ ప్లాన్',
    navChecklist: 'చెక్‌లిస్ట్',
    navVault: 'రిపోర్ట్ స్కాన్',
    navAnalyzer: 'రిపోర్ట్ విశ్లేషణ',
    navStats: 'గణాంకాలు',
    navProfiles: 'కుటుంబం',
    langBtn: 'తెలుగు'
  },
  mr: {
    appTagline: 'भारतीय महिलांसाठी आरोग्य व तपासणी प्लॅन',
    safetyNotice: 'केवळ आरोग्य जनजागृतीसाठी. हा वैद्यकीय सल्ला नाही.',
    navPlan: 'हेल्थ प्लॅन',
    navChecklist: 'चेकलिस्ट',
    navVault: 'रिपोर्ट स्कॅन',
    navAnalyzer: 'रिपोर्ट समजून घ्या',
    navStats: 'आकडेवारी',
    navProfiles: 'कुटुंब',
    langBtn: 'मराठी'
  },
  ta: {
    appTagline: 'இந்திய பெண்களுக்கான ஆரோக்கிய பரிசோதனை திட்டம்',
    safetyNotice: 'விழிப்புணர்வு வழிகாட்டி மட்டுமே. மருத்துவ ஆலோசனை அல்ல.',
    navPlan: 'நலத் திட்டம்',
    navChecklist: 'பட்டியல்',
    navVault: 'ரிப்போர்ட் ஸ்கேன்',
    navAnalyzer: 'ரிப்போர்ட்',
    navStats: 'புள்ளிவிவரம்',
    navProfiles: 'குடும்பம்',
    langBtn: 'தமிழ்'
  },
  gu: {
    appTagline: 'ભારતીય મહિલાઓ માટે આરોગ્ય અને તપાસ પ્લાન',
    safetyNotice: 'માત્ર આરોગ્ય જાગૃતિ માટે. આ તબીબી સલાહ નથી.',
    navPlan: 'હેલ્થ પ્લાન',
    navChecklist: 'ચેકલિસ્ટ',
    navVault: 'રિપોર્ટ સ્કેન',
    navAnalyzer: 'રિપોર્ટ સમજો',
    navStats: 'આંકડા',
    navProfiles: 'પરિવાર',
    langBtn: 'ગુજરાતી'
  },
  kn: {
    appTagline: 'ಭಾರತೀಯ ಮಹಿಳೆಯರ ಆರೋಗ್ಯ ತಪಾಸಣಾ ಯೋಜನೆ',
    safetyNotice: 'ಆರೋಗ್ಯ ಜಾಗೃತಿಗಾಗಿ ಮಾತ್ರ. ಇದು ವೈದ್ಯಕೀಯ ಸಲಹೆಯಲ್ಲ.',
    navPlan: 'ಆರೋಗ್ಯ ಯೋಜನೆ',
    navChecklist: 'ಪಟ್ಟಿ',
    navVault: 'ವರದಿ ಸ್ಕ್ಯಾನ್',
    navAnalyzer: 'ವರದಿ ತಿಳಿಯಿರಿ',
    navStats: 'ಅಂಕಿಅಂಶ',
    navProfiles: 'ಕುಟುಂಬ',
    langBtn: 'ಕನ್ನಡ'
  },
  ml: {
    appTagline: 'ഇന്ത്യൻ സ്ത്രീകൾക്കായുള്ള ആരോഗ്യ പരിശോധനാ പ്ലാൻ',
    safetyNotice: 'ആരോഗ്യ അവബോധത്തിന് മാത്രം. ഇത് വൈദ്യോപദേശമല്ല.',
    navPlan: 'ഹെൽത്ത് പ്ലാൻ',
    navChecklist: 'ചെക്ക്‌ലിസ്റ്റ്',
    navVault: 'റിപ്പോർട്ട് സ്കാൻ',
    navAnalyzer: 'റിപ്പോർട്ട്',
    navStats: 'കണക്കുകൾ',
    navProfiles: 'കുടുംബം',
    langBtn: 'മലയാളം'
  },
  pa: {
    appTagline: 'ਭਾਰਤੀ ਮਹਿਲਾਵਾਂ ਲਈ ਸਿਹਤ ਅਤੇ ਜਾਂਚ ਪਲਾਨ',
    safetyNotice: 'ਸਿਰਫ਼ ਸਿਹਤ ਜਾਗਰੂਕਤਾ ਲਈ। ਇਹ ਡਾਕਟਰੀ ਸਲਾਹ ਨਹੀਂ ਹੈ।',
    navPlan: 'ਹੈਲਥ ਪਲਾਨ',
    navChecklist: 'ਚੈੱਕਲਿਸਟ',
    navVault: 'ਰਿਪੋਰਟ ਸਕੈਨ',
    navAnalyzer: 'ਰਿਪੋਰਟ ਸਮਝੋ',
    navStats: 'ਅੰਕੜੇ',
    navProfiles: 'ਪਰਿਵਾਰ',
    langBtn: 'ਪੰਜਾਬੀ'
  }
};

export function tUI(langCode, key) {
  const dict = UI_STRINGS[langCode] || UI_STRINGS.en;
  return dict[key] || UI_STRINGS.en[key] || key;
}

let translateScriptLoaded = false;
let pendingTargetLang = 'en';
let comboPollTimer = null;
let retranslateDebounceTimer = null;

function triggerTranslateCombo(target, forceDispatch = false) {
  const combo = document.querySelector('#google_translate_element select.goog-te-combo');
  if (!combo) return false;
  if (combo.value !== target || forceDispatch) {
    combo.value = target;
    combo.dispatchEvent(new Event('change', { bubbles: true }));
  }
  return true;
}

function waitAndTriggerCombo(target, forceDispatch = false) {
  clearInterval(comboPollTimer);
  if (triggerTranslateCombo(target, forceDispatch)) return;

  let attempts = 0;
  comboPollTimer = setInterval(() => {
    attempts += 1;
    if (pendingTargetLang === 'en' || attempts > 50) {
      clearInterval(comboPollTimer);
      comboPollTimer = null;
      return;
    }
    if (triggerTranslateCombo(pendingTargetLang, true)) {
      clearInterval(comboPollTimer);
      comboPollTimer = null;
    }
  }, 120);
}

function ensureGoogleTranslateLoaded() {
  if (typeof document === 'undefined' || translateScriptLoaded) return;
  translateScriptLoaded = true;
  window.googleTranslateElementInit = function () {
    if (window.google && window.google.translate && window.google.translate.TranslateElement) {
      new window.google.translate.TranslateElement(
        {
          pageLanguage: 'en',
          includedLanguages: 'en,hi,bn,te,mr,ta,ur,gu,kn,or,ml,pa,as,mai,ne,sd,kok,doi,mni,sat,ks,sa',
          autoDisplay: false
        },
        'google_translate_element'
      );
      if (pendingTargetLang && pendingTargetLang !== 'en') {
        waitAndTriggerCombo(pendingTargetLang, true);
      }
    }
  };
  const s = document.createElement('script');
  s.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
  s.async = true;
  s.defer = true;
  s.onerror = () => {
    translateScriptLoaded = false;
  };
  document.head.appendChild(s);
}

export function applyLanguagePreference(langCode, { forceRetranslate = false } = {}) {
  if (typeof document === 'undefined') return;
  const target = langCode || 'en';
  pendingTargetLang = target;
  document.documentElement.lang = target;

  try {
    if (target === 'en') {
      clearInterval(comboPollTimer);
      clearTimeout(retranslateDebounceTimer);
      document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; SameSite=Lax';
      document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=${window.location.hostname}; SameSite=Lax`;
      const combo = document.querySelector('#google_translate_element select.goog-te-combo');
      const isTranslatedDom =
        document.documentElement.classList.contains('translated-ltr') ||
        document.documentElement.classList.contains('translated-rtl') ||
        Boolean(combo && combo.value && combo.value !== 'en');
      if (isTranslatedDom) {
        if (combo) {
          combo.value = 'en';
          combo.dispatchEvent(new Event('change', { bubbles: true }));
        }
        window.location.reload();
        return;
      }
    } else {
      const encoded = encodeURIComponent(target);
      document.cookie = `googtrans=/en/${encoded}; path=/; SameSite=Lax`;
      ensureGoogleTranslateLoaded();
      if (forceRetranslate) {
        clearTimeout(retranslateDebounceTimer);
        retranslateDebounceTimer = setTimeout(() => {
          if (pendingTargetLang !== 'en') {
            waitAndTriggerCombo(pendingTargetLang, true);
          }
        }, 90);
      } else {
        waitAndTriggerCombo(target, true);
      }
    }
  } catch (_) {}
}
