export const LANGUAGES = [
  { code: "en", label: "English", native: "English" },
  { code: "hi", label: "Hindi", native: "हिन्दी" },
  { code: "bn", label: "Bengali", native: "বাংলা" },
  { code: "ta", label: "Tamil", native: "தமிழ்" },
  { code: "te", label: "Telugu", native: "తెలుగు" },
  { code: "mr", label: "Marathi", native: "मराठी" },
] as const;

export type LangCode = typeof LANGUAGES[number]["code"];

export const SPEECH_LOCALE: Record<LangCode, string> = {
  en: "en-IN",
  hi: "hi-IN",
  bn: "bn-IN",
  ta: "ta-IN",
  te: "te-IN",
  mr: "mr-IN",
};

export const UI_STRINGS: Record<LangCode, {
  title: string;
  subtitle: string;
  placeholder: string;
  disclaimer: string;
  sources: string;
  listen: string;
  stopListening: string;
  categories: { id: string; label: string }[];
  suggestions: string[];
  voiceUnsupported: string;
  onboarding: {
    intro: string;
    askAge: string;
    askProfession: string;
    confirm: string;
    skip: string;
    edit: string;
    ageGroups: { id: string; label: string }[];
    professions: { id: string; label: string }[];
    summary: (age: string, prof: string) => string;
  };
  fallback: string;
}> = {
  en: {
    title: "National Scheme Eligibility Assistant",
    subtitle: "Inquire about Indian Government schemes like PM-KISAN, Ayushman Bharat, PMAY, Mudra Loans, or upload official documents.",
    placeholder: "Type your query about government schemes (e.g. PM-KISAN eligibility)…",
    disclaimer: "Samvaad AI is a Government Scheme Helper. Always verify final eligibility on official portals (india.gov.in / mygov.in).",
    sources: "Official Scheme Sources",
    listen: "Listen (Read Aloud)",
    stopListening: "Stop Audio",
    categories: [
      { id: "all", label: "All Schemes" },
      { id: "farmer", label: "🌾 Farmers (किसान)" },
      { id: "health", label: "🏥 Health (स्वास्थ्य)" },
      { id: "women", label: "👩 Women & Child (महिला)" },
      { id: "business", label: "💼 Loans & Business (ऋण)" },
      { id: "housing", label: "🏠 Housing (आवास)" },
      { id: "pension", label: "👴 Pension (पेंशन)" },
    ],
    suggestions: [
      "What is PM-KISAN and who is eligible?",
      "How do I apply for Ayushman Bharat Card?",
      "What are the benefits of Sukanya Samriddhi Yojana?",
      "How to get a Mudra Business Loan up to 10 Lakhs?",
    ],
    voiceUnsupported: "Voice input not supported in this browser",
    onboarding: {
      intro: "Namaste! 🙏 Welcome to Samvaad AI. To suggest the most accurate scheme benefits for you, please share your details.",
      askAge: "Which age group do you belong to?",
      askProfession: "What is your primary category/occupation?",
      confirm: "Proceed to Schemes",
      skip: "Skip Profile Setup",
      edit: "Edit Profile",
      ageGroups: [
        { id: "below-18", label: "Below 18 (Student / Minor)" },
        { id: "18-25", label: "18 – 25 (Youth / Student)" },
        { id: "26-40", label: "26 – 40 (Adult / Worker)" },
        { id: "41-60", label: "41 – 60 (Mid-career / Farmer)" },
        { id: "60-plus", label: "60+ (Senior Citizen)" },
      ],
      professions: [
        { id: "farmer", label: "Farmer / Agriculture Worker" },
        { id: "student", label: "Student / Job Seeker" },
        { id: "small-business", label: "Small Business / Artisan" },
        { id: "employed", label: "Salaried / Worker" },
        { id: "unemployed", label: "Unemployed / Homemaker" },
      ],
      summary: (age, prof) => `Targeting schemes for: **${age}** • **${prof}**`,
    },
    fallback: "Unable to reach online AI service. Displaying verified local government scheme details.",
  },
  hi: {
    title: "राष्ट्रीय योजना पात्रता सहायक",
    subtitle: "PM-KISAN, आयुष्मान भारत, PMAY, मुद्रा लोन जैसी सरकारी योजनाओं के बारे में पूछें या अपने आधिकारिक दस्तावेज़ अपलोड करें।",
    placeholder: "सरकारी योजना (जैसे: पीएम-किसान पात्रता) के बारे में लिखें…",
    disclaimer: "संवाद AI एक सरकारी योजना सहायक है। अंतिम पात्रता आधिकारिक पोर्टल (india.gov.in) पर सत्यापित करें।",
    sources: "आधिकारिक योजना स्रोत",
    listen: "सुनें (बोलकर सुनाएं)",
    stopListening: "आवाज बंद करें",
    categories: [
      { id: "all", label: "सभी योजनाएं" },
      { id: "farmer", label: "🌾 किसान योजनाएं" },
      { id: "health", label: "🏥 स्वास्थ्य सुरक्षा" },
      { id: "women", label: "👩 महिला एवं बाल विकास" },
      { id: "business", label: "💼 लोन एवं स्वरोजगार" },
      { id: "housing", label: "🏠 आवास योजनाएं" },
      { id: "pension", label: "👴 पेंशन सुरक्षा" },
    ],
    suggestions: [
      "PM-KISAN योजना क्या है और पात्रता शर्तें क्या हैं?",
      "आयुष्मान भारत कार्ड कैसे बनवाएं?",
      "सुकन्या समृद्धि योजना के लाभ और ब्याज दर क्या हैं?",
      "मुद्रा योजना के तहत 10 लाख तक लोन कैसे मिलेगा?",
    ],
    voiceUnsupported: "इस ब्राउज़र में वॉइस इनपुट समर्थित नहीं है",
    onboarding: {
      intro: "नमस्ते! 🙏 संवाद AI में आपका स्वागत है। आपके लिए सबसे सटीक सरकारी योजनाएं खोजने के लिए कृपया अपनी जानकारी चुनें।",
      askAge: "आप किस आयु वर्ग में आते हैं?",
      askProfession: "आपकी प्राथमिक श्रेणी/व्यवसाय क्या है?",
      confirm: "योजनाएं देखें",
      skip: "छोड़ें",
      edit: "विवरण बदलें",
      ageGroups: [
        { id: "below-18", label: "18 से कम (छात्र / नाबालिग)" },
        { id: "18-25", label: "18 – 25 (युवा / विद्यार्थी)" },
        { id: "26-40", label: "26 – 40 (वयस्क / श्रमिक)" },
        { id: "41-60", label: "41 – 60 (किसान / नौकरीपेशा)" },
        { id: "60-plus", label: "60+ (वरिष्ठ नागरिक)" },
      ],
      professions: [
        { id: "farmer", label: "किसान / कृषि श्रमिक" },
        { id: "student", label: "विद्यार्थी / अभ्यर्थी" },
        { id: "small-business", label: "छोटा व्यवसायी / कारीगर" },
        { id: "employed", label: "कर्मचारी / मजदूर" },
        { id: "unemployed", label: "बेरोजगार / गृहणी" },
      ],
      summary: (age, prof) => `योजनाएं दिखाई जा रही हैं: **${age}** • **${prof}**`,
    },
    fallback: "ऑनलाइन सेवा उपलब्ध न होने पर स्थानीय सरकारी योजना डेटा दिखाया गया है।",
  },
  bn: {
    title: "জাতীয় প্রকল্প যোগ্যতা সহায়ক",
    subtitle: "PM-KISAN, আয়ুষ্মান ভারত, PMAY, মুদ্রা ঋণ ইত্যাদি সরকারি প্রকল্প সম্পর্কে জানুন।",
    placeholder: "সরকারি প্রকল্প (যেমন: পিএম-কিসান যোগ্যতা) সম্পর্কে লিখুন…",
    disclaimer: "সংবাদ AI একটি সরকারি প্রকল্প সহকারী। চূড়ান্ত যোগ্যতা সরকারি পোর্টালে যাচাই করুন।",
    sources: "সরকারি প্রকল্পের উৎস",
    listen: "শুনুন (অডিও বলুন)",
    stopListening: "অডিও বন্ধ করুন",
    categories: [
      { id: "all", label: "সব প্রকল্প" },
      { id: "farmer", label: "🌾 কৃষক প্রকল্প" },
      { id: "health", label: "🏥 স্বাস্থ্য সেবা" },
      { id: "women", label: "👩 মহিলা ও শিশু" },
      { id: "business", label: "💼 ঋণ ও ব্যবসা" },
      { id: "housing", label: "🏠 আবাসন" },
      { id: "pension", label: "👴 পেনশন" },
    ],
    suggestions: [
      "PM-KISAN কী এবং কারা এই সুবিধার যোগ্য?",
      "আয়ুষ্মান ভারত কার্ড কীভাবে পাবেন?",
      "সুকন্যা সমৃদ্ধি যোজনার নিয়ম ও সুবিধা কী?",
      "মুদ্রা ঋণের জন্য কীভাবে আবেদন করবেন?",
    ],
    voiceUnsupported: "এই ব্রাউজারে ভয়েস ইনপুট সমর্থিত নয়",
    onboarding: {
      intro: "নমস্কার! 🙏 সংবাদ AI-তে স্বাগতম। আপনার জন্য উপযুক্ত সরকারি প্রকল্প খুঁজে পেতে কিছু তথ্য দিন।",
      askAge: "আপনার বয়স কত?",
      askProfession: "আপনার পেশা বা বিভাগ কী?",
      confirm: "এগিয়ে যান",
      skip: "এড়িয়ে যান",
      edit: "পরিবর্তন করুন",
      ageGroups: [
        { id: "below-18", label: "১৮-এর নিচে (ছাত্র)" },
        { id: "18-25", label: "১৮ – ২৫ (যুবক)" },
        { id: "26-40", label: "২৬ – ৪০ (প্রাপ্তবয়স্ক)" },
        { id: "41-60", label: "৪১ – ৬০ (কৃষক/কর্মী)" },
        { id: "60-plus", label: "৬০+ (প্রবীণ নাগরিক)" },
      ],
      professions: [
        { id: "farmer", label: "কৃষক / কৃষি শ্রমিক" },
        { id: "student", label: "ছাত্র / চাকরিপ্রার্থী" },
        { id: "small-business", label: "ক্ষুদ্র ব্যবসায়ী / কারিগর" },
        { id: "employed", label: "কর্মচারী / শ্রমিক" },
        { id: "unemployed", label: "গৃহিণী / বেকার" },
      ],
      summary: (age, prof) => `প্রকল্প: **${age}** • **${prof}**`,
    },
    fallback: "অনলাইন পরিষেবা উপলব্ধ না থাকায় স্থানীয় প্রকল্প তথ্য প্রদর্শন করা হচ্ছে।",
  },
  ta: {
    title: "தேசிய அரசு திட்டத் தகுதி உதவி",
    subtitle: "PM-KISAN, ஆயுஷ்மான் பாரத், PMAY, முத்ரா கடன் போன்ற இந்திய அரசு திட்டங்களைப் பற்றி கேளுங்கள்.",
    placeholder: "அரசு திட்டங்கள் பற்றி தட்டச்சு செய்யவும்…",
    disclaimer: "சம்வாத் AI ஒரு அரசு திட்ட உதவி கருவி. அதிகாரப்பூர்வ தளங்களில் (india.gov.in) சரிபார்க்கவும்.",
    sources: "அதிகாரப்பூர்வ ஆதாரங்கள்",
    listen: "கேளுங்கள் (ஒலி வடிவில்)",
    stopListening: "ஒலியை நிறுத்து",
    categories: [
      { id: "all", label: "அனைத்து திட்டங்கள்" },
      { id: "farmer", label: "🌾 விவசாயிகள்" },
      { id: "health", label: "🏥 சுகாதாரம்" },
      { id: "women", label: "👩 மகளிர் பாதுகாப்பு" },
      { id: "business", label: "💼 கடன் உதவி" },
      { id: "housing", label: "🏠 வீட்டு வசதி" },
      { id: "pension", label: "👴 ஓய்வூதியம்" },
    ],
    suggestions: [
      "PM-KISAN திட்டம் என்றால் என்ன, யார் தகுதியானவர்?",
      "ஆயுஷ்மான் பாரத் கார்டு பெறுவது எப்படி?",
      "சுகன்யா சம்ருத்தி யோஜனா நன்மைகள் என்ன?",
      "முத்ரா கடன் பெறுவது எப்படி?",
    ],
    voiceUnsupported: "இந்த உலாவியில் குரல் உள்ளீடு ஆதரிக்கப்படவில்லை",
    onboarding: {
      intro: "வணக்கம்! 🙏 சம்வாத் AI-க்கு நல்வரவு. உங்களுக்குப் பொருத்தமான அரசு திட்டங்களை அறிய விவரங்களை அளிக்கவும்.",
      askAge: "உங்கள் வயதுப் பிரிவு என்ன?",
      askProfession: "உங்கள் தொழில் நிலை என்ன?",
      confirm: "தொடரவும்",
      skip: "தவிர்க்கவும்",
      edit: "மாற்றவும்",
      ageGroups: [
        { id: "below-18", label: "18-க்கு கீழ் (மாணவர்)" },
        { id: "18-25", label: "18 – 25 (இளைஞர்)" },
        { id: "26-40", label: "26 – 40 (வயது வந்தோர்)" },
        { id: "41-60", label: "41 – 60 (விவசாயி)" },
        { id: "60-plus", label: "60+ (மூத்த குடிமகன்)" },
      ],
      professions: [
        { id: "farmer", label: "விவசாயி / விவசாய தொழிலாளி" },
        { id: "student", label: "மாணவர்" },
        { id: "small-business", label: "சிறு வணிகர்" },
        { id: "employed", label: "பணியாளர்" },
        { id: "unemployed", label: "வேலையற்றவர்" },
      ],
      summary: (age, prof) => `திட்டங்கள்: **${age}** • **${prof}**`,
    },
    fallback: "இணைய சேவை கிடைக்காததால் உள்ளூர் திட்ட விவரங்கள் காட்டப்படுகின்றன.",
  },
  te: {
    title: "జాతీయ ప్రభుత్వ పథకాల అర్హత సహాయకి",
    subtitle: "PM-KISAN, ఆయుష్మాన్ భారత్, PMAY, ముద్రా రుణాల వంటి భారత ప్రభుత్వ పథకాల గురించి అడగండి.",
    placeholder: "ప్రభుత్వ పథకాల గురించి అడగండి…",
    disclaimer: "సంవాద్ AI ఒక ప్రభుత్వ పథకాల సహాయకి. అధికారిక పోర్టల్స్ (india.gov.in) లో ధృవీకరించండి.",
    sources: "అధికారిక మూలాలు",
    listen: "వినండి (వాయిస్ ప్లే)",
    stopListening: "వాయిస్ ఆపండి",
    categories: [
      { id: "all", label: "అన్ని పథకాలు" },
      { id: "farmer", label: "🌾 రైతు పథకాలు" },
      { id: "health", label: "🏥 ఆరోగ్యం" },
      { id: "women", label: "👩 మహిళా సంక్షేమం" },
      { id: "business", label: "💼 రుణాలు & వ్యాపారం" },
      { id: "housing", label: "🏠 గృహ నిర్మాణం" },
      { id: "pension", label: "👴 పింఛను" },
    ],
    suggestions: [
      "PM-KISAN అంటే ఏమిటి, ఎవరు అర్హులు?",
      "ఆయుష్మాన్ భారత్ కార్డ్ ఎలా పొందాలి?",
      "సుకన్య సమృద్ధి యోజన ప్రయోజనాలు ఏమిటి?",
      "ముద్రా రుణం ఎలా దరఖాస్తు చేయాలి?",
    ],
    voiceUnsupported: "ఈ బ్రౌజర్‌లో వాయిస్ ఇన్‌పుట్ సపోర్ట్ లేదు",
    onboarding: {
      intro: "నమస్తే! 🙏 సంవాద్ AIకి స్వాగతం. మీకు సరిపోయే పథకాలను తెలుసుకోవడానికి మీ వివరాలను ఎంచుకోండి.",
      askAge: "మీ వయస్సు వర్గం ఏమిటి?",
      askProfession: "మీ వృత్తి/వర్గం ఏమిటి?",
      confirm: "ముందుకు సాగండి",
      skip: "దాటవేయండి",
      edit: "మార్చండి",
      ageGroups: [
        { id: "below-18", label: "18 కంటే తక్కువ (విద్యార్థి)" },
        { id: "18-25", label: "18 – 25 (యువత)" },
        { id: "26-40", label: "26 – 40" },
        { id: "41-60", label: "41 – 60 (రైతు)" },
        { id: "60-plus", label: "60+ (సీనియర్ సిటిజన్)" },
      ],
      professions: [
        { id: "farmer", label: "రైతు / వ్యవసాయ కూలీ" },
        { id: "student", label: "విద్యార్థి" },
        { id: "small-business", label: "చిన్న వ్యాపారి" },
        { id: "employed", label: "ఉద్యోగి / కార్మికుడు" },
        { id: "unemployed", label: "నిరుద్యోగి / గృహిణి" },
      ],
      summary: (age, prof) => `పథకాలు: **${age}** • **${prof}**`,
    },
    fallback: "ఆన్‌లైన్ సేవ అందుబాటులో లేనందున స్థానిక పథకాల వివరాలు చూపబడుతున్నాయి.",
  },
  mr: {
    title: "राष्ट्रीय योजना पात्रता सहाय्यक",
    subtitle: "PM-KISAN, आयुष्मान भारत, PMAY, मुद्रा लोन यांसारख्या केंद्र व राज्य सरकारी योजनांबद्दल माहिती मिळवा.",
    placeholder: "सरकारी योजनेविषयी टाइप करा (उदा. पीएम-किसान पात्रता)…",
    disclaimer: "संवाद AI हा सरकारी योजना सहाय्यक आहे. अंतिम पात्रता अधिकृत पोर्टल (india.gov.in) वर तपासा.",
    sources: "अधिकृत योजना स्रोत",
    listen: "ऐका (बोलून दाखवा)",
    stopListening: "आवाज बंद करा",
    categories: [
      { id: "all", label: "सर्व योजना" },
      { id: "farmer", label: "🌾 शेतकरी योजना" },
      { id: "health", label: "🏥 आरोग्य सुरक्षा" },
      { id: "women", label: "👩 महिला व बालकल्याण" },
      { id: "business", label: "💼 कर्ज व व्यवसाय" },
      { id: "housing", label: "🏠 घरकुल योजना" },
      { id: "pension", label: "👴 पेन्शन सुरक्षा" },
    ],
    suggestions: [
      "PM-KISAN योजना काय आहे आणि कोण पात्र आहे?",
      "आयुष्मान भारत कार्ड कसे काढावे?",
      "सुकन्या समृद्धी योजनेचे फायदे काय आहेत?",
      "मुद्रा योजनेअंतर्गत 10 लाखांपर्यंत कर्ज कसे मिळवावे?",
    ],
    voiceUnsupported: "या ब्राउझरमध्ये व्हॉइस इनपुटला समर्थन नाही",
    onboarding: {
      intro: "नमस्कार! 🙏 संवाद AI मध्ये आपले स्वागत आहे. तुमच्यासाठी योग्य सरकारी योजना शोधण्यासाठी माहिती निवडा.",
      askAge: "तुमचा वयोगट कोणता आहे?",
      askProfession: "तुमचा मुख्य व्यवसाय/प्रवर्ग कोणता आहे?",
      confirm: "पुढे जा",
      skip: "वगळा",
      edit: "बदला",
      ageGroups: [
        { id: "below-18", label: "18 पेक्षा कमी (विद्यार्थी)" },
        { id: "18-25", label: "18 – 25 (युवा)" },
        { id: "26-40", label: "26 – 40 (वयस्कर)" },
        { id: "41-60", label: "41 – 60 (शेतकरी/कामगार)" },
        { id: "60-plus", label: "60+ (ज्येष्ठ नागरिक)" },
      ],
      professions: [
        { id: "farmer", label: "शेतकरी / शेतमजूर" },
        { id: "student", label: "विद्यार्थी / परीक्षार्थी" },
        { id: "small-business", label: "लहान व्यावसायिक / कारागीर" },
        { id: "employed", label: "कर्मचारी / मजूर" },
        { id: "unemployed", label: "बेरोजगार / गृहिणी" },
      ],
      summary: (age, prof) => `योजना: **${age}** • **${prof}**`,
    },
    fallback: "ऑनलाइन सेवा उपलब्ध नसल्याने स्थानिक योजना माहिती दर्शवली आहे.",
  },
};
