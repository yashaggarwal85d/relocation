/* Journey data. Edit this file to change tasks; ids must stay stable so saved ticks keep working.
   who: her (Vanshika) | yash | both. d: date the task sits on the timeline (start or due). due: hard deadline.
   inr: estimated cost in rupees, aud: fee in A$ (A$1 ≈ ₹65). est: cost or date is an estimate.
   k: "m" milestone, "x" exam/deadline. done: already done as of 11 Dec 2026. */
window.PHASES = [
  { id: "p0", name: "Already done", span: "Oct – Dec 2026" },
  { id: "p1", name: "Groundwork", span: "Dec 2026 – Jan 2027" },
  { id: "p2", name: "Book, test, marry", span: "Jan – Apr 2027" },
  { id: "p3", name: "Written exam sprint", span: "Mar – Jun 2027" },
  { id: "p4", name: "Finish APEP", span: "Jul – Dec 2027" },
  { id: "p5", name: "Skills assessment and EOI", span: "Nov 2027 – Apr 2028" },
  { id: "p6", name: "Invitation to visa grant", span: "2028" },
  { id: "p7", name: "Wind down India", span: "After the grant" },
  { id: "p8", name: "First 30 days in Australia", span: "Landing" }
];

window.TASKS = [
  // ---------- p0 done ----------
  { id: "iap", p: "p0", who: "her", t: "IAP full Annual Certificate of Membership", d: "2026-11-15", where: "IAP portal", inr: 3000, est: 1, done: 1, n: "APC needs the full certificate for India-trained physios; provisional is not accepted." },
  { id: "dcpot-prov", p: "p0", who: "her", t: "DCPOT registration (provisional)", d: "2026-10-30", where: "Delhi Council for Physiotherapy & Occupational Therapy", inr: 0, done: 1, n: "Her legal licence to practise in Delhi. Still to be made permanent (see Groundwork)." },
  { id: "elig", p: "p0", who: "her", t: "APC Eligibility Assessment", d: "2026-12-03", where: "APC candidate portal", aud: 1170, done: 1, k: "m", l: "https://physiocouncil.com.au/for-physiotherapists/assessment-for-registration/eligibility-assessment/" },
  { id: "cst", p: "p0", who: "her", t: "Cultural Safety Training", d: "2026-12-05", where: "APC online, self-paced", aud: 242, done: 1 },
  { id: "interim", p: "p0", who: "her", t: "APC Interim Certificate received", d: "2026-12-10", where: "APC", inr: 0, done: 1, k: "m", n: "Valid 2 years (to about Dec 2028). APC can reissue it if it runs out mid-pathway. Unlocks supervised-practice jobs (482 backup)." },

  // ---------- p1 groundwork ----------
  { id: "dcpot-perm", p: "p1", who: "her", t: "Convert DCPOT registration from provisional to permanent", d: "2026-12-20", due: "2027-03-31", where: "DCPOT office, Delhi", inr: 2000, est: 1, n: "Keeps her experience legally clean for the 3-year bonus and makes the AHPRA good-standing letter straightforward. DCPOT is slow, so start now and chase monthly." },
  { id: "dcpot-ask", p: "p1", who: "her", t: "Ask DCPOT how it sends a good-standing certificate directly to AHPRA, and how long it takes", d: "2026-12-22", where: "DCPOT, by email or visit", inr: 0, n: "AHPRA wants certificates sent by the authority itself. Knowing DCPOT's process a year early avoids a 2028 delay." },
  { id: "study-start", p: "p1", who: "her", t: "Start light written-exam study: APC Written Assessment booklet + Physiotherapy Practice Thresholds", d: "2026-12-15", where: "Home, 45–60 min a day", inr: 0, l: "https://physiocouncil.com.au/international-physiotherapists/australian-physiotherapy-entry-pathway/written-assessment" },
  { id: "diag-mock", p: "p1", who: "her", t: "Take one diagnostic written-exam mock to find weak areas", d: "2026-12-28", where: "Online", inr: 3000, est: 1 },
  { id: "course", p: "p1", who: "her", t: "Decide on a written-exam prep course (optional; worth it mainly for the written)", d: "2027-01-10", where: "Online providers", inr: 50000, est: 1, n: "A failed sitting costs A$2,017 and 6 months, so a course is cheap insurance." },
  { id: "eng-mock", p: "p1", who: "her", t: "Scored English mock to see the gap to Superior (PTE L69 R70 W85 S88)", d: "2026-12-20", where: "Pearson scored practice test", inr: 3500, est: 1, l: "https://www.pearsonpte.com/pte-academic" },
  { id: "eng-prep", p: "p1", who: "her", t: "Daily English prep for the top band, writing and speaking first", d: "2026-12-15", where: "Home, 30 min a day", inr: 0 },
  { id: "passports", p: "p1", who: "both", t: "Check both passports are valid to at least 2031; renew now if not", d: "2026-12-18", where: "Passport Seva Kendra", inr: 1500, est: 1, n: "A renewal mid-visa means re-linking the new passport in ImmiAccount. Cheaper to do it now. She keeps her current surname until PR." },
  { id: "names", p: "p1", who: "her", t: "Audit every document for identical name spelling and date of birth", d: "2026-12-20", where: "Degree, mark sheets, passport, PAN, Aadhaar, IAP, DCPOT, payslips", inr: 0, n: "One mismatch can trigger a request for more information at APC, ACS or the visa stage." },
  { id: "y-refs", p: "p1", who: "yash", t: "Request detailed duties reference letters from TI and every past employer", d: "2027-01-05", due: "2027-05-31", where: "HR / managers", inr: 0, n: "Letterhead, dates, full-time hours, job title, 6–8 duty bullets, salary, signer's name and contact. ACS rejects generic letters. Statutory declaration from a colleague if HR won't list duties." },
  { id: "y-docs", p: "p1", who: "yash", t: "Collect Form 16, 26AS, payslips, PF passbook (EPFO), offer and relieving letters, degree and transcripts", d: "2027-01-10", where: "EPFO portal, income tax portal, college", inr: 0 },
  { id: "h-trail", p: "p1", who: "her", t: "Monthly: save payslip and matching bank credit for her salary", d: "2026-12-31", where: "Her clinic + bank", inr: 0, n: "Repeat every month until the visa is lodged. This is what proves her paid physio experience from 7 Apr 2025." },
  { id: "h-owner", p: "p1", who: "her", t: "Letter from the clinic owner explaining salary paid from a personal account", d: "2027-01-15", where: "Her clinic", inr: 0 },
  { id: "h-clinic", p: "p1", who: "her", t: "Get clinic registration proof (shop and establishment or GST certificate)", d: "2027-01-15", where: "Her clinic", inr: 0 },
  { id: "budget", p: "p1", who: "both", t: "Set up a savings plan for ₹27–31 lakh total, with a separate travel and exam fund", d: "2027-01-01", where: "Bank / sheet", inr: 0 },

  // ---------- p2 book, test, marry ----------
  { id: "book-written", p: "p2", who: "her", t: "Book the 10 June 2027 APEP Written Assessment on the day applications open", d: "2027-01-20", due: "2027-04-27", where: "APC candidate portal", aud: 2017, k: "x", n: "Window 20 Jan – 27 Apr 2027. Book early; don't wait for the deadline.", l: "https://physiocouncil.com.au/international-physiotherapists/australian-physiotherapy-entry-pathway/written-assessment" },
  { id: "eng-test", p: "p2", who: "her", t: "English test until Superior: IELTS 8 in every band, or PTE L69 R70 W85 S88", d: "2027-02-10", due: "2027-02-25", where: "PTE / IELTS centre, Delhi NCR", inr: 56700, est: 1, k: "x", n: "Budget 3 attempts at ₹18,900. Ideally done before the wedding. This is make-or-break: without it she drops to 70 or less and is unlikely to be invited. Valid 3 years for the EOI.", l: "https://www.pearsonpte.com/pte-academic" },
  { id: "wedding", p: "p2", who: "both", t: "Wedding", d: "2027-03-04", where: "", inr: 0, k: "m" },
  { id: "marriage-reg", p: "p2", who: "both", t: "Register the marriage and get the certificate", d: "2027-03-20", due: "2027-04-30", where: "SDM / Registrar of Marriages office", inr: 1000, est: 1, n: "Both passports, Aadhaar, wedding photos, invitation card, 2 witnesses. Order 2–3 certified copies." },
  { id: "evidence", p: "p2", who: "both", t: "Start a relationship evidence folder: photos, invitation card, guest list, chats, trips together", d: "2027-03-10", where: "Shared drive", inr: 0 },
  { id: "joint-bank", p: "p2", who: "both", t: "Open a joint bank account and route some shared spending through it", d: "2027-03-25", where: "Any bank", inr: 0 },
  { id: "address", p: "p2", who: "both", t: "Show a shared address: same address on Aadhaar, bank, rent agreement or utility bill", d: "2027-04-15", where: "Aadhaar centre, bank", inr: 100, est: 1 },
  { id: "nominee", p: "p2", who: "both", t: "Add each other as nominee: bank, PF, insurance, TI benefits", d: "2027-04-15", where: "Banks, EPFO, insurer, TI HR", inr: 0 },

  // ---------- p3 written exam sprint ----------
  { id: "w-1", p: "p3", who: "her", t: "Weeks 1–2: re-read the booklet and Practice Thresholds, timed diagnostic mock", d: "2027-03-15", where: "Home", inr: 0 },
  { id: "w-2", p: "p3", who: "her", t: "Weeks 3–8: MSK, neuro and cardiorespiratory, daily case-based MCQs, red flags and Australian guidelines", d: "2027-03-29", where: "Home", inr: 0 },
  { id: "w-3", p: "p3", who: "her", t: "Weeks 9–10: paediatrics, women's health, geriatrics, ethics, consent, scope of practice", d: "2027-05-10", where: "Home", inr: 0 },
  { id: "w-4", p: "p3", who: "her", t: "Weeks 11–12: full 2-paper mocks at 4:30am IST, the real exam hour in June", d: "2027-05-24", where: "Home", inr: 0, n: "9:00am Melbourne time is 4:30am IST in June (Australian winter)." },
  { id: "compat", p: "p3", who: "her", t: "Computer compatibility test for the remote exam", d: "2027-05-27", where: "Home setup: webcam, quiet room, wired internet", inr: 0, est: 1, n: "About 2 weeks before the exam, when APC invites her." },
  { id: "written", p: "p3", who: "her", t: "APEP Written Assessment", d: "2027-06-10", where: "Online from home (remote-proctored), 9:00am AEST", inr: 0, k: "x", n: "120 MCQs in 2 papers of 60, about 4 hours." },
  { id: "y-eng", p: "p3", who: "yash", t: "English test at Competent: IELTS 6 in every band, or PTE L47 R48 W51 S54", d: "2027-04-20", due: "2027-06-30", where: "PTE / IELTS centre", inr: 18900, k: "x", n: "Needed for her +10 partner points. Valid 3 years.", l: "https://www.pearsonpte.com/pte-academic" },
  { id: "y-acs", p: "p3", who: "yash", t: "Lodge ACS skills assessment as Software Engineer (261313)", d: "2027-06-15", due: "2027-08-31", where: "ACS online portal", aud: 1551, k: "x", n: "Fee is A$1,498 now, A$1,551 from 5 Jan 2027. Outcome is valid 24 months and must still be valid when she is invited, so don't lodge before June 2027.", l: "https://www.acs.org.au/msa.html" },

  // ---------- p4 finish APEP ----------
  { id: "w-result", p: "p4", who: "her", t: "Written result arrives (about 6 weeks)", d: "2027-07-22", where: "APC portal", inr: 0, est: 1, k: "m" },
  { id: "w-fallback", p: "p4", who: "her", t: "Only if she fails: apply for the 2 Dec 2027 sitting", d: "2027-07-25", due: "2027-10-19", where: "APC portal", aud: 2017, opt: 1, n: "The 2 Sep window closes 20 Jul, before results. Window for 2 Dec: 21 Jul – 19 Oct 2027. Pushes the EOI about 6 months." },
  { id: "y-acs-out", p: "p4", who: "yash", t: "ACS outcome received; note its expiry date (24 months)", d: "2027-08-31", where: "ACS portal", inr: 0, est: 1, k: "m" },
  { id: "naati", p: "p4", who: "her", t: "NAATI CCL Hindi test (+5 points)", d: "2027-08-10", due: "2027-10-31", where: "Online", aud: 814, k: "x", n: "Book once the written is done. Practise dialogues for 3–4 weeks.", l: "https://www.naati.com.au/ccl/" },
  { id: "cap-book", p: "p4", who: "her", t: "Book the Capability Assessment as soon as the written pass lands", d: "2027-07-25", where: "APC portal", aud: 2928 },
  { id: "cap-prep", p: "p4", who: "her", t: "Capability prep: talk cases out loud, tidy open-book notes, 3–5 mock vivas on video", d: "2027-08-01", where: "Home + a physio practising in Australia", inr: 15000, est: 1 },
  { id: "capability", p: "p4", who: "her", t: "APEP Capability Assessment (online oral, 1.5 hours)", d: "2027-09-10", where: "Online", inr: 0, est: 1, k: "x" },
  { id: "ws-book", p: "p4", who: "her", t: "Book the Clinical Workshop date the day Capability is passed (dates are limited)", d: "2027-09-25", where: "APC portal", aud: 1464, est: 1 },
  { id: "visitor", p: "p4", who: "her", t: "Apply for the Visitor visa (subclass 600) 1–2 months before the workshop", d: "2027-09-25", where: "ImmiAccount", aud: 250, n: "Leave letter from clinic, bank statements, workshop booking, return ticket, hotel booking. Add Yash too if he travels.", l: "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/visitor-600" },
  { id: "flights-ws", p: "p4", who: "her", t: "Book return flights Delhi – Melbourne", d: "2027-10-01", where: "Airline", inr: 75000, est: 1 },
  { id: "stay-ws", p: "p4", who: "her", t: "Book 5–6 nights near Hawthorn, Melbourne", d: "2027-10-01", where: "Hotel / Airbnb", inr: 55000, est: 1 },
  { id: "ins-ws", p: "p4", who: "her", t: "Travel insurance for the trip", d: "2027-10-10", where: "Insurer", inr: 3000, est: 1 },
  { id: "fx-ws", p: "p4", who: "her", t: "Forex card with about A$600 and an eSIM or roaming pack", d: "2027-10-15", where: "Bank forex card / eSIM app", inr: 42000, est: 1 },
  { id: "ws-skills", p: "p4", who: "her", t: "Workshop prep: hands-on techniques, safe handling, plain-English consent", d: "2027-10-01", where: "Her clinic", inr: 0 },
  { id: "workshop", p: "p4", who: "her", t: "APEP Clinical Workshop, Melbourne (1 day)", d: "2027-11-05", where: "APC, Hawthorn, Melbourne", inr: 0, est: 1, k: "x" },
  { id: "recruit", p: "p4", who: "her", t: "Use the trip: meet a recruiter or a sponsoring clinic", d: "2027-11-06", where: "Melbourne", inr: 0 },
  { id: "backup482", p: "p4", who: "her", t: "Backup: apply for sponsored supervised-practice jobs (482)", d: "2027-08-15", where: "Recruitment agencies", inr: 0, opt: 1, l: "https://academically.com/blogs/best-recruitment-agencies-for-overseas-physiotherapists-in-australia/" },
  { id: "final-cert", p: "p4", who: "her", t: "APC Final Certificate", d: "2027-11-25", where: "APC", inr: 0, est: 1, k: "m" },
  { id: "y-vest", p: "p4", who: "yash", t: "TI stock and cash vest; stay employed until it lands", d: "2027-12-31", where: "TI", inr: 0, est: 1, k: "m" },
  { id: "h-itr", p: "p4", who: "both", t: "File ITRs for FY 2026–27", d: "2027-07-31", due: "2027-07-31", where: "Income tax portal", inr: 0, n: "Her ITR is part of the experience evidence. File every year." },
  { id: "iap-renew", p: "p4", who: "her", t: "Renew IAP membership (yearly, until registered in Australia)", d: "2027-11-01", where: "IAP portal", inr: 3000, est: 1 },

  // ---------- p5 skills + EOI ----------
  { id: "skills-pr", p: "p5", who: "her", t: "Apply for APC Skills Assessment for Permanent Residence", d: "2027-11-28", where: "APC portal", aud: 1674, k: "x", n: "About 8–10 weeks. This is her visa skills assessment, separate from the Final Certificate.", l: "https://physiocouncil.com.au/international-physiotherapists/fees-and-processing-times" },
  { id: "exp-letter", p: "p5", who: "her", t: "Final experience letter with duties, hours and salary from her clinic", d: "2027-11-20", where: "Her clinic", inr: 0 },
  { id: "good-standing", p: "p5", who: "her", t: "Request DCPOT and IAP good-standing certificates, sent directly to AHPRA", d: "2027-12-01", where: "DCPOT + IAP", inr: 3000, est: 1, n: "Must be issued within 3 months of her AHPRA application. If AHPRA decides more than 6 months after the certificate date, she needs a new one." },
  { id: "skills-out", p: "p5", who: "her", t: "Skills assessment outcome", d: "2028-01-31", where: "APC", inr: 0, est: 1, k: "m" },
  { id: "ahpra", p: "p5", who: "her", t: "Apply for AHPRA general registration", d: "2028-02-01", where: "AHPRA online", inr: 46000, est: 1, n: "Application fee plus A$211 a year. So clinics can hire her as soon as PR is granted.", l: "https://www.physiotherapyboard.gov.au/Registration/Overseas-Practitioners.aspx" },
  { id: "marn", p: "p5", who: "both", t: "Optional: one-off points check by a registered migration agent (check the MARN)", d: "2028-01-20", where: "Video call", aud: 300, est: 1, opt: 1 },
  { id: "eoi", p: "p5", who: "her", t: "Lodge the EOI: 189 + 190 (South Australia, Tasmania) at 80 points", d: "2028-02-05", where: "SkillSelect", inr: 0, k: "x", n: "Claim partner points with Yash's ACS and English. Free to lodge.", l: "https://immi.homeaffairs.gov.au/visas/working-in-australia/skillselect" },
  { id: "state-roi", p: "p5", who: "her", t: "Register interest with South Australia and Tasmania if their portals need a separate ROI", d: "2028-02-10", where: "migration.sa.gov.au, Migration Tasmania", inr: 0, l: "https://migration.sa.gov.au/" },
  { id: "pts85", p: "p5", who: "her", t: "3 years' experience: check the EOI now shows 85 (90 for 190)", d: "2028-04-07", where: "SkillSelect", inr: 0, k: "m" },
  { id: "acs-expiry", p: "p5", who: "yash", t: "Only if not invited by early 2029: lodge a fresh ACS assessment about 3 months before the old one expires", d: "2029-03-01", where: "ACS online portal", aud: 1551, est: 1, opt: 1, n: "ACS has no renewal. An expired result means a new full application, and the outcome can differ. If it lapses before the invitation, partner points fall from 10 to 5. Once invited, later expiry doesn't matter." },
  { id: "watch", p: "p5", who: "both", t: "Watch each invitation round and the physio cutoff (75 in June 2026)", d: "2028-03-01", where: "SkillSelect rounds", inr: 0, l: "https://immi.homeaffairs.gov.au/visas/working-in-australia/skillselect/invitation-rounds" },

  // ---------- p6 invitation → grant ----------
  { id: "invite", p: "p6", who: "her", t: "Invitation to apply for the 189 (or 190 nomination)", d: "2028-06-15", where: "SkillSelect", inr: 0, est: 1, k: "m", n: "60 days from here to lodge." },
  { id: "forms", p: "p6", who: "both", t: "Fill Form 80 for both; gather birth certificates, passports, marriage certificate", d: "2028-06-20", where: "Home", inr: 0 },
  { id: "translate", p: "p6", who: "both", t: "Certified English translations of any Hindi documents", d: "2028-06-25", where: "NAATI-certified translator", inr: 5000, est: 1 },
  { id: "pcc", p: "p6", who: "both", t: "Indian police clearance certificates for both", d: "2028-06-25", where: "Passport Seva (PCC)", inr: 1000, n: "Any country lived in for 12+ months in the last 10 years also needs one." },
  { id: "visa", p: "p6", who: "both", t: "Lodge the 189 visa within 60 days of invitation, every document attached", d: "2028-07-10", due: "2028-08-14", where: "ImmiAccount", aud: 9205, est: 1, k: "x", n: "A$6,135 main + A$3,070 partner. Card surcharge about 1.4%. Upload Yash's ACS and English with his details." },
  { id: "medicals", p: "p6", who: "both", t: "Medicals at a panel clinic using the HAP ID from ImmiAccount", d: "2028-07-20", where: "Bupa panel clinic, Delhi/Gurugram", inr: 16000, est: 1, l: "https://immi.homeaffairs.gov.au/help-support/meeting-our-requirements/health/arrange-your-health-examinations" },
  { id: "s56", p: "p6", who: "both", t: "Answer any request for more information within the stated deadline", d: "2028-09-01", where: "ImmiAccount", inr: 0, opt: 1 },
  { id: "grant", p: "p6", who: "both", t: "PR GRANTED. Note the initial entry date", d: "2028-11-15", where: "ImmiAccount", inr: 0, est: 1, k: "m", n: "The initial entry date is usually 12 months from the earlier of the medicals and police certificates." },

  // ---------- p7 wind down India ----------
  { id: "cv", p: "p7", who: "both", t: "Rewrite CVs in Australian format, update LinkedIn location, set Seek alerts", d: "2028-11-20", where: "Seek, LinkedIn", inr: 0 },
  { id: "jobhunt", p: "p7", who: "both", t: "Job-hunt from India while still employed", d: "2028-11-25", where: "Seek, LinkedIn, recruiters", inr: 0 },
  { id: "apa", p: "p7", who: "her", t: "Join the APA and arrange professional indemnity insurance", d: "2028-12-01", where: "Australian Physiotherapy Association", inr: 25000, est: 1 },
  { id: "city", p: "p7", who: "both", t: "Pick the landing city (190 state if nominated there)", d: "2028-11-25", where: "", inr: 0 },
  { id: "notice", p: "p7", who: "yash", t: "Resign from TI, serve notice, collect relieving letter and full and final", d: "2029-01-05", where: "TI", inr: 0 },
  { id: "pf", p: "p7", who: "both", t: "Decide on PF: keep, transfer or withdraw; collect gratuity", d: "2029-01-20", where: "EPFO", inr: 0 },
  { id: "nri", p: "p7", who: "both", t: "Tell banks you are NRI: convert to NRO, open NRE, update KYC; keep one Indian SIM for OTPs", d: "2029-01-25", where: "Banks, telecom", inr: 0 },
  { id: "forex", p: "p7", who: "both", t: "Set up Wise or a forex card; plan the transfer of savings", d: "2029-01-25", where: "Wise / bank", inr: 0 },
  { id: "bank-au", p: "p7", who: "both", t: "Open an Australian bank account online before landing", d: "2029-01-28", where: "CommBank / ANZ / NAB migrant account", inr: 0 },
  { id: "idp", p: "p7", who: "both", t: "International Driving Permit", d: "2029-01-28", where: "RTO", inr: 1000 },
  { id: "health", p: "p7", who: "both", t: "Dental and eye check-up, prescriptions and vaccination records", d: "2029-01-28", where: "Clinic", inr: 8000, est: 1 },
  { id: "docs-pack", p: "p7", who: "both", t: "Scan and pack originals: degrees, marriage certificate, references, payslips", d: "2029-02-01", where: "Home", inr: 0 },
  { id: "flights-move", p: "p7", who: "both", t: "Book one-way flights for both, before the initial entry date", d: "2029-02-01", due: "2029-07-01", where: "Airline", inr: 120000, est: 1, k: "x" },
  { id: "baggage", p: "p7", who: "both", t: "Extra baggage or a small sea shipment", d: "2029-02-05", where: "Airline / shipper", inr: 25000, est: 1 },
  { id: "temp-stay", p: "p7", who: "both", t: "Book 3 weeks of temporary accommodation", d: "2029-02-05", where: "Airbnb / serviced apartment", aud: 2500, est: 1 },

  // ---------- p8 first 30 days ----------
  { id: "land", p: "p8", who: "both", t: "Land in Australia: PR activated", d: "2029-03-01", where: "Airport", inr: 0, est: 1, k: "m" },
  { id: "sim", p: "p8", who: "both", t: "Australian SIM", d: "2029-03-01", where: "Airport or shop", aud: 60, est: 1 },
  { id: "bank-act", p: "p8", who: "both", t: "Activate the bank account in branch with passports", d: "2029-03-02", where: "Branch", inr: 0 },
  { id: "tfn", p: "p8", who: "both", t: "Apply for a Tax File Number", d: "2029-03-02", where: "ATO online", inr: 0, l: "https://www.ato.gov.au/individuals-and-families/tax-file-number/apply-for-a-tfn" },
  { id: "medicare", p: "p8", who: "both", t: "Enrol in Medicare", d: "2029-03-05", where: "Services Australia", inr: 0, l: "https://www.servicesaustralia.gov.au/enrolling-medicare-if-you-are-migrant" },
  { id: "transport", p: "p8", who: "both", t: "Transport card (Myki, Opal, metroCARD or Green Card by city)", d: "2029-03-02", where: "Station", aud: 20, est: 1 },
  { id: "super", p: "p8", who: "both", t: "Choose a super fund and give its details to employers", d: "2029-03-10", where: "Online", inr: 0 },
  { id: "myGov", p: "p8", who: "both", t: "Create myGov and link ATO and Medicare", d: "2029-03-06", where: "my.gov.au", inr: 0 },
  { id: "rent", p: "p8", who: "both", t: "Lease a rental: bond plus first month", d: "2029-03-15", where: "realestate.com.au, domain.com.au", aud: 4500, est: 1 },
  { id: "setup", p: "p8", who: "both", t: "Furniture, kitchen and basics", d: "2029-03-20", where: "Kmart, IKEA, Marketplace", aud: 1500, est: 1 },
  { id: "living", p: "p8", who: "both", t: "Living-cost buffer for the first 3 months", d: "2029-03-01", where: "", aud: 10500, est: 1 },
  { id: "licence", p: "p8", who: "both", t: "Convert to a state driving licence (rules vary; usually within 3–6 months)", d: "2029-04-15", where: "State roads authority", aud: 100, est: 1 },
  { id: "gp", p: "p8", who: "both", t: "Register with a local GP", d: "2029-03-20", where: "Clinic near home", inr: 0 },
  { id: "ahpra-addr", p: "p8", who: "her", t: "Update AHPRA with her Australian address and start work", d: "2029-03-10", where: "AHPRA portal", inr: 0, k: "m" }
];

/* Fixed dates that are not tasks but shape the plan */
window.KEYDATES = [
  { d: "2027-01-05", t: "ACS fee rises to A$1,551" },
  { d: "2027-01-20", t: "Written applications open" },
  { d: "2027-03-04", t: "Wedding" },
  { d: "2027-04-27", t: "Written applications close" },
  { d: "2027-06-10", t: "Written exam" },
  { d: "2027-07-20", t: "Sep sitting window closes" },
  { d: "2027-10-19", t: "Dec sitting window closes" },
  { d: "2027-12-02", t: "Fallback written exam" },
  { d: "2028-04-07", t: "85 points" },
  { d: "2028-12-10", t: "Interim Certificate expires (approx.)" }
];
