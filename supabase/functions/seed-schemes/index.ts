import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { corsHeaders, chunkText } from "../_shared/cors.ts";

const SCHEMES = [
  {
    title: "PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)",
    category: "Agriculture",
    body: `PM-KISAN is a Central Sector Scheme launched in February 2019 by the Government of India. It provides income support of Rs. 6,000 per year to all landholding farmer families across the country, payable in three equal installments of Rs. 2,000 every four months. The fund is transferred directly to the bank accounts of beneficiaries through Direct Benefit Transfer (DBT). Eligibility: All landholding farmer families having cultivable land are eligible. Exclusions include institutional landholders, constitutional post holders, serving or retired government employees (except Group D), pensioners with monthly pension above Rs. 10,000, and income-tax payers. Application: Farmers can register through the official PM-KISAN portal (pmkisan.gov.in), Common Service Centres (CSCs), or local revenue officers. Required documents include Aadhaar, bank account details, and land ownership records.`,
  },
  {
    title: "Ayushman Bharat - PMJAY (Pradhan Mantri Jan Arogya Yojana)",
    category: "Healthcare",
    body: `PMJAY is the world's largest health insurance scheme, launched in September 2018. It provides a health cover of Rs. 5 lakh per family per year for secondary and tertiary care hospitalisation. It covers over 12 crore poor and vulnerable families (about 55 crore beneficiaries). Eligibility is determined based on the Socio-Economic Caste Census (SECC) 2011 deprivation criteria. Beneficiaries can avail cashless treatment at any empanelled public or private hospital across India. The scheme covers pre-hospitalisation expenses up to 3 days and post-hospitalisation up to 15 days, including medicines and diagnostics. Beneficiaries can verify eligibility on pmjay.gov.in or by calling 14555. The Ayushman Card (e-card) is required to access services.`,
  },
  {
    title: "Pradhan Mantri Awas Yojana - Gramin (PMAY-G)",
    category: "Housing",
    body: `PMAY-G aims to provide pucca houses with basic amenities to all houseless households and households living in kutcha and dilapidated houses in rural areas by 2024. Financial assistance: Rs. 1.20 lakh in plain areas and Rs. 1.30 lakh in hilly/difficult areas, plus Rs. 12,000 for toilet construction under Swachh Bharat Mission. Eligibility is based on housing deprivation parameters from SECC 2011. Beneficiaries are also entitled to 90/95 days of unskilled wage employment under MGNREGA. Houses must be a minimum of 25 sq. m. with a hygienic cooking space.`,
  },
  {
    title: "Pradhan Mantri Jan Dhan Yojana (PMJDY)",
    category: "Financial Inclusion",
    body: `PMJDY is a National Mission on Financial Inclusion launched in August 2014 to provide universal banking access to every household. Benefits include: a basic savings bank account with no minimum balance, RuPay debit card with Rs. 2 lakh accident insurance cover, overdraft facility of up to Rs. 10,000 (for eligible accounts), and life cover of Rs. 30,000 for accounts opened between 15-Aug-2014 and 31-Jan-2015. Any Indian citizen above 10 years can open a Jan Dhan account at any bank branch or Bank Mitra outlet with Aadhaar, voter ID, or any officially valid document.`,
  },
  {
    title: "Sukanya Samriddhi Yojana (SSY)",
    category: "Women & Child",
    body: `SSY is a small deposit scheme for the girl child launched as part of Beti Bachao Beti Padhao. The account can be opened by a parent or legal guardian for a girl child below 10 years of age. Minimum deposit Rs. 250 per year, maximum Rs. 1.5 lakh per year. Current interest rate is 8.2% per annum (as of 2024), compounded annually. Tax benefits under Section 80C. The account matures 21 years from opening or on the marriage of the girl after 18 years. Partial withdrawal of up to 50% is allowed for higher education after age 18.`,
  },
  {
    title: "Pradhan Mantri Mudra Yojana (PMMY)",
    category: "Business & MSME",
    body: `PMMY provides loans up to Rs. 10 lakh to non-corporate, non-farm small/micro enterprises through Member Lending Institutions (banks, NBFCs, MFIs). Loans are categorised as: Shishu (up to Rs. 50,000), Kishore (Rs. 50,001 to Rs. 5 lakh), and Tarun (Rs. 5 lakh to Rs. 10 lakh). No collateral required. Interest rates are decided by the lending institution. Applicants must have a viable business plan in manufacturing, trading, services, or allied agriculture. Apply at any bank branch or via the udyamimitra.in portal.`,
  },
  {
    title: "Atal Pension Yojana (APY)",
    category: "Pension",
    body: `APY is a pension scheme for citizens aged 18 to 40 years, primarily targeted at unorganised sector workers. Subscribers receive a guaranteed minimum monthly pension of Rs. 1,000, Rs. 2,000, Rs. 3,000, Rs. 4,000, or Rs. 5,000 from the age of 60. Contribution amount depends on the chosen pension and joining age. The Government co-contributes 50% of the subscriber's contribution or Rs. 1,000 per year (whichever is lower) for 5 years for accounts opened between 1-Jun-2015 and 31-Mar-2016. Applicant must have a savings bank account and Aadhaar.`,
  },
  {
    title: "Pradhan Mantri Ujjwala Yojana (PMUY)",
    category: "Energy",
    body: `PMUY provides free LPG connections to women from BPL households to replace traditional cooking fuels. Launched in 2016, it has provided over 9 crore connections. Eligibility: adult woman from a poor household (SECC list, SC/ST, PMAY-G beneficiary, AAY, Forest dwellers, and other vulnerable categories). Benefits include a deposit-free LPG connection, first refill and stove free under Ujjwala 2.0, and subsidised refills via PAHAL DBT. Apply at any LPG distributor with Aadhaar, ration card, and bank account details.`,
  },
];

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const admin = createClient(SUPABASE_URL, SERVICE_ROLE);

    // Skip if already seeded
    const { count } = await admin.from("documents").select("*", { count: "exact", head: true }).eq("source_type", "seed");
    if ((count ?? 0) > 0) {
      return new Response(JSON.stringify({ skipped: true, message: "Already seeded" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let totalChunks = 0;
    for (const scheme of SCHEMES) {
      const { data: doc, error: docErr } = await admin.from("documents").insert({
        title: scheme.title,
        source_type: "seed",
        category: scheme.category,
        is_public: true,
        status: "ready",
      }).select().single();
      if (docErr) throw docErr;

      const chunks = chunkText(scheme.body, 800, 100);
      const rows = chunks.map((content, idx) => ({
        document_id: doc.id,
        user_id: null,
        is_public: true,
        category: scheme.category,
        chunk_index: idx,
        content,
        metadata: { title: scheme.title, source_type: "seed" },
      }));
      const { error: insErr } = await admin.from("document_chunks").insert(rows);
      if (insErr) throw insErr;
      totalChunks += chunks.length;
    }

    return new Response(JSON.stringify({ success: true, schemes: SCHEMES.length, chunks: totalChunks }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("seed error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});