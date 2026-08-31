import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Send,
  Sparkles,
  Mic,
  MicOff,
  Loader2,
  UserCircle2,
  Pencil,
  Volume2,
  VolumeX,
  ShieldCheck,
  Building2,
  FileCheck,
  ChevronRight,
  ExternalLink,
  PanelLeftOpen,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { UI_STRINGS, SPEECH_LOCALE, type LangCode } from "@/lib/languages";

type Msg = {
  id?: string;
  role: "user" | "assistant";
  content: string;
  sources?: { title: string; snippet: string }[];
};
type UserProfile = { ageGroup: string; profession: string };
type SchemeSource = {
  id: string;
  title: string;
  keywords: string[];
  snippet: string;
};

const PROFILE_KEY = "samvaad-profile";

const COMPREHENSIVE_SCHEMES_EN: SchemeSource[] = [
  {
    id: "pm-kisan",
    title: "PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)",
    keywords: ["pm-kisan", "pm kisan", "kisan samman", "kisan 6000", "farmer 6000", "dbt farmer"],
    snippet:
      "**1. Scheme Overview:** PM-KISAN provides direct financial income support to landholding farmer families across India.\n\n**2. Financial Benefit:** Rs. 6,000 per year paid in 3 equal installments of Rs. 2,000 every 4 months directly via Direct Benefit Transfer (DBT).\n\n**3. Eligibility Criteria:** All landholding farmer families who own cultivable land in their name (subject to exclusions like institutional landholders or high-income taxpayers).\n\n**4. Required Documents:** Aadhaar Card, Bank Account details (linked to Aadhaar & NPCI), Land Revenue Record (Khata/Khatian/7-12), e-KYC verification.\n\n**5. How to Apply:** Register online at Farmers Corner on [pmkisan.gov.in](https://pmkisan.gov.in) or visit your nearest CSC (Common Service Centre).\n\n**6. Official Portal:** [pmkisan.gov.in](https://pmkisan.gov.in) | Helpline: 155261 / 011-24300606",
  },
  {
    id: "ayushman-bharat",
    title: "Ayushman Bharat - PMJAY (Pradhan Mantri Jan Arogya Yojana)",
    keywords: ["ayushman", "pmjay", "health card", "5 lakh health", "health insurance", "golden card", "vaya vandana"],
    snippet:
      "**1. Scheme Overview:** The world's largest government-funded health insurance scheme offering cashless treatment in empanelled public and private hospitals.\n\n**2. Health Cover Benefit:** Free cashless treatment up to Rs. 5 Lakh per family per year for secondary and tertiary healthcare hospitalization.\n\n**3. Eligibility Criteria:** Families identified in SECC 2011 database, low-income/informal sector workers, and all senior citizens aged 70+ (under Ayushman Vaya Vandana Card).\n\n**4. Required Documents:** Aadhaar Card, Ration Card, PMJAY Family Identification / Ayushman Card.\n\n**5. How to Apply:** Check eligibility on portal, visit any empanelled hospital or CSC to generate your Ayushman Golden Card.\n\n**6. Official Portal:** [pmjay.gov.in](https://pmjay.gov.in) | Helpline: 14555",
  },
  {
    id: "pmay",
    title: "Pradhan Mantri Awas Yojana (PMAY Housing)",
    keywords: ["pmay", "pm housing", "awas yojana", "home subsidy", "pucca house", "pmay-g", "pmay-u"],
    snippet:
      "**1. Scheme Overview:** PMAY aims to provide 'Housing for All' by offering financial assistance and interest subsidies to build or buy a pucca house.\n\n**2. Housing Benefit:** Credit-Linked Subsidy (CLSS) up to Rs. 2.67 Lakhs on home loans, and financial assistance up to Rs. 1.20 Lakh - 1.30 Lakh for rural house construction.\n\n**3. Eligibility Criteria:** EWS, LIG, and MIG families who do not own a pucca house anywhere in India.\n\n**4. Required Documents:** Aadhaar Card, Income Certificate, Bank Passbook, Land/Property documents, NREGA Job Card (for PMAY-G).\n\n**5. How to Apply:** Apply online via PMAY Urban ([pmaymis.gov.in](https://pmaymis.gov.in)) or through Gram Panchayat for PMAY Gramin.\n\n**6. Official Portal:** [pmaymis.gov.in](https://pmaymis.gov.in) / [pmayg.nic.in](https://pmayg.nic.in)",
  },
  {
    id: "mudra-loan",
    title: "Pradhan Mantri Mudra Yojana (PMMY Loan)",
    keywords: ["mudra", "pmmy", "shishu", "kishore", "tarun", "business loan", "collateral free loan", "micro loan"],
    snippet:
      "**1. Scheme Overview:** PMMY provides collateral-free institutional credit to non-corporate, non-farm small/micro enterprises.\n\n**2. Loan Categories & Amount:**\n- **Shishu:** Loans up to ₹50,000\n- **Kishore:** Loans from ₹50,000 up to ₹5 Lakhs\n- **Tarun:** Loans from ₹5 Lakhs up to ₹10 Lakhs\n\n**3. Eligibility Criteria:** Small shopkeepers, artisans, street vendors, small manufacturers, agricultural processors, and startups.\n\n**4. Required Documents:** ID Proof (Aadhaar/PAN), Address Proof, Business Registration/License, Bank Statement (last 6 months), Quotation of machinery/equipment.\n\n**5. How to Apply:** Apply online through Udyami Mitra portal ([udyamimitra.in](https://www.udyamimitra.in)) or visit any commercial bank, RRB, or MFI.\n\n**6. Official Portal:** [mudra.org.in](https://www.mudra.org.in) / [udyamimitra.in](https://www.udyamimitra.in)",
  },
  {
    id: "sukanya-samriddhi",
    title: "Sukanya Samriddhi Yojana (SSY)",
    keywords: ["sukanya", "ssy", "girl child", "girl savings", "samriddhi"],
    snippet:
      "**1. Scheme Overview:** A high-interest government small savings scheme designed for the higher education and marriage of a girl child.\n\n**2. Savings Benefit:** High interest rate (currently ~8.2% p.a.), 100% tax exemption under Section 80C, tax-free interest & maturity.\n\n**3. Eligibility Criteria:** Girl child below 10 years of age (maximum 2 accounts per family for 2 girls).\n\n**4. Required Documents:** Birth Certificate of girl child, Aadhaar & PAN Card of parent/guardian, Address Proof, Passport photo.\n\n**5. How to Apply:** Open account with minimum deposit of ₹250 at any Post Office or authorized commercial bank branch.\n\n**6. Official Portal:** Post Office / Bank Branch | National Savings Institute",
  },
  {
    id: "pm-surya-ghar",
    title: "PM Surya Ghar: Muft Bijli Yojana (Rooftop Solar)",
    keywords: ["surya ghar", "solar rooftop", "free electricity", "solar subsidy", "muft bijli"],
    snippet:
      "**1. Scheme Overview:** National scheme providing up to 300 units of free electricity per month through rooftop solar installations.\n\n**2. Subsidy Benefit:** Financial subsidy up to ₹78,000 for 3 kW solar systems (₹30,000 for 1 kW, ₹60,000 for 2 kW).\n\n**3. Eligibility Criteria:** Any Indian residential household with a suitable rooftop and valid electricity connection.\n\n**4. Required Documents:** Aadhaar Card, Electricity Bill, Bank Passbook, Rooftop Photograph.\n\n**5. How to Apply:** Register online at [pmsuryaghar.gov.in](https://pmsuryaghar.gov.in), select vendor, and get net-metering installed.\n\n**6. Official Portal:** [pmsuryaghar.gov.in](https://pmsuryaghar.gov.in) | Helpline: 15555",
  },
  {
    id: "pm-vishwakarma",
    title: "PM Vishwakarma Yojana",
    keywords: ["vishwakarma", "artisan loan", "craftsman", "tool kit", "skill training"],
    snippet:
      "**1. Scheme Overview:** Comprehensive support scheme for traditional artisans and craftspeople working with hands and tools across 18 trades.\n\n**2. Financial & Skill Benefits:** Free basic/advanced skill training with ₹500/day stipend, ₹15,000 Toolkit Incentive, collateral-free loan up to ₹3 Lakhs at 5% interest rate.\n\n**3. Eligibility Criteria:** Artisans working in 18 traditional trades (e.g. Carpenter, Blacksmith, Goldsmith, Potter, Weaver, Sculptor, Cobbler, Tailor).\n\n**4. Required Documents:** Aadhaar Card, Mobile Number, Bank Account details, Skill Trade verification.\n\n**5. How to Apply:** Apply at your local CSC or online portal [pmvishwakarma.gov.in](https://pmvishwakarma.gov.in).\n\n**6. Official Portal:** [pmvishwakarma.gov.in](https://pmvishwakarma.gov.in) | Helpline: 18002677777",
  },
  {
    id: "atal-pension",
    title: "Atal Pension Yojana (APY)",
    keywords: ["atal pension", "apy", "unorganized pension", "pension 5000", "pension scheme"],
    snippet:
      "**1. Scheme Overview:** Guaranteed monthly pension scheme for citizens in the unorganized sector to secure old age income.\n\n**2. Pension Benefit:** Guaranteed monthly pension of ₹1,000, ₹2,000, ₹3,000, ₹4,000, or ₹5,000 starting from age 60.\n\n**3. Eligibility Criteria:** All Indian citizens aged between 18 and 40 years holding a savings bank account.\n\n**4. Required Documents:** Aadhaar Card, Savings Bank Account with auto-debit facility, Mobile Number.\n\n**5. How to Apply:** Fill out APY subscriber registration form at your bank branch or online via NetBanking.\n\n**6. Official Portal:** [npscra.nsdl.co.in](https://www.npscra.nsdl.co.in) | PFRDA Portal",
  },
  {
    id: "ujjwala-yojana",
    title: "Pradhan Mantri Ujjwala Yojana (PMUY LPG)",
    keywords: ["ujjwala", "pmuy", "lpg connection", "gas cylinder", "free lpg"],
    snippet:
      "**1. Scheme Overview:** Provides deposit-free LPG gas connections to adult women from BPL / poor households.\n\n**2. Benefit:** Free LPG connection, first refill & stove provided free of cost, plus ₹300 per cylinder subsidy.\n\n**3. Eligibility Criteria:** Adult woman belonging to BPL household / SC/ST / SECC list / PMAY beneficiary / Antyodaya Anna Yojana.\n\n**4. Required Documents:** Aadhaar of applicant, Ration Card, Bank Account linked to Aadhaar, 14-point declaration.\n\n**5. How to Apply:** Apply online at [pmuy.gov.in](https://www.pmuy.gov.in) or visit nearest LPG distributor (Indane, Bharatgas, HP Gas).\n\n**6. Official Portal:** [pmuy.gov.in](https://www.pmuy.gov.in) | Helpline: 1906 / 18002666696",
  },
  {
    id: "kisan-credit-card",
    title: "Kisan Credit Card (KCC Scheme)",
    keywords: ["kisan credit card", "kcc", "crop loan", "low interest farmer loan"],
    snippet:
      "**1. Scheme Overview:** Provides short-term formal credit to farmers for crop cultivation, post-harvest expenses, and allied activities.\n\n**2. Credit Benefit:** Revolving credit up to ₹3 Lakhs at concessional 4% interest rate (with 3% prompt repayment incentive).\n\n**3. Eligibility Criteria:** Individual farmers, joint borrowers, tenant farmers, oral lessees, & SHGs.\n\n**4. Required Documents:** Land records, Aadhaar Card, PAN Card, passport photos, crop details.\n\n**5. How to Apply:** Fill KCC application form at your local bank branch or online through pmkisan.gov.in portal.\n\n**6. Official Portal:** NABARD / [pmkisan.gov.in](https://pmkisan.gov.in)",
  },
];

const COMPREHENSIVE_SCHEMES_HI: SchemeSource[] = [
  {
    id: "pm-kisan",
    title: "प्रधानमंत्री किसान सम्मान निधि (PM-KISAN)",
    keywords: ["pm-kisan", "pm kisan", "पीएम किसान", "किसान 6000", "किसान सम्मान"],
    snippet:
      "**1. योजना परिचय:** देश के सभी पात्र भूमिधारक किसान परिवारों को आय सहायता प्रदान करने के लिए केंद्र सरकार की प्रमुख योजना।\n\n**2. वित्तीय लाभ:** प्रति वर्ष ₹6,000 (तीन समान किस्तों में ₹2,000-₹2,000 सीधे बैंक खाते में DBT के माध्यम से)।\n\n**3. पात्रता शर्तें:** ऐसे सभी किसान परिवार जिनके नाम कृषि योग्य भूमि दर्ज है (उच्च आय करदाताओं को छोड़कर)।\n\n**4. आवश्यक दस्तावेज:** आधार कार्ड, बैंक पासबुक (आधार व NPCI लिंक), भूमि की खतौनी/जमीन दस्तावेज, ई-केवाईसी सत्यापन।\n\n**5. आवेदन प्रक्रिया:** [pmkisan.gov.in](https://pmkisan.gov.in) पर 'Farmers Corner' से ऑनलाइन पंजीयन करें या निकटतम CSC केंद्र जाएं।\n\n**6. आधिकारिक पोर्टल:** [pmkisan.gov.in](https://pmkisan.gov.in) | हेल्पलाइन: 155261 / 011-24300606",
  },
  {
    id: "ayushman-bharat",
    title: "आयुष्मान भारत - पीएम जन आरोग्य योजना (PMJAY)",
    keywords: ["ayushman", "pmjay", "आयुष्मान", "स्वास्थ्य कार्ड", "5 लाख इलाज", "गोल्डन कार्ड"],
    snippet:
      "**1. योजना परिचय:** दुनिया की सबसे बड़ी सरकारी स्वास्थ्य बीमा योजना, जो द्वितीयक व तृतीयक अस्पताल में मुफ्त इलाज देती है।\n\n**2. स्वास्थ्य लाभ:** सूचीबद्ध सरकारी एवं निजी अस्पतालों में प्रति परिवार प्रति वर्ष ₹5 लाख तक का मुफ्त व कैशलेस इलाज।\n\n**3. पात्रता शर्तें:** SECC 2011 सूची के पात्र गरीब परिवार एवं 70 वर्ष से अधिक आयु के सभी वरिष्ठ नागरिक (आयुष्मान वय वंदना कार्ड)।\n\n**4. आवश्यक दस्तावेज:** आधार कार्ड, राशन कार्ड, आयुष्मान कार्ड या परिवार पहचान पत्र।\n\n**5. आवेदन प्रक्रिया:** पोर्टल पर पात्रता जांचें, किसी भी सूचीबद्ध अस्पताल या CSC केंद्र से अपना आयुष्मान गोल्डन कार्ड बनवाएं।\n\n**6. आधिकारिक पोर्टल:** [pmjay.gov.in](https://pmjay.gov.in) | हेल्पलाइन: 14555",
  },
  {
    id: "pmay",
    title: "प्रधानमंत्री आवास योजना (PMAY)",
    keywords: ["pmay", "आवास योजना", "पीएम आवास", "पक्का मकान", "घर सब्सिडी"],
    snippet:
      "**1. योजना परिचय:** सभी बेघर व कच्चे मकान वाले परिवारों को पक्का मकान बनाने के लिए आर्थिक मदद देने की योजना।\n\n**2. आवास लाभ:** होम लोन पर ₹2.67 लाख तक की ब्याज सब्सिडी एवं ग्रामीण क्षेत्रों में घर निर्माण हेतु ₹1.20 लाख से ₹1.30 लाख की सहायता।\n\n**3. पात्रता शर्तें:** EWS, LIG एवं MIG वर्ग के ऐसे परिवार जिनके पास भारत में कहीं भी पक्का मकान नहीं है।\n\n**4. आवश्यक दस्तावेज:** आधार कार्ड, आय प्रमाण पत्र, बैंक पासबुक, जमीन/संपत्ति के दस्तावेज।\n\n**5. आवेदन प्रक्रिया:** PMAY अर्बन हेतु [pmaymis.gov.in](https://pmaymis.gov.in) पर तथा ग्रामीण हेतु ग्राम पंचायत से आवेदन करें।\n\n**6. आधिकारिक पोर्टल:** [pmaymis.gov.in](https://pmaymis.gov.in) / [pmayg.nic.in](https://pmayg.nic.in)",
  },
  {
    id: "mudra-loan",
    title: "प्रधानमंत्री मुद्रा लोन योजना (PMMY)",
    keywords: ["mudra", "pmmy", "मुद्रा", "शिशु", "किशोर", "तरुण", "बिजनेस लोन", "बिना गारंटी लोन"],
    snippet:
      "**1. योजना परिचय:** छोटे और सूक्ष्म उद्योगों को बिना किसी गारंटी के आसान शर्तों पर व्यापारिक ऋण देने की योजना।\n\n**2. ऋण श्रेणियां एवं राशि:**\n- **शिशु लोन:** ₹50,000 तक\n- **किशोर लोन:** ₹50,000 से ₹5 लाख तक\n- **तरुण लोन:** ₹5 लाख से ₹10 लाख तक\n\n**3. पात्रता शर्तें:** छोटे व्यवसायी, दुकानदार, कारीगर, नए उद्यमी एवं लघु निर्माता।\n\n**4. आवश्यक दस्तावेज:** पहचान पत्र (आधार/पैन), व्यावसायिक पता प्रमाण, बैंक खाता विवरण (6 माह), मशीनरी कोटेशन।\n\n**5. आवेदन प्रक्रिया:** [udyamimitra.in](https://www.udyamimitra.in) पोर्टल द्वारा या निकटतम बैंक शाखा में आवेदन जमा करें।\n\n**6. आधिकारिक पोर्टल:** [mudra.org.in](https://www.mudra.org.in) / [udyamimitra.in](https://www.udyamimitra.in)",
  },
  {
    id: "sukanya-samriddhi",
    title: "सुकन्या समृद्धि योजना (SSY)",
    keywords: ["sukanya", "ssy", "सुकन्या", "बालिका बचत", "कन्या योजना"],
    snippet:
      "**1. योजना परिचय:** बेटियों की उच्च शिक्षा एवं विवाह के लिए सुरक्षित व उच्चतम ब्याज दर वाली केंद्र सरकार की बचत योजना।\n\n**2. बचत लाभ:** सर्वोच्च ब्याज दर (लगभग 8.2%), धारा 80C के तहत पूर्ण आयकर छूट एवं परिपक्वता राशि कर-मुक्त।\n\n**3. पात्रता शर्तें:** 10 वर्ष से कम आयु की बालिकाओं के नाम पर (एक परिवार की अधिकतम 2 बेटियों के लिए)।\n\n**4. आवश्यक दस्तावेज:** बालिका का जन्म प्रमाण पत्र, अभिभावक का आधार व पैन कार्ड, निवास प्रमाण पत्र, फोटो।\n\n**5. आवेदन प्रक्रिया:** न्यूनतम ₹250 की राशि से किसी भी डाकघर या अधिकृत बैंक शाखा में खाता खोलें।\n\n**6. आधिकारिक पोर्टल:** निकटतम डाकघर / अधिकृत बैंक शाखा",
  },
  {
    id: "pm-surya-ghar",
    title: "पीएम सूर्य घर: मुफ्त बिजली योजना (सोलर रूफटॉप)",
    keywords: ["surya ghar", "सूर्य घर", "सोलर पैनल", "मुफ्त बिजली", "सोलर सब्सिडी"],
    snippet:
      "**1. योजना परिचय:** घरों की छत पर सोलर पैनल लगाकर हर महीने 300 यूनिट तक मुफ्त बिजली देने की राष्ट्रीय योजना।\n\n**2. सब्सिडी लाभ:** 3 किलोवाट तक के सोलर सिस्टम पर ₹78,000 तक की सीधी सरकारी सब्सिडी।\n\n**3. पात्रता शर्तें:** भारत का कोई भी निवासी परिवार जिसके पास अपनी छत व वैध बिजली कनेक्शन है।\n\n**4. आवश्यक दस्तावेज:** आधार कार्ड, हालिया बिजली बिल, बैंक पासबुक, छत की फोटो।\n\n**5. आवेदन प्रक्रिया:** [pmsuryaghar.gov.in](https://pmsuryaghar.gov.in) पोर्टल पर ऑनलाइन आवेदन करें।\n\n**6. आधिकारिक पोर्टल:** [pmsuryaghar.gov.in](https://pmsuryaghar.gov.in) | हेल्पलाइन: 15555",
  },
  {
    id: "pm-vishwakarma",
    title: "पीएम विश्वकर्मा योजना",
    keywords: ["vishwakarma", "विश्वकर्मा", "कारीगर लोन", "टूलकिट", "शिल्पकार"],
    snippet:
      "**1. योजना परिचय:** हाथ और औजारों से काम करने वाले 18 पारंपरिक कारीगरों एवं शिल्पकारों के उत्थान हेतु व्यापक योजना।\n\n**2. लाभ एवं सहायता:** निशुल्क कौशल प्रशिक्षण (₹500/दिन वजीफा), ₹15,000 टूलकिट इंसेंटिव, तथा 5% रियायती ब्याज पर ₹3 लाख तक बिना गारंटी ऋण।\n\n**3. पात्रता शर्तें:** 18 पारंपरिक व्यवसायों (जैसे सुतार, लोहार, सुनार, कुम्हार, दर्जी, मोची, राजमिस्त्री) में कार्यरत कारीगर।\n\n**4. आवश्यक दस्तावेज:** आधार कार्ड, मोबाइल नंबर, बैंक पासबुक, व्यवसाय विवरण।\n\n**5. आवेदन प्रक्रिया:** अपने नजदीकी CSC केंद्र पर जाकर या [pmvishwakarma.gov.in](https://pmvishwakarma.gov.in) पर आवेदन करें।\n\n**6. आधिकारिक पोर्टल:** [pmvishwakarma.gov.in](https://pmvishwakarma.gov.in) | हेल्पलाइन: 18002677777",
  },
];

function searchLocalSchemes(question: string, lang: LangCode): SchemeSource[] {
  const sources = lang === "hi" ? COMPREHENSIVE_SCHEMES_HI : COMPREHENSIVE_SCHEMES_EN;
  const qLower = question.toLowerCase().trim();

  // 1. Precise Single Scheme Matching (If citizen asked for a specific scheme name/keyword)
  const exactMatch = sources.find((source) => {
    const titleLower = source.title.toLowerCase();
    return (
      titleLower.includes(qLower) ||
      source.keywords.some((kw) => qLower.includes(kw.toLowerCase()))
    );
  });

  if (exactMatch) {
    return [exactMatch]; // Return ONLY this specific scheme!
  }

  // 2. Multi-term Scoring for General Category Queries (e.g., "schemes for farmers")
  const terms = qLower
    .split(/[^a-z0-9\u0900-\u097F\u0980-\u09FF\u0B80-\u0BFF\u0C00-\u0C7F]+/)
    .filter((term) => term.length >= 2);

  const scored = sources
    .map((source) => {
      const haystack = `${source.title} ${source.snippet} ${source.keywords.join(" ")}`.toLowerCase();
      const score = terms.reduce((total, term) => total + (haystack.includes(term) ? 1 : 0), 0);
      return { source, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score);

  return scored.length > 0
    ? scored.slice(0, 2).map(({ source }) => source)
    : sources.slice(0, 3);
}

function buildLocalSchemeAnswer(question: string, profile: UserProfile | null, lang: LangCode): Msg {
  const matchedSources = searchLocalSchemes(question, lang);
  const isHindi = lang === "hi";

  const isSingleScheme = matchedSources.length === 1;

  const introText = isSingleScheme
    ? isHindi
      ? `🏛️ **${matchedSources[0].title} — संपूर्ण पात्रता एवं योजना विवरण:**`
      : `🏛️ **${matchedSources[0].title} — Complete Eligibility & Scheme Details:**`
    : isHindi
      ? "🏛️ **आधिकारिक सरकारी योजना पात्रता जानकारी:**\n\nआपके द्वारा पूछे गए प्रश्न के आधार पर संबंधित सरकारी योजनाओं का विवरण निम्नलिखित है:"
      : "🏛️ **Official Government Scheme Information:**\n\nBased on your query, here is the relevant government scheme information:";

  const footerText = isHindi
    ? "⚠️ **महत्वपूर्ण सूचना:** आवेदन जमा करने से पहले आधिकारिक सरकारी पोर्टल ([india.gov.in](https://india.gov.in)) पर अंतिम शर्तों एवं तिथियों का सत्यापन अवश्य करें।"
    : "⚠️ **Important Note:** Always verify exact guidelines and submit applications directly on official portals ([india.gov.in](https://india.gov.in)).";

  const content = [
    introText,
    "",
    ...matchedSources.map((source) =>
      isSingleScheme ? source.snippet : `### ${source.title}\n${source.snippet}`
    ),
    "",
    footerText,
  ].join("\n\n");

  return { role: "assistant", content, sources: matchedSources };
}

function loadProfile(): UserProfile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    return raw ? (JSON.parse(raw) as UserProfile) : null;
  } catch {
    return null;
  }
}

export function ChatPane({
  userId,
  conversationId,
  onConversationCreated,
  lang,
  sidebarMinimized,
  onToggleSidebar,
}: {
  userId: string;
  conversationId: string | null;
  onConversationCreated: (id: string) => void;
  lang: LangCode;
  sidebarMinimized?: boolean;
  onToggleSidebar?: () => void;
}) {
  const t = UI_STRINGS[lang];
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [recording, setRecording] = useState(false);
  const [speakingIndex, setSpeakingIndex] = useState<number | null>(null);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [profile, setProfile] = useState<UserProfile | null>(loadProfile);
  const [showOnboarding, setShowOnboarding] = useState<boolean>(() => loadProfile() === null);
  const recRef = useRef<{ stop: () => void } | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!conversationId) {
      setMessages([]);
      return;
    }
    supabase
      .from("messages")
      .select("id,role,content,sources")
      .eq("conversation_id", conversationId)
      .order("created_at")
      .then(({ data }) => {
        if (data) setMessages(data as Msg[]);
      })
      .catch(() => {});
  }, [conversationId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const saveProfile = (p: UserProfile | null) => {
    setProfile(p);
    if (typeof window !== "undefined") {
      if (p) localStorage.setItem(PROFILE_KEY, JSON.stringify(p));
      else localStorage.removeItem(PROFILE_KEY);
    }
  };

  const speakText = (text: string, index: number) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      toast.error("Text-to-speech not supported in this browser.");
      return;
    }

    if (speakingIndex === index) {
      window.speechSynthesis.cancel();
      setSpeakingIndex(null);
      return;
    }

    window.speechSynthesis.cancel();
    const cleanText = text.replace(/[*#_`~>]/g, "").slice(0, 500);
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = SPEECH_LOCALE[lang] || "hi-IN";

    utterance.onend = () => setSpeakingIndex(null);
    utterance.onerror = () => setSpeakingIndex(null);

    setSpeakingIndex(index);
    window.speechSynthesis.speak(utterance);
  };

  const send = async (overrideText?: string) => {
    const text = (overrideText || input).trim();
    if (!text || streaming) return;
    setInput("");

    let convoId = conversationId;
    if (!convoId) {
      const title = text.slice(0, 50);
      try {
        const { data } = await supabase
          .from("conversations")
          .insert({ user_id: userId, title })
          .select()
          .single();
        if (data?.id) {
          convoId = data.id;
          onConversationCreated(convoId);
        }
      } catch {
        convoId = `local-${Date.now()}`;
        onConversationCreated(convoId);
      }
    }

    const userMsg: Msg = { role: "user", content: text };
    const newMsgs = [...messages, userMsg];
    setMessages(newMsgs);

    if (convoId && !convoId.startsWith("local-")) {
      supabase.from("messages").insert({ conversation_id: convoId, user_id: userId, role: "user", content: text }).then(() => {}).catch(() => {});
    }

    setStreaming(true);

    const saveLocalFallback = () => {
      const fallbackMsg = buildLocalSchemeAnswer(text, profile, lang);
      setMessages((prev) => [...prev, fallbackMsg]);
      setStreaming(false);
    };

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/chat`;
      const resp = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session?.access_token || import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
        },
        body: JSON.stringify({
          messages: newMsgs.map(({ role, content }) => ({ role, content })),
          language: lang,
          profile: profile ?? undefined,
        }),
      });

      if (!resp.ok) {
        saveLocalFallback();
        return;
      }

      const ctype = resp.headers.get("content-type") || "";
      if (ctype.includes("application/json")) {
        const j = await resp.json().catch(() => ({}));
        if (typeof j?.answer === "string") {
          const assistantText = j.answer;
          const sources = Array.isArray(j?.sources) ? j.sources : [];
          setMessages((prev) => [...prev, { role: "assistant", content: assistantText, sources }]);
          setStreaming(false);
          return;
        }
        saveLocalFallback();
        return;
      }

      if (!resp.body) {
        saveLocalFallback();
        return;
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let assistantText = "";
      let sources: { title: string; snippet: string }[] = [];
      setMessages((prev) => [...prev, { role: "assistant", content: "" }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n");

        for (let line of lines) {
          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (!line.startsWith("data: ")) continue;
          const payload = line.slice(6).trim();
          if (payload === "[DONE]") break;
          try {
            const parsed = JSON.parse(payload);
            if (Array.isArray(parsed) && parsed[0]?.title) {
              sources = parsed;
            } else if (parsed.choices?.[0]?.delta?.content) {
              assistantText += parsed.choices[0].delta.content;
              setMessages((prev) =>
                prev.map((m, i) =>
                  i === prev.length - 1 ? { ...m, content: assistantText, sources } : m,
                ),
              );
            }
          } catch {
            // Ignore partial parse
          }
        }
      }
    } catch {
      saveLocalFallback();
    } finally {
      setStreaming(false);
    }
  };

  const toggleVoice = () => {
    type SRResult = { 0: { transcript: string } };
    type SREvent = { results: ArrayLike<SRResult> };
    type SRConstructor = new () => {
      lang: string;
      interimResults: boolean;
      continuous: boolean;
      onresult: (e: SREvent) => void;
      onend: () => void;
      onerror: () => void;
      start: () => void;
      stop: () => void;
    };
    const w = window as unknown as {
      SpeechRecognition?: SRConstructor;
      webkitSpeechRecognition?: SRConstructor;
    };
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SR) {
      toast.error(t.voiceUnsupported);
      return;
    }
    if (recording && recRef.current) {
      recRef.current.stop();
      return;
    }
    const rec = new SR();
    rec.lang = SPEECH_LOCALE[lang] || "hi-IN";
    rec.interimResults = false;
    rec.continuous = false;
    rec.onresult = (e: SREvent) => {
      const transcript = Array.from(e.results)
        .map((r: SRResult) => r[0].transcript)
        .join(" ");
      setInput((prev) => (prev ? prev + " " : "") + transcript);
    };
    rec.onend = () => {
      setRecording(false);
      recRef.current = null;
    };
    rec.onerror = () => {
      setRecording(false);
      recRef.current = null;
    };
    rec.start();
    setRecording(true);
    recRef.current = { stop: () => rec.stop() };
  };

  return (
    <div className="flex flex-col h-full bg-background relative">
      {/* Sidebar Restore Trigger when Minimized */}
      {sidebarMinimized && onToggleSidebar && (
        <div className="border-b bg-muted/40 px-3 py-1.5 flex items-center justify-between text-xs text-foreground shrink-0">
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggleSidebar}
            className="h-6 px-1.5 text-xs text-primary gap-1 font-semibold hover:bg-accent"
            title="Show Recent Queries Sidebar"
          >
            <PanelLeftOpen className="h-3.5 w-3.5" /> Recent Queries & Profile
          </Button>
        </div>
      )}

      {/* Main Conversation Container (Clean Single Scrollbar) */}
      <div className="flex-1 overflow-y-auto px-4 py-6">
        {messages.length === 0 && showOnboarding && (
          <OnboardingPanel
            t={t}
            initial={profile}
            onSubmit={(p) => {
              saveProfile(p);
              setShowOnboarding(false);
            }}
            onSkip={() => setShowOnboarding(false)}
          />
        )}

        {messages.length === 0 && !showOnboarding && (
          <div className="max-w-4xl mx-auto py-6 text-center space-y-6">
            {/* Government Welcome Hero Card */}
            <div className="bg-card border-2 border-primary/20 rounded-2xl p-6 sm:p-8 shadow-sm text-left relative overflow-hidden">
              <div className="flex items-center gap-3 mb-3">
                <div className="h-12 w-12 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shadow-md shrink-0">
                  <Building2 className="h-6 w-6 text-amber-300" />
                </div>
                <div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-foreground leading-tight">{t.title}</h2>
                  <p className="text-xs sm:text-sm text-amber-600 dark:text-amber-400 font-semibold flex items-center gap-1.5 mt-1">
                    <ShieldCheck className="h-4 w-4" /> Official Government Scheme Portal • राष्ट्रीय योजना सहायता
                  </p>
                </div>
              </div>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed font-medium">{t.subtitle}</p>

              {/* Category Filter Pills */}
              <div className="mt-6 pt-4 border-t border-border">
                <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3">
                  Select Category / योजना श्रेणी चुनें:
                </div>
                <div className="flex flex-wrap gap-2">
                  {t.categories.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={cn(
                        "text-xs sm:text-sm px-3.5 py-1.5 rounded-full border transition font-semibold",
                        selectedCategory === cat.id
                          ? "bg-primary text-primary-foreground border-primary shadow-sm"
                          : "bg-muted/40 hover:bg-accent hover:border-primary/50 text-foreground"
                      )}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Quick Suggestion Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
              {t.suggestions.map((s, idx) => (
                <button
                  key={idx}
                  onClick={() => send(s)}
                  className="bg-card hover:bg-accent/70 border-2 border-border hover:border-primary/60 rounded-xl p-4 transition shadow-xs flex items-start justify-between group cursor-pointer"
                >
                  <div className="space-y-1.5">
                    <div className="text-xs font-bold text-primary flex items-center gap-1">
                      <FileCheck className="h-4 w-4" /> Scheme Inquiry
                    </div>
                    <div className="text-sm sm:text-base font-semibold text-foreground group-hover:text-primary transition leading-snug">
                      {s}
                    </div>
                  </div>
                  <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition shrink-0 ml-2 mt-1" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Message Bubble List with Enhanced Typography */}
        <div className="max-w-4xl mx-auto space-y-6">
          {messages.map((m, i) => (
            <div key={i} className={cn("flex gap-3 sm:gap-4", m.role === "user" && "justify-end")}>
              {m.role === "assistant" && (
                <div className="h-9 w-9 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shrink-0 shadow-md">
                  <Sparkles className="h-5 w-5 text-amber-300" />
                </div>
              )}

              <div
                className={cn(
                  "rounded-2xl p-4 sm:p-5 max-w-[90%] sm:max-w-[85%] text-base sm:text-lg leading-relaxed shadow-xs border transition-all",
                  m.role === "user"
                    ? "bg-primary text-primary-foreground font-semibold rounded-tr-xs border-primary"
                    : "bg-card text-foreground rounded-tl-xs border-border/80"
                )}
              >
                {/* Audio TTS Header Bar for Assistant Responses */}
                {m.role === "assistant" && m.content && (
                  <div className="flex items-center justify-between border-b pb-2 mb-3">
                    <span className="text-xs font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                      <ShieldCheck className="h-4 w-4" /> Verified Scheme Information
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => speakText(m.content, i)}
                      className="h-7 px-2.5 text-xs gap-1.5 text-muted-foreground hover:text-primary font-semibold"
                      title={speakingIndex === i ? t.stopListening : t.listen}
                    >
                      {speakingIndex === i ? (
                        <>
                          <VolumeX className="h-4 w-4 text-destructive animate-bounce" />
                          <span className="text-destructive font-bold">{t.stopListening}</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="h-4 w-4" />
                          <span>{t.listen}</span>
                        </>
                      )}
                    </Button>
                  </div>
                )}

                {/* Markdown Rendered Content with High Readability */}
                <div className="prose prose-base sm:prose-lg dark:prose-invert max-w-none break-words font-medium space-y-3">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                      h3: ({ children }) => (
                        <h3 className="text-base sm:text-lg font-extrabold text-primary mt-4 mb-1 border-b border-primary/20 pb-1">
                          {children}
                        </h3>
                      ),
                      strong: ({ children }) => <strong className="font-extrabold text-foreground">{children}</strong>,
                      a: ({ href, children }) => (
                        <a
                          href={href}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-bold text-primary underline underline-offset-4 hover:text-amber-600"
                        >
                          {children} <ExternalLink className="h-3.5 w-3.5 inline" />
                        </a>
                      ),
                    }}
                  >
                    {m.content || (streaming && i === messages.length - 1 ? "Analyzing eligibility..." : "")}
                  </ReactMarkdown>
                </div>
              </div>
            </div>
          ))}
          <div ref={endRef} />
        </div>
      </div>

      {/* Prominent Citizen-Friendly Input Area */}
      <div className="border-t bg-card p-3 sm:p-5 shadow-2xl">
        <div className="max-w-4xl mx-auto space-y-2">
          <div className="flex items-end gap-2 bg-background border-2 border-primary/30 focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/10 rounded-2xl p-2 shadow-sm transition-all">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.placeholder}
              rows={1}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
              className="resize-none min-h-[52px] max-h-36 text-base sm:text-lg bg-transparent border-0 focus-visible:ring-0 focus-visible:ring-offset-0 text-foreground placeholder:text-muted-foreground/70 font-medium px-2 py-2"
              disabled={streaming}
            />

            {/* Voice Typing Button */}
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={toggleVoice}
              className={cn(
                "h-11 w-11 shrink-0 rounded-xl border-border bg-card",
                recording && "bg-destructive text-destructive-foreground animate-pulse border-destructive"
              )}
              title="Voice Typing / आवाज से लिखें"
            >
              {recording ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5 text-primary" />}
            </Button>

            {/* Submit Query Button */}
            <Button
              onClick={() => send()}
              disabled={streaming || !input.trim()}
              size="icon"
              className="h-11 w-11 shrink-0 bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl shadow-md font-bold"
              title="Send Query / उत्तर प्राप्त करें"
            >
              {streaming ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
            </Button>
          </div>

          <p className="text-xs text-muted-foreground text-center flex items-center justify-center gap-1.5 pt-1">
            <ShieldCheck className="h-3.5 w-3.5 text-amber-500" /> {t.disclaimer}
          </p>
        </div>
      </div>
    </div>
  );
}

function OnboardingPanel({
  t,
  initial,
  onSubmit,
  onSkip,
}: {
  t: (typeof UI_STRINGS)[LangCode];
  initial: UserProfile | null;
  onSubmit: (p: UserProfile) => void;
  onSkip: () => void;
}) {
  const [age, setAge] = useState<string>(initial?.ageGroup ?? "");
  const [prof, setProf] = useState<string>(initial?.profession ?? "");
  const canContinue = age && prof;

  return (
    <div className="min-h-full flex items-center justify-center px-2 py-4">
      <div className="w-full max-w-2xl bg-card border-2 border-primary/20 rounded-2xl shadow-lg p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="h-11 w-11 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shrink-0 shadow">
            <Building2 className="h-6 w-6 text-amber-300" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-foreground">{t.title}</h2>
            <p className="text-xs text-amber-600 dark:text-amber-400 font-bold">Government Eligibility Setup • नागरिक पात्रता प्रोफाइल</p>
          </div>
        </div>
        <p className="text-sm sm:text-base text-muted-foreground mb-6 font-medium leading-relaxed">{t.onboarding.intro}</p>

        <div className="mb-5">
          <div className="text-sm sm:text-base font-bold text-foreground mb-2.5">{t.onboarding.askAge}</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {t.onboarding.ageGroups.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setAge(g.id)}
                className={cn(
                  "text-left text-sm rounded-xl border-2 p-3 transition font-semibold cursor-pointer",
                  age === g.id
                    ? "border-primary bg-primary/10 text-primary shadow-xs"
                    : "hover:border-primary/50 hover:bg-accent/40 text-foreground"
                )}
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-6">
          <div className="text-sm sm:text-base font-bold text-foreground mb-2.5">{t.onboarding.askProfession}</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {t.onboarding.professions.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setProf(p.id)}
                className={cn(
                  "text-left text-sm rounded-xl border-2 p-3 transition font-semibold cursor-pointer",
                  prof === p.id
                    ? "border-primary bg-primary/10 text-primary shadow-xs"
                    : "hover:border-primary/50 hover:bg-accent/40 text-foreground"
                )}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-4 border-t">
          <Button variant="ghost" onClick={onSkip} className="text-xs sm:text-sm font-semibold">
            {t.onboarding.skip}
          </Button>
          <Button
            disabled={!canContinue}
            onClick={() => onSubmit({ ageGroup: age, profession: prof })}
            className="bg-primary text-primary-foreground text-sm font-bold px-6 shadow-md"
          >
            {t.onboarding.confirm}
          </Button>
        </div>
      </div>
    </div>
  );
}
