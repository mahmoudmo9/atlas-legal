import React, { useState, useEffect, useMemo } from "react";

/* ---------- palette: civil register — ink, brass, verdigris on cool paper ---------- */
const C = {
  paper: "#E7EAE4", card: "#FAFBF8", ink: "#16232E", inkSoft: "#3D4E58",
  muted: "#6C7A75", line: "#CBD2C9",
  brass: "#A8842B", brassBg: "#F3EBD6",
  verd: "#2C7A6B", verdBg: "#DFEDE9",
  ox: "#8A3B39", oxBg: "#F2E2E1",
  slate: "#5A6B78", slateBg: "#E4E9EC",
  plum: "#6B4A7A", plumBg: "#EBE3F0",
  green: "#2E6F3E", greenBg: "#DFEDE2",
  amber: "#8A6A16", amberBg: "#F5EDD6",
};

/* subdomain status: y=کامل  p=جزئی  c=از حوزه دیگر  x=شکاف  b=غیرمدرکی */
const ST = {
  y: { fa: "کامل", c: C.brass, bg: C.brassBg, w: 1 },
  p: { fa: "جزئی", c: C.verd, bg: C.verdBg, w: 0.5 },
  c: { fa: "حوزه دیگر", c: C.slate, bg: C.slateBg, w: 1 },
  x: { fa: "شکاف", c: C.ox, bg: C.oxBg, w: 0 },
  b: { fa: "غیرمدرکی", c: C.muted, bg: "#E9ECE7", w: 0 },
};

const ROLE = {
  ladder: { fa: "پله", c: C.brass, bg: C.brassBg },
  main: { fa: "اصلی", c: C.brass, bg: C.brassBg },
  complement: { fa: "مکمل", c: C.verd, bg: C.verdBg },
  optional: { fa: "اختیاری", c: C.slate, bg: C.slateBg },
};

const IRMAP = {
  g: { dot: "🟢", fa: "احتمالاً از ایران", c: "#2E6F3E", bg: "#DFEDE2" },
  y: { dot: "🟡", fa: "با اصطکاک پرداخت", c: "#8A6A16", bg: "#F5EDD6" },
  r: { dot: "🔴", fa: "سفر یا محدودیت", c: "#8A3B39", bg: "#F2E2E1" },
  u: { dot: "⚪", fa: "بررسی‌نشده — باید مستقیم پرسید", c: "#5A6B78", bg: "#E4E9EC" },
};
const TIER = {
  base: { fa: "پایه", c: "#5A6B78", bg: "#E4E9EC" },
  edge: { fa: "تمایز", c: "#6B4A7A", bg: "#EBE3F0" },
};

/* wave: nw = افزوده نسخه ۲ · gf = افزوده رفع شکاف (نسخه ۳) · nd = حوزه جدید */
const STRUCT = { mono: "تک‌قطبی", dual: "دوقطبی", split: "چندپاره", young: "نابالغ", none: "بدون مدرک", pick: "انتخاب یکی" };

const SECTIONS = [
  { id: "A", fa: "صلاحیت وکالت در کشور مقصد" }, { id: "B", fa: "حل اختلاف" },
  { id: "C", fa: "تجارت و شرکت" }, { id: "D", fa: "تخصص‌های مکمل" }, { id: "E", fa: "زبان حقوقی" },
];

const SRC = {
  "SRA":"sra.org.uk","NY BOLE":"nybarexam.org","FLSC / NCA":"nca.legal","Law Society of Hong Kong":"hklawsoc.org.hk",
  "Law Society of Ireland":"lawsociety.ie","CIArb":"ciarb.org","CEDR":"cedr.com","WorldCC":"worldcc.com","FIDIC":"fidic.org",
  "University of London":"london.ac.uk","CGI":"cgi.org.uk","CIOT":"tax.org.uk","WIPO":"wipo.int","IAPP":"iapp.org",
  "ACAMS":"acams.org","ICC (Hague)":"icc-cpi.int","TOLES":"toleslegal.com","CIOL":"ciol.org.uk","IELTS":"ielts.org",
};
const srcOf = (body) => SRC[body] || null;

/* منابع مطالعاتی هر حوزه — bok: سند مرجع رسمی، bk: کتاب، fr: رایگان، nt: نکته */
const STUDY = {
1: { bok:"SQE1 و SQE2 Assessment Specifications (رایگان از SRA) ⭐ · نمونه سؤال‌های رسمی SRA (رایگان)",
  bk:["Smith, Bailey & Gunn on the Modern English Legal System","Elliott & Quinn — Contract Law","Elliott & Quinn — Tort Law","Smith, Hogan & Ormerod's Criminal Law"],
  fr:["sqe.sra.org.uk — مشخصات آزمون و نمونه سؤال ⭐","BAILII — رأی‌های انگلستان (رایگان)","legislation.gov.uk — متن قوانین (رایگان)"],
  nt:"SQE1 دو بخش FLK1 و FLK2 دارد؛ حقوق ملکی، جزایی، قرارداد و حل اختلاف دقیقاً روی حوزه‌های کاری شماست. مشکل آزمون نیست؛ دسترسی به آزمون از ایران است. SRA تغییر مشخصات SQE1 را از سپتامبر ۲۰۲۶ اعلام کرده؛ نسخه جاری را از سایت بگیرید." },

2: { bok:"New York Board of Law Examiners — Foreign Legal Education Requirements (22 NYCRR §520.6) ⭐ · فهرست کلاس‌های تأییدشده NYU برای LLM",
  bk:["Emanuel Law Outlines (سری آمادگی MBE)","نمونه سؤال‌های رسمی NCBE برای MBE و MPRE"],
  fr:["nybarexam.org — شرایط و فرم‌های رسمی ⭐","NY Law Course و NY Law Exam (آنلاین، رایگان برای شرکت‌کنندگان)"],
  nt:"مسیر نیویورک بدون LLM حضوری ۲۴ واحدی (در دانشگاه آمریکایی) معمولاً بسته است، چون آموزش حقوق ایران بر پایه کامن‌لا نیست؛ قضاوت نهایی با ارزیابی BOLE است. پیش از هر هزینه، درخواست ارزیابی رسمی مدرک را بدهید." },

3: { bok:"FLSC National Requirement و سیاست NCA (ژوئن ۲۰۲۶) ⭐ — nca.legal",
  bk:["Constitutional Law of Canada — Peter Hogg","Canadian Contract Law — Swan & Adamski"],
  fr:["nca.legal — برنامه درسی هر آزمون (رایگان) ⭐","CanLII — رأی‌ها و قوانین کانادا (رایگان) ⭐"],
  nt:"از ۲۰۲۶ زبان (غربالگری Versant یا IELTS General/CELPIP/PTE Core) و درس اجباری حقوق و مردمان بومی اضافه شده است. NCA فقط شما را برای ورود به کانون وکلای استانی آماده می‌کند؛ آزمون کانون استان جداست." },

4: { bok:"OLQE 2026 Information Package (Law Society of Hong Kong) · QLTT Syllabus (Law Society of Ireland)",
  bk:["Hong Kong Civil Procedure (White Book)","منابع رسمی هر آزمون (در بسته اطلاعات)"],
  fr:["HKLII — رأی‌ها و قوانین هنگ‌کنگ (رایگان)","lawsociety.ie — Syllabus و Certificate of Eligibility"],
  nt:"هنگ‌کنگ و ایرلند دو مسیر کوچک‌ترند و فقط وقتی ارزش دارند که مقصد مهاجرت‌تان باشند. استرالیا و سنگاپور در این بررسی چک نشدند." },

5: { bok:"UNCITRAL Model Law (۲۰۰۶) ⭐ · کنوانسیون نیویورک ۱۹۵۸ ⭐ · قواعد ICC ۲۰۲۱ · قواعد LCIA ۲۰۲۰ · IBA Rules on Taking of Evidence ⭐",
  bk:["Redfern and Hunter on International Arbitration ⭐ شروع","Gary Born — International Commercial Arbitration ⭐⭐ مرجع نهایی","Fouchard Gaillard Goldman on International Commercial Arbitration","Blackaby et al."],
  fr:["Kluwer Arbitration Blog (رایگان)","CIArb Practice Guidelines (رایگان) ⭐","متن کامل کنوانسیون نیویورک و Model Law از UNCITRAL (رایگان)","ICC Dispute Resolution Statistics (سالانه، رایگان)"],
  nt:"CIArb تنها نهاد داوری با منشور سلطنتی است. دیپلم ورود می‌خواهد: پنج سال تجربه حرفه‌ای و آشنایی با داوری. دیپلم اول، بعد مصاحبه همتایان برای FCIArb (ظرف دو سال)." },

6: { bok:"Singapore Convention on Mediation (۲۰۱۸) · CEDR Mediator Handbook",
  bk:["Getting to Yes — Fisher & Ury ⭐","Mediation: Principles, Process, Practice — Boulle","The Mediator's Handbook — Beer & Packard"],
  fr:["CEDR Mediation Simulator (رایگان، پیش از دوره)","Harvard PON — مقالات مذاکره (بخشی رایگان)"],
  nt:"میانجی‌گری در خانواده، قراردادهای ملکی و تجاری روی کار روزمره شما اثر مستقیم دارد. CEDR عملی و ارزیابی‌محور است؛ CIArb حقوقی‌تر است. یکی از دو را بگیرید." },

7: { bok:"UNIDROIT Principles of International Commercial Contracts ⭐ رایگان · CISG (متن UN) ⭐ رایگان · FIDIC Red/Yellow/Silver Book · WorldCC Contracting Principles",
  bk:["Treitel — The Law of Contract","Goode on Commercial Law","Schlechtriem & Schwenzer — Commentary on the CISG ⭐","Van den Bossche & Zdouc — The Law and Policy of the WTO"],
  fr:["Pace CISG Database ⭐ رایگان","UNCITRAL Legal Texts (رایگان)","WTO e-learning (رایگان؛ بدون گواهی برای خودآموزان)","BAILII (رایگان)"],
  nt:"WorldCC و FIDIC در اطلس مدارک اصلی هم آمده‌اند؛ اینجا فقط یک بار حساب کنید. Graduate Diploma دانشگاه لندن پایه کامن‌لا می‌دهد اگر مسیر انگلستان یا کانادا را در نظر دارید." },

8: { bok:"UK Corporate Governance Code (FRC) ⭐ رایگان · OECD/G20 Principles of Corporate Governance ⭐ رایگان · Companies Act 2006",
  bk:["Gower's Principles of Modern Company Law","Company Law — Davies & Worthington"],
  fr:["CGI Student Resources (با عضویت دانشجویی)","legislation.gov.uk — Companies Act 2006 (رایگان)"],
  nt:"برای شرکت بازرگانی خودتان و مشاوره شرکتی کاربرد مستقیم دارد. معافیت وکلا از Company Law و Strategy بستگی به عضویت در نهاد مورد قبول CGI دارد؛ کانون ایران ممکن است در فهرست نباشد." },

9: { bok:"OECD Model Tax Convention ⭐ · OECD Transfer Pricing Guidelines ⭐ (هر دو رایگان)",
  bk:["Introduction to the Law of Double Taxation Conventions — Lang","Klaus Vogel on Double Taxation Conventions (مرجع سنگین)"],
  fr:["OECD Tax Treaties (رایگان)","CIOT — ADIT syllabus و گزارش ممتحنان (رایگان)"],
  nt:"برای تجارت فرامرزی و ساختار شرکت مفید است، برای وکالت خانواده و ملکی نه. اختیاری کنید مگر بازرگانی بین‌المللی مسیر اصلی‌تان باشد." },

10: { bok:"Paris Convention · Berne Convention · TRIPS ⭐ (متن‌ها رایگان از WIPO و WTO)",
  bk:["WIPO Intellectual Property Handbook ⭐ رایگان","Cornish & Llewelyn — Intellectual Property"],
  fr:["WIPO Academy DL-001 و DL-101 ⭐ رایگان","WIPO Lex — قوانین ملی (رایگان)"],
  nt:"برای وکیلی که فنی نیست، مدرک حرفه‌ای معتبر در مالکیت فکری محدود است؛ WIPO رایگان است و برای شروع کافی. مسیر وکیل ثبت اختراع بدون مدرک فنی بسته است." },

11: { bok:"GDPR (EUR-Lex) ⭐ رایگان · EDPB Guidelines ⭐ رایگان · IAPP CIPP/E Body of Knowledge (رایگان)",
  bk:["European Data Protection Law — Kuner et al.","The EU GDPR: A Practical Guide — Voigt & von dem Bussche"],
  fr:["EDPB Guidelines (رایگان)","IAPP Resource Center (بخشی رایگان)"],
  nt:"آزمون IAPP از طریق Pearson VUE است و Pearson از ۸ سپتامبر ۲۰۲۶ برای ساکنان ایران آزمون را متوقف کرده؛ تا برگشت مجوز، فقط خودآموزی با GDPR و رهنمودهای EDPB عملی است." },

12: { bok:"FATF 40 Recommendations ⭐ رایگان · OFAC SDN و FAQs · قطع‌نامه‌های شورای امنیت و مقررات تحریمی اتحادیه اروپا",
  bk:["مراجعه به منابع حوزه ۱۵ اطلس مدارک اصلی"],
  fr:["FATF Guidance (رایگان)","Wolfsberg Principles (رایگان)"],
  nt:"CAMS و CGSS در اطلس اصلی هم هستند و اینجا فقط ارجاع‌اند. برای وکیل ایرانی مشاور تجارت، دانش تحریم بیش از هر مدرکی ارزش دارد." },

13: { bok:"Rome Statute ⭐ · ICC Rules of Procedure and Evidence ⭐ (متن‌ها رایگان از icc-cpi.int)",
  bk:["Cassese's International Criminal Law","Schabas — The International Criminal Court: A Commentary on the Rome Statute"],
  fr:["ICC Legal Tools Database (رایگان) ⭐","Guide for Applicants — ICC List of Counsel (رایگان)"],
  nt:"ICC مدرک نیست؛ یک فهرست پذیرش است با ۱۰ سال تجربه کیفری مرتبط برای Lead Counsel و ۸ سال برای Associate. زبان انگلیسی یا فرانسوی روان لازم است." },

14: { bok:"کنوانسیون‌های HCCH: ربودن کودک ۱۹۸۰ · حمایت از کودک ۱۹۹۶ · نفقه ۲۰۰۷ ⭐ (متن رایگان از hcch.net)",
  bk:["HCCH Practical Handbook on the Operation of the 1980 Child Abduction Convention (رایگان) ⭐"],
  fr:["hcch.net — متن کنوانسیون‌ها و راهنماهای عملی (رایگان) ⭐","BAILII (رایگان)"],
  nt:"برای خانواده، ملکی و جزایی داخلی مدرک بین‌المللی هم‌سطح وجود ندارد. این بخش با کنوانسیون‌های لاهه و تمرین عملی پر می‌شود نه مدرک." },

15: { bok:"IELTS Academic (British Council / IDP) · TOLES Specification · CIOL DPSI Qualification Specification",
  bk:["Introduction to International Legal English — Krois-Lindner","Legal Writing in Plain English — Bryan Garner ⭐","Garner's Modern English Usage"],
  fr:["TOLES — دوره‌های تعاملی رایگان آمادگی","CIOL DPSI Specification (رایگان)"],
  nt:"IELTS دروازه برخی مسیرهای بالاست (CIArb، CGI، NCA). TOLES گواهی تخصصی زبان حقوقی است و مکمل IELTS است نه جایگزینش. DPSI گزینه فارسی–انگلیسی دارد اما برای وکیل مسیر مترجم است نه وکالت." },
};

const D = [
{ n:1, s:"A", fa:"انگلستان و ولز — SQE", alt:"وکیل رسمی (Solicitor) بدون اقامت قبلی", st:"mono", vd:"تنها مسیر ورود سریع به وکالت انگلستان برای وکیل خارجی، بدون دوره اقامتی اجباری. آزمون کتبی در مراکز بین‌المللی ممکن است، اما شفاهی SQE2 فقط در انگلستان یا ولز است و ثبت‌نام Pearson از ایران متوقف است.",
  sub:[["حقوق تجارت و شرکت‌ها (FLK1)","y"],["حل اختلاف","y"],["قرارداد و مسئولیت مدنی","y"],["نظام حقوقی انگلستان","y"],["حقوق ملکی و زمین (FLK2)","y"],["ارث و وصیت","y"],["حقوق جزایی و آیین آن","y"],["دو سال تجربه کاری واجد شرایط (QWE)","b"],["صلاحیت اخلاقی و شخصیتی SRA","b"]],
  c:[{k:"1a",code:"SQE1",nm:"Solicitors Qualifying Examination — SQE1",b:"SRA",r:"main",y:.8,tr:"uk",ir:"r",tier:"base",cx:{e:"£2,006 (از ۲۰۲۶–۲۷؛ قبلاً £1,934)",m:"ندارد",r:"—",n:"دوره آمادگی اختیاری و جدا از هزینه آزمون است (قیمت تأییدنشده). ثبت‌نام مستقیم از Pearson VUE ممکن نیست و جا به صورت اولین‌نفر اختصاص می‌یابد",v:1},b1:2600,b2:6500},
     {k:"1b",code:"SQE2",nm:"Solicitors Qualifying Examination — SQE2",b:"SRA",r:"main",y:.8,tr:"uk",ir:"r",tier:"base",cx:{e:"£3,086 (برای ثبت‌نام از اکتبر ۲۰۲۶)",m:"ندارد",r:"—",n:"بخش شفاهی باید در انگلستان یا ولز برگزار شود. QWE دو ساله هر جای دنیا ممکن است ولی باید وکیل انگلستان امضا کند",v:1},b1:4000,b2:7500}],
  fix:"قبل از هر پرداخت، ارزیابی هم‌ارزی مدرک حقوق ایران را از ENIC بریتانیا بگیرید؛ SRA همین را می‌خواهد (مدرک غیربریتانیایی با ENIC یا سطح ۶ EQF).",
  extra:"📖 بدون آزمون ولی لازم: دو سال QWE با امضای یک solicitor انگلستان · بررسی صلاحیت اخلاقی SRA · ⚠ وضعیت Pearson: از ۸ سپتامبر ۲۰۲۶ برای ساکنان ایران متوقف؛ اگر محل اقامت اصلی بیرون از ایران ثابت شود استثنا دارد" },

{ n:2, s:"A", fa:"آمریکا — ایالت نیویورک", alt:"Bar نیویورک برای وکیل خارجی", st:"mono", vd:"فقط اگر مقصد قطعی آمریکا باشد. LLM حضوری ۲۴ واحدی هزینه و ویزای سنگین دارد و تنها خود آزمون ارزان‌ترین بخش آن است.",
  sub:[["ارزیابی مدرک خارجی (BOLE)","b"],["LLM حضوری در آمریکا","y"],["آزمون یکنواخت UBE","y"],["اخلاق حرفه‌ای MPRE","y"],["دوره و آزمون NY Law","y"],["۵۰ ساعت pro bono","b"],["صلاحیت شخصی و مصاحبه","b"]],
  c:[{k:"2a",code:"US LLM (24 credits)",nm:"Master of Laws — in-person, 24 credits, NY Rule 520.6",b:"NY BOLE",r:"main",y:1,tr:"us",ir:"r",tier:"base",cx:{e:"~$50,000–90,000 (تخمین برای برنامه‌های حضوری آمریکا؛ تأییدنشده)",m:"ویزای تحصیلی",r:"—",n:"فقط واحدهای حضوری شمرده می‌شوند. ظرف ۲۴ ماه باید تمام شود",v:0},b1:50000,b2:90000},
     {k:"2b",code:"NY Bar (UBE + MPRE)",nm:"New York Bar Admission — foreign-educated lawyer",b:"NY BOLE",r:"main",y:.8,tr:"us",ir:"r",tier:"base",cx:{e:"$750 هزینه ثبت‌نام برای وکلای خارجی (تأییدشده) + هزینه UBE و MPRE (تأییدنشده)",m:"ندارد",r:"—",n:"دوره ۱۷ ساعته NY Law و آزمون ۵۰ سؤالی باز",v:0},b1:1500,b2:3500}],
  fix:"موعد ارزیابی BOLE: ۱ اکتبر برای آزمون ژوئیه و ۱ مه برای فوریه. NYU یک سال زودتر پیشنهاد می‌کند.",
  extra:"📖 بدون آزمون ولی لازم: گواهی حضور دانشگاه · Skills competency (§520.18) · affidavit ۵۰ ساعت pro bono · مصاحبه کمیته شخصیت" },

{ n:3, s:"A", fa:"کانادا — NCA", alt:"ارزیابی وکیل خارجی و ورود به کانون استان", st:"mono", vd:"مسیر مهاجرت‌پذیرتر از آمریکا. NCA فقط تکلیف را معلوم می‌کند (کدام درس‌ها را باید بگذرانید)، بعدش آزمون کانون استان و دوره کارآموزی هم هست.",
  sub:[["ارزیابی مدرک (NCA)","y"],["آزمون‌های جبرانی (حقوق اساسی، جزایی، قرارداد، ملکی)","y"],["زبان انگلیسی یا فرانسه","b"],["درس حقوق و مردمان بومی","y"],["آزمون و کارآموزی کانون استان","x"]],
  c:[{k:"3a",code:"NCA Certificate of Qualification",nm:"NCA Assessment and Challenge Exams",b:"FLSC / NCA",r:"main",y:2,ir:"u",tier:"base",cx:{e:"مبلغ فعلی تأیید نشد (اطلاعیه ۲۰۱۹: CAD 350 — قدیمی)",m:"—",r:"—",n:"غربالگری زبان Versant حداقل ۶۱ در هزینه ارزیابی است؛ IELTS General ۷ در هر بخش یا CELPIP ۹ یا PTE Core پذیرفته می‌شود",v:0}},
     {k:"3b",code:"Indigenous Law and Peoples",nm:"Indigenous Law and Peoples requirement (CPLED or NCA-approved course)",b:"FLSC / NCA",r:"complement",y:.15,ir:"u",tier:"base",cx:{e:"قیمت تأییدنشده",m:"—",r:"—",n:"ماژول شش‌هفته‌ای CPLED آنلاین است یا درس دانشکده حقوق تأییدشده NCA",v:0}}],
  fix:"از ۲۰۲۶ زبان و درس بومی اجباری شده است. پیش از ثبت‌نام، سیاست NCA (ژوئن ۲۰۲۶) را روی خودشان بخوانید.",
  avoid:"آزمون و کارآموزی هر استان جدا از NCA است و در این اطلس نیامده." },

{ n:4, s:"A", fa:"سایر کشورها", alt:"هنگ‌کنگ · ایرلند", st:"pick", vd:"فقط وقتی مقصدتان باشند. هر دو مسیر کوچک‌اند و شرایطشان جدا از SQE است.",
  sub:[["هنگ‌کنگ — OLQE","y"],["ایرلند — QLTT","y"],["استرالیا و سنگاپور","x"]],
  c:[{k:"4a",code:"OLQE (Hong Kong)",nm:"Overseas Lawyers Qualification Examination",b:"Law Society of Hong Kong",r:"optional",y:.8,ir:"u",tier:"base",cx:{e:"HK$6,600 هزینه ثبت‌نام (تأییدشده)؛ تکرار هم HK$6,600",m:"—",r:"—",n:"از ۲۰۲۶ آزمون رایانه‌ای می‌شود. تجربه حقوقی ۱۰ سال اخیر شمرده می‌شود. باید همه Headها را بگذرانید",v:1},b1:850,b2:1700},
     {k:"4b",code:"QLTT (Ireland)",nm:"Qualified Lawyers Transfer Test",b:"Law Society of Ireland",r:"optional",y:.6,ir:"u",tier:"base",cx:{e:"قیمت تأیید نشد",m:"—",r:"—",n:"نیازمند Certificate of Eligibility؛ فهرست کشورهای واجد شرایط را در سایتشان ببینید",v:0}}],
  fix:"استرالیا و سنگاپور را بررسی نکردم؛ اگر مقصدتان است، قبل از هر تصمیم جدا بررسی شود." },

{ n:5, s:"B", fa:"داوری بین‌المللی", alt:"داوری تجاری · CIArb", st:"mono", vd:"CIArb تنها نهاد داوری با منشور سلطنتی است و مدرکش جهانی شناخته می‌شود. بیشترین هم‌خوانی با کار شما: قرارداد، بازرگانی و حل اختلاف.",
  sub:[["حقوق و رویه داوری بین‌المللی","y"],["قرارداد داوری و صلاحیت","y"],["ادله و رویه جلسه","y"],["نگارش رأی داوری","y"],["قواعد ICC و LCIA","p"],["اجرای رأی (کنوانسیون نیویورک)","y"],["حقوق تعهدات (قرارداد و مسئولیت مدنی)","y"]],
  c:[{k:"5a",code:"CIArb Diploma in International Commercial Arbitration",nm:"Global Diploma in International Commercial Arbitration (virtual)",b:"CIArb",r:"main",y:1,ir:"u",tier:"base",dup:1,cx:{e:"از £5,600 با VAT (نرخ ۲۰۲۵؛ نرخ ۲۰۲۶ هنوز منتشر نشده)",m:"عضویت CIArb ~£200 سالانه (تأییدنشده)",r:"سالانه",n:"چهار هفته تدریس · دسترسی ۱۸ ماه · پنج سال سابقه حرفه‌ای و تجربه در داوری لازم است · نیمه اول هزینه بازپرداخت‌ناپذیر · مبلغ اطلس اصلی (£3,000–5,000) قدیمی است",v:1},b1:7300,b2:9500},
     {k:"5c",code:"FCIArb",nm:"Fellow of the Chartered Institute of Arbitrators (peer interview)",b:"CIArb",r:"complement",y:.2,ir:"u",tier:"edge",dup:1,cx:{e:"مصاحبه همتایان؛ هزینه تأییدنشده",m:"—",r:"—",n:"بعد از دیپلم، حداکثر ظرف دو سال",v:0}},
     {k:"5b",code:"Accelerated Route to Fellowship — International Arbitration",nm:"Accelerated Route to Fellowship in International Arbitration",b:"CIArb",r:"optional",y:.15,ir:"u",tier:"base",cx:{e:"قیمت منتشر نشده",m:"—",r:"—",n:"پنج روز دوره با ارزیابی؛ حداقل پنج سال تجربه عملی ADR لازم است",v:0}},
     {k:"5d",code:"C.Arb",nm:"Chartered Arbitrator",b:"CIArb",r:"optional",y:1.5,ir:"u",tier:"edge",dup:1,cx:{e:"شرایط و هزینه تأییدنشده",m:"—",r:"—",n:"پس از FCIArb؛ شرایط در سایت CIArb بررسی شود",v:0}}],
  fix:"اگر پنج سال تجربه داوری ندارید، اول دوره آمادگی و تجربه عملی (داور ثالث، کارشناس) بسازید؛ ورود به دیپلم بدون آن رد می‌شود.",
  extra:"📖 بدون مدرک ولی لازم: IBA Rules on Taking of Evidence · کنوانسیون نیویورک ۱۹۵۸ · قواعد ICC و LCIA · تمرین در Vis Moot (مدرک نیست ولی شبکه‌سازی عالی)" },

{ n:6, s:"B", fa:"میانجی‌گری", alt:"CEDR · CIArb", st:"dual", vd:"CEDR عملی‌تر و ارزیابی‌محور است، CIArb حقوقی‌تر. یکی از دو را بگیرید؛ هم‌پوشانی زیاد است.",
  sub:[["اصول میانجی‌گری","y"],["مراحل جلسه میانجی‌گری","y"],["مذاکره تجاری","p"],["میانجی‌گری خانوادگی","x"],["اعتبار حرفه‌ای (ثبت در فهرست)","p"]],
  c:[{k:"6a",code:"CEDR Accredited Mediator",nm:"CEDR-Accredited Mediator Skills Training",b:"CEDR",r:"main",y:.15,ir:"u",tier:"base",cx:{e:"قیمت روی سایت نیست؛ باید از training@cedr.com بپرسید",m:"MyCEDR — شرایط تأییدنشده",r:"—",n:"پنج روز حضوری (لندن، دوبلین، پاریس، دبی)؛ روز ۴ و ۵ دو میانجی‌گری ارزیابی‌شده",v:0}},
     {k:"6b",code:"CIArb Certificate in Mediation",nm:"Certificate in Commercial Mediation",b:"CIArb",r:"complement",y:.25,ir:"u",tier:"base",dup:1,cx:{e:"تأییدنشده",m:"—",r:"—",n:"در اطلس اصلی هم آمده؛ با CEDR هم‌پوشانی دارد",v:0}}],
  fix:"میانجی‌گری خانوادگی با CEDR پوشش داده نمی‌شود؛ مدرک خاصش (در بریتانیا Family Mediation Council) را بررسی نکردم.",
  avoid:"هر دو مدرک را نگیرید (هم‌پوشانی بالا)" },

{ n:7, s:"C", fa:"حقوق قرارداد و تجارت بین‌المللی", alt:"قرارداد · CISG · WTO · FIDIC", st:"split", vd:"ستون شغل بازرگانی شما. WorldCC و FIDIC در اطلس اصلی هم هستند و دوبار حساب نمی‌شوند. دانشگاه لندن پایه کامن‌لا می‌دهد.",
  sub:[["مبانی قرارداد (کامن‌لا)","y"],["مدیریت قرارداد تجاری","y"],["قرارداد مهندسی و پیمانکاری (FIDIC)","y"],["CISG و فروش بین‌المللی","p"],["حقوق تجارت جهانی (WTO)","p"],["Incoterms و اسناد حمل","c"],["تحریم و کنترل صادرات","c"]],
  c:[{k:"7a",code:"WorldCC Advanced",nm:"Contract and Commercial Management Advanced Practitioner",b:"WorldCC",r:"main",y:.3,ir:"y",tier:"base",dup:1},
     {k:"7b",code:"FIDIC Contract Manager",nm:"FIDIC Certified Contract Manager",b:"FIDIC",r:"complement",y:.25,ir:"y",tier:"base",dup:1,cx:{e:"~$1,500–3,000",m:"ندارد",r:"هر ۳ سال",n:"در اطلس اصلی تأییدنشده بود",v:0,b1:1500,b2:3000},b1:1500,b2:3000},
     {k:"7c",code:"University of London Graduate Diploma in Commercial Law",nm:"Graduate Diploma in Commercial Law",b:"University of London",r:"optional",y:1,ir:"u",tier:"base",tr:"uk",cx:{e:"قیمت در صفحه رسمی نبود",m:"—",r:"—",n:"آنلاین؛ ۱ تا ۵ سال؛ نسخه توسط شش دانشکده حقوق دانشگاه لندن؛ اکنون ثبت‌نام بسته است",v:0}}],
  fix:"WTO e-learning رایگان است ولی خودآموزان گواهی نمی‌گیرند؛ فقط برای یادگیری.",
  extra:"📖 بدون مدرک ولی لازم: UNIDROIT Principles · CISG · Incoterms 2020 · WTO e-learning" },

{ n:8, s:"C", fa:"حاکمیت شرکتی و حقوق شرکت‌ها", alt:"منشور سلطنتی CGI", st:"mono", vd:"برای شرکت بازرگانی خودتان و مشاوره شرکتی. هفت درس، هر کدام آزمون سه‌ساعته؛ معافیت وکلا ممکن است ولی به عضویت در نهاد مورد قبول CGI بستگی دارد.",
  sub:[["حقوق شرکت‌ها","y"],["انطباق و اداره شرکت","y"],["گزارش مالی برای غیرمالی‌ها","y"],["حاکمیت شرکتی","y"],["استراتژی","y"],["مدیریت ریسک","y"],["پویایی هیئت‌مدیره","y"]],
  c:[{k:"8a",code:"CGI Qualifying Programme",nm:"Chartered Governance Qualifying Programme",b:"CGI",r:"main",y:2.5,ir:"u",tier:"edge",tr:"uk",cx:{e:"£100 منابع آنلاین به‌ازای هر درس + £350–600 تدریس به‌ازای هر درس",m:"عضویت دانشجویی لازم است",r:"—",n:"آزمون‌ها ژوئن و نوامبر. انگلیسی IELTS 6 به بالا. معافیت وکلای عضو Bar Council یا Law Society از Company Law و Strategy",v:1},b1:3000,b2:7000}],
  fix:"مدرک بعد از برنامه GradCG است، رسمی‌شدن Chartered نیاز به تجربه دارد.",
  avoid:"IoD Chartered Director (جداگانه؛ در این بررسی نیامد)" },

{ n:9, s:"C", fa:"مالیات بین‌المللی", alt:"ADIT · CIOT", st:"mono", vd:"برای ساختار شرکت و تجارت فرامرزی؛ برای وکالت خانواده و ملکی نه. اختیاری‌تر از مدارک دیگر این اطلس.",
  sub:[["اصول مالیات بین‌المللی","y"],["قراردادهای دوگانه مالیاتی","y"],["قیمت‌گذاری انتقالی","p"],["مالیات داخلی ایران","x"]],
  c:[{k:"9a",code:"ADIT",nm:"Advanced Diploma in International Taxation",b:"CIOT",r:"main",y:1,ir:"u",tier:"edge",tr:"uk",cx:{e:"£303 ثبت‌نام + £278 ورود به آزمون (به‌ازای هر آزمون یا یک‌جا؟ تأییدنشده) — سه آزمون",m:"ندارد",r:"—",n:"آزمون ژوئن و دسامبر؛ مراکز آزمون در سراسر جهان طبق ACCA. حدود ۱۴۰ ساعت درس اجباری + ۲۰۰ ساعت به‌ازای هر درس انتخابی",v:0},b1:1500,b2:2500}],
  fix:"اگر مسیرتان وکالت خانواده و ملکی است، این حوزه را فعلاً نگیرید.",
  avoid:"CTA (مالیات داخلی انگلستان) · TEP" },

{ n:10, s:"D", fa:"مالکیت فکری", alt:"WIPO · علائم تجاری", st:"young", vd:"برای وکیل غیرفنی، مدرک حرفه‌ای معتبر در این حوزه کم است. WIPO رایگان است و برای شروع کافی.",
  sub:[["مبانی مالکیت فکری","y"],["علائم تجاری","p"],["حق مؤلف","p"],["اختراع (PCT)","p"],["اجرا و مالکیت فکری در قراردادها","x"]],
  c:[{k:"10a",code:"WIPO DL-101",nm:"General Course on Intellectual Property (WIPO Academy)",b:"WIPO",r:"ladder",y:.15,ir:"g",tier:"base",cx:{e:"رایگان (طبق صفحه WIPO)",m:"ندارد",r:"—",n:"گواهی: صفحه رسمی درباره صدور گواهی چیزی نگفت",v:1},b1:0,b2:0},
     {k:"10b",code:"WIPO Advanced DL Courses",nm:"WIPO Academy advanced distance learning (DL-201 copyright, DL-301/302 industrial property, etc.)",b:"WIPO",r:"optional",y:.2,ir:"u",tier:"base",cx:{e:"با هزینه؛ مبلغ در صفحه رسمی نبود",m:"—",r:"—",n:"فهرست کدها در صفحه آمده؛ عناوین را در سایت WIPO تأیید کنید",v:0}}],
  fix:"مدرک مسیر وکیل ثبت اختراع بدون پیشینه فنی بسته است؛ برای علائم تجاری، نهادهای ملی (مثل CITMA) را بررسی کنید — در این گزارش بررسی نشد." },

{ n:11, s:"D", fa:"حریم خصوصی و حفاظت داده", alt:"IAPP · GDPR", st:"split", vd:"IAPP استاندارد جهانی است، اما آزمون از طریق Pearson VUE است و از ۸ سپتامبر ۲۰۲۶ برای ساکنان ایران متوقف است. فعلاً فقط خودآموزی.",
  sub:[["حقوق حفاظت داده اروپا (GDPR)","y"],["انتقال بین‌المللی داده","y"],["مدیریت برنامه حریم خصوصی","y"],["حکمرانی هوش مصنوعی","c"]],
  c:[{k:"11a",code:"CIPP/E",nm:"Certified Information Privacy Professional / Europe",b:"IAPP",r:"main",y:.4,ir:"r",tier:"edge",cx:{e:"$550 (اعضا و غیراعضا یکسان؛ تأییدشده)",m:"تمدید دو ساله (مبلغ تأییدنشده)",r:"هر ۲ سال",n:"آزمون از خانه (OnVue) یا مرکز Pearson VUE؛ هزینه تکرار در صفحه رسمی نبود",v:1},b1:550,b2:1100},
     {k:"11b",code:"CIPM",nm:"Certified Information Privacy Manager",b:"IAPP",r:"optional",y:.3,ir:"r",tier:"edge",cx:{e:"قیمت تأییدنشده",m:"—",r:"—",n:"مدیریت برنامه حریم خصوصی؛ با CIPP/E هم‌پوشانی کم",v:0}}],
  fix:"AIGP در اطلس مدارک اصلی (حوزه ۳۸) است.",
  avoid:"CIPP/US (مگر مقصد آمریکا باشد)" },

{ n:12, s:"D", fa:"تحریم، تطبیق و ضدپولشویی", alt:"ارجاع به اطلس مدارک اصلی", st:"mono", vd:"برای وکیل مشاور تجارت ایرانی، دانش تحریم از هر مدرکی ارزشمندتر است. هر دو مدرک در اطلس اصلی هم آمده‌اند.",
  sub:[["چارچوب AML/CFT","c"],["تحریم و کنترل صادرات","c"],["تطبیق شرکتی","c"],["حقوق تحریم برای حل اختلاف و قرارداد","x"]],
  c:[{k:"12a",code:"CGSS",nm:"Certified Global Sanctions Specialist",b:"ACAMS",r:"main",y:.4,ir:"y",tier:"edge",dup:1,b1:1500,b2:2200},
     {k:"12b",code:"CAMS",nm:"Certified Anti-Money Laundering Specialist",b:"ACAMS",r:"optional",y:.5,ir:"y",tier:"base",dup:1,cx:{e:"~$1,795 عضو (شامل منابع)",m:"ACAMS ~$395 سالانه",r:"هر ۳ سال",n:"از اطلس اصلی؛ ۲۰۲۶ را روی سایت تأیید کنید",v:0,b1:1795,b2:2500},b1:1795,b2:2500}],
  fix:"اطلس اصلی را برای وضعیت پرداخت ACAMS مرور کنید؛ آنجا 🟡 داده شده بود." },

{ n:13, s:"D", fa:"حقوق کیفری بین‌المللی", alt:"ICC · حقوق بشر", st:"none", vd:"مدرک آزمونی وجود ندارد؛ ورود فهرست وکلای دیوان کیفری بین‌المللی است و مبتنی بر سابقه است. شغل کیفری شما پایه خوبی است.",
  sub:[["حقوق کیفری بین‌المللی","b"],["آیین دادرسی ICC","b"],["حقوق بشر","x"]],
  c:[{k:"13a",code:"ICC List of Counsel",nm:"International Criminal Court — List of Counsel",b:"ICC (Hague)",r:"optional",y:.3,ir:"u",tier:"edge",cx:{e:"هزینه‌ای ذکر نشده",m:"—",r:"—",n:"حداقل ۱۰ سال تجربه کیفری مرتبط برای Lead Counsel و ۸ سال برای Associate · انگلیسی یا فرانسوی روان · گواهی عدم سوءپیشینه از هر کشور تابعیت یا اقامت",v:1}}],
  fix:"موضوعات مهم دیگر (حقوق بشر، حقوق کیفری مهاجرین) در این بررسی نیامدند." },

{ n:14, s:"D", fa:"خانواده، ملکی و جزایی داخلی", alt:"حوزه‌های کاری روزانه شما", st:"none", vd:"برای این سه حوزه، مدرک بین‌المللی هم‌سطحی وجود ندارد. کنوانسیون‌های لاهه و رأی‌های خارجی را بدون مدرک بخوانید.",
  sub:[["ربودن کودک (لاهه ۱۹۸۰)","b"],["حمایت از کودک (لاهه ۱۹۹۶)","b"],["نفقه فرامرزی (لاهه ۲۰۰۷)","b"],["انتقال ملک بین‌المللی","x"],["حقوق جزایی تطبیقی","x"]],
  c:[],
  fix:"IAML (انجمن بین‌المللی وکلای خانواده) را بررسی نکردم؛ اگر دعوت‌نامه‌ای باشد، فقط پس از پرونده‌های فرامرزی ممکن است.",
  extra:"📖 بدون مدرک ولی ارزشمند: کنوانسیون‌های HCCH · Practical Handbooks لاهه · BAILII و CanLII برای رأی‌های کامن‌لا" },

{ n:15, s:"E", fa:"زبان حقوقی و ترجمه", alt:"IELTS · TOLES · DPSI", st:"split", vd:"IELTS دروازه چند مسیر بالاست. TOLES گواهی تخصصی زبان حقوقی است و مکمل است. DPSI گزینه فارسی–انگلیسی دارد.",
  sub:[["انگلیسی عمومی دانشگاهی","y"],["انگلیسی حقوقی","y"],["ترجمه حقوقی","p"],["مترجمی شفاهی حقوقی","p"]],
  c:[{k:"15a",code:"TOLES",nm:"Test of Legal English Skills (Higher / Advanced)",b:"TOLES",r:"main",y:.15,ir:"u",tier:"base",cx:{e:"قیمت آزمون در صفحه رسمی نبود؛ بازبینی نتیجه £100",m:"ندارد",r:"—",n:"آنلاین و با نظارت دوربین؛ گواهی منقضی نمی‌شود؛ جایگزین IELTS نیست",v:0}},
     {k:"15b",code:"IELTS Academic",nm:"IELTS Academic",b:"IELTS",r:"ladder",y:.2,ir:"u",tier:"base",cx:{e:"قیمت تأییدنشده",m:"—",r:"—",n:"ETS، Duolingo و PTE برای ایران متوقف شده‌اند؛ وضعیت IELTS را روی سایت و مرکز محلی بپرسید",v:0}},
     {k:"15c",code:"DPSI Law",nm:"Diploma in Public Service Interpreting — Law (English–Farsi)",b:"CIOL",r:"optional",y:.5,ir:"u",tier:"edge",cx:{e:"قیمت در صفحه رسمی نبود",m:"—",r:"—",n:"فارسی در جلسه نوامبر ۲۰۲۶ با مسیر حقوقی ذکر شده؛ کاملاً آنلاین؛ دو بار در سال",v:0}}],
  fix:"DPSI مسیر مترجم شفاهی است، نه وکالت.",
  avoid:"CIOL DipTrans (فارسی در این بررسی تأیید نشد)" },
];

const ORPHANS = [
  { fa: "خواندن رأی‌ها و قوانین اصلی", note: "BAILII، CanLII و legislation.gov.uk رایگان‌اند و روزانه از هر کتابی کاراترند" },
  { fa: "نگارش حقوقی انگلیسی", note: "Garner — Legal Writing in Plain English · مدرک ندارد، تمرین و بازخورد می‌خواهد" },
  { fa: "وکالت شفاهی و استدلال", note: "Vis Moot و جلسه‌های شبیه‌سازی؛ مدرک نیست ولی رزومه و شبکه می‌دهد" },
  { fa: "متون مرجع تجارت", note: "UNIDROIT Principles · CISG · کنوانسیون نیویورک · Incoterms — بدون مدرک و در مذاکره فوری کارآمد" },
  { fa: "شبکه‌سازی حرفه‌ای", note: "عضویت IBA و CIArb برای فرصت‌هاست نه فقط عنوان" },
];

const fmt = (n) => n >= 1000 ? `$${(n/1000).toFixed(n >= 10000 ? 0 : 1)}k` : `$${n}`;
const RANK = { ladder: 0, main: 1, complement: 2, optional: 3 };
const byRole = (a, b) => (RANK[a.r] ?? 9) - (RANK[b.r] ?? 9);
const cov = (d) => Math.round((d.sub.reduce((a, [, s]) => a + ST[s].w, 0) / d.sub.length) * 100);

const MIN = new Set(D.flatMap((d) => d.c.filter((c) => c.r === "main" && c.tr !== "us" && !c.nw && !c.gf).map((c) => c.k)));
const MID = new Set(D.flatMap((d) => d.c.filter((c) => c.tr !== "us" && c.r !== "optional" && !c.gf).map((c) => c.k)));
const ALL = new Set(D.flatMap((d) => d.c.filter((c) => c.tr !== "us").map((c) => c.k)));
const BALANCED = new Set([
  ...D.flatMap((d) => d.c.filter((c) => c.r === "main" && c.tr !== "us" && c.tier === "base" && !c.nw && !c.gf).map((c) => c.k)),
  ...D.flatMap((d) => d.c.filter((c) => c.tier === "edge" && (c.r === "main" || c.r === "complement")).map((c) => c.k)),
]);
const TOTAL = D.reduce((a, d) => a + d.c.length, 0);
const NSUB = D.reduce((a, d) => a + d.sub.length, 0);

export default function Atlas() {
  const [picked, setPicked] = useState(() => new Set());
  const [open, setOpen] = useState(() => new Set());
  const [openCost, setOpenCost] = useState(() => new Set());
  const [openStudy, setOpenStudy] = useState(() => new Set());
  const [q, setQ] = useState("");
  const [sec, setSec] = useState("all");
  const [track, setTrack] = useState("all");
  const [view, setView] = useState("all");
  const [tier, setTier] = useState("all");
  const [ir, setIr] = useState("all");
  const [costOnly, setCostOnly] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const r = await window.storage.get("legal-atlas-v1");
        if (r && r.value) setPicked(new Set(JSON.parse(r.value)));
      } catch (e) { /* first run */ }
    })();
  }, []);

  const save = async (next) => {
    setPicked(next);
    try { await window.storage.set("legal-atlas-v1", JSON.stringify([...next])); } catch (e) { /* session only */ }
  };

  const toggle = (k) => { const n = new Set(picked); n.has(k) ? n.delete(k) : n.add(k); save(n); };
  const toggleOpen = (n) => { const s = new Set(open); s.has(n) ? s.delete(n) : s.add(n); setOpen(s); };
  const toggleCost = (k) => { const s = new Set(openCost); s.has(k) ? s.delete(k) : s.add(k); setOpenCost(s); };
  const toggleStudy = (n) => { const s = new Set(openStudy); s.has(n) ? s.delete(n) : s.add(n); setOpenStudy(s); };

  const stats = useMemo(() => {
    let years = 0; const covered = new Set();
    D.forEach((d) => d.c.forEach((c) => { if (picked.has(c.k)) { years += c.y; covered.add(d.n); } }));
    const avg = Math.round(D.reduce((a, d) => a + cov(d), 0) / D.length);
    const strong = D.filter((d) => cov(d) >= 85).length;
    const gaps = D.reduce((a, d) => a + d.sub.filter(([, s]) => s === "x").length, 0);
    let base = 0, edge = 0, green = 0, bMin = 0, bMax = 0, unpriced = 0;
    D.forEach((d) => d.c.forEach((c) => {
      if (!picked.has(c.k)) return;
      c.tier === "edge" ? edge++ : base++;
      if (c.ir === "g") green++;
      if (c.b1) { bMin += c.b1; bMax += c.b2; } else { unpriced++; }
    }));
    const edgePct = picked.size ? Math.round((edge / picked.size) * 100) : 0;
    const priced = D.reduce((a, d) => a + d.c.filter((c) => c.cx).length, 0);
    return { count: picked.size, years: years.toFixed(1), covered, avg, strong, gaps, base, edge, edgePct, green, priced, bMin, bMax, unpriced };
  }, [picked]);

  const visible = D.filter((d) => {
    if (sec !== "all" && d.s !== sec) return false;
    if (view === "gaps" && !d.sub.some(([, s]) => s === "x")) return false;
    if (view === "new" && !d.c.some((c) => c.nw)) return false;
    if (view === "gf" && !d.c.some((c) => c.gf)) return false;
    if (!q.trim()) return true;
    const hay = (d.fa + d.alt + d.n + d.c.map((c) => c.code + c.b + (c.nm || "")).join(" ") + d.sub.map((s) => s[0]).join(" ")).toLowerCase();
    return hay.includes(q.trim().toLowerCase());
  }).filter((d) => (tier === "all" && ir === "all" && !costOnly) ? true : d.c.some((c) => (tier === "all" || c.tier === tier) && (ir === "all" || c.ir === ir) && (!costOnly || c.cx)));

  const showC = (c) => {
    if (!(track === "all" || !c.tr || c.tr === track)) return false;
    if (tier !== "all" && c.tier !== tier) return false;
    if (ir !== "all" && c.ir !== ir) return false;
    if (costOnly && !c.cx) return false;
    return true;
  };

  const Btn = ({ on, onClick, children, tone }) => (
    <button onClick={onClick} className="px-3 py-1.5 text-xs"
      style={{ background: on ? (tone || C.ink) : C.card, color: on ? C.paper : C.inkSoft, border: `1px solid ${on ? (tone || C.ink) : C.line}` }}>
      {children}
    </button>
  );

  return (
    <div dir="rtl" style={{ background: C.paper, color: C.ink, minHeight: "100%", fontFamily: "Vazirmatn, system-ui, sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;500;700;900&family=IBM+Plex+Mono:wght@400;500;600&display=swap');
        .mono{font-family:'IBM Plex Mono',monospace;direction:ltr;unicode-bidi:embed}
        .row:hover{background:#F0F2ED}
        .bar{transition:width 320ms ease}
        input[type=checkbox]{accent-color:${C.brass};width:15px;height:15px;cursor:pointer}
        button{font-family:inherit}
        *:focus-visible{outline:2px solid ${C.brass};outline-offset:2px}
        @media (prefers-reduced-motion:reduce){.bar{transition:none}}
      `}</style>

      <div className="max-w-5xl mx-auto px-4 py-6">
        <header className="mb-5">
          <div className="flex items-baseline justify-between flex-wrap gap-2">
            <h1 className="text-2xl font-black tracking-tight">اطلس مدارک حقوق و وکالت بین‌المللی</h1>
            <span className="mono text-xs" style={{ color: C.muted }}>{D.length} DOMAINS · {TOTAL} CREDENTIALS · {NSUB} SUBDOMAINS</span>
          </div>
          <p className="text-sm mt-1" style={{ color: C.inkSoft }}>
            {D.length} حوزه · {TOTAL} مدرک و مسیر · مسیر صلاحیت وکالت در انگلستان، آمریکا، کانادا و دیگران، حل اختلاف، تجارت، مالکیت فکری و حریم خصوصی. وضعیت دسترسی از ایران برای هر مورد، با تأکید بر آنچه از منبع رسمی تأیید شده و آنچه نه.
          </p>
        </header>

        <section className="p-4 mb-5" style={{ background: C.card, border: `1px solid ${C.line}` }}>
          <div className="flex gap-6 flex-wrap mb-4">
            {[
              { v: stats.count, l: "مدرک انتخاب‌شده", c: C.brass },
              { v: stats.years, l: "سال تخمینی (جمع ساده)", c: C.verd },
              { v: `${stats.covered.size}/${D.length}`, l: "حوزه شروع‌شده", c: C.ink },
              { v: `${stats.strong}/${D.length}`, l: "حوزه بالای ۸۵٪", c: C.plum },
              { v: `${stats.edgePct}%`, l: "سهم لایه تمایز (هدف ۳۰٪)", c: C.plum },
              { v: stats.count ? `${fmt(stats.bMin)}–${fmt(stats.bMax)}` : "—", l: "بودجه تخمینی انتخاب‌ها", c: C.green },
              { v: stats.gaps, l: "شکاف باقی‌مانده", c: C.ox },
            ].map((s, i) => (
              <div key={i}>
                <div className="mono text-2xl font-semibold leading-none" style={{ color: s.c }}>{s.v}</div>
                <div className="text-xs mt-1" style={{ color: C.muted }}>{s.l}</div>
              </div>
            ))}
          </div>
          {stats.count > 0 && (
            <div className="mb-4 p-3 text-xs" style={{ background: C.greenBg, border: `1px solid ${C.green}` }}>
              <div className="flex flex-wrap gap-x-5 gap-y-1" style={{ color: C.ink }}>
                <span><strong className="mono">{fmt(stats.bMin)} – {fmt(stats.bMax)}</strong> بودجه تخمینی {stats.count} مدرک انتخاب‌شده</span>
                <span style={{ color: C.inkSoft }}>میانگین هر مدرک: <span className="mono">{fmt(Math.round((stats.bMin + stats.bMax) / 2 / Math.max(stats.count, 1)))}</span></span>
                {stats.years > 0 && <span style={{ color: C.inkSoft }}>سالانه (تقسیم بر مدت): <span className="mono">{fmt(Math.round((stats.bMin + stats.bMax) / 2 / Math.max(parseFloat(stats.years), 1)))}</span></span>}
                {stats.unpriced > 0 && <span style={{ color: C.amber }}>{stats.unpriced} مدرک بدون برآورد — عدد واقعی بالاتر است</span>}
              </div>
              <div className="text-[10px] mt-1.5" style={{ color: C.muted }}>
                شامل آزمون، عضویت اولیه و آموزش معمول · بدون تمدید سالانه، سفر و ویزا
              </div>
            </div>
          )}

          <div className="flex gap-[3px] flex-wrap">
            {D.map((d) => (
              <div key={d.n} title={`${d.n}. ${d.fa} — ${cov(d)}%`}
                style={{ width: 18, height: 8, background: stats.covered.has(d.n) ? C.brass : cov(d) >= 85 ? C.line : C.oxBg }} />
            ))}
          </div>
          <p className="text-xs mt-3" style={{ color: C.muted }}>
            جمع ساده است — با موازی‌کاری واقع‌بینانه، حدود یک‌سوم این عدد.
          </p>
        </section>

        <section className="mb-5 flex flex-col gap-3">
          <div className="flex gap-2 flex-wrap items-center">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="جستجوی حوزه، مدرک یا زیرشاخه…"
              className="px-3 py-2 text-sm flex-1 min-w-[180px]"
              style={{ background: C.card, border: `1px solid ${C.line}`, color: C.ink }} />
            {[{ id: "all", fa: "هر دو مسیر" }, { id: "uk", fa: "بریتانیایی" }, { id: "us", fa: "آمریکایی" }].map((t) => (
              <Btn key={t.id} on={track === t.id} onClick={() => setTrack(t.id)}>{t.fa}</Btn>
            ))}
          </div>

          <div className="flex gap-2 flex-wrap">
            <Btn on={sec === "all"} onClick={() => setSec("all")}>همه بخش‌ها</Btn>
            {SECTIONS.map((s) => <Btn key={s.id} on={sec === s.id} onClick={() => setSec(s.id)}>{s.fa}</Btn>)}
          </div>

          <div className="flex gap-2 flex-wrap items-center">
            <Btn on={view === "all"} onClick={() => setView("all")}>همه حوزه‌ها</Btn>
            <Btn on={view === "gaps"} onClick={() => setView("gaps")} tone={C.ox}>شکاف باقی‌مانده</Btn>
          </div>

          <div className="flex gap-2 flex-wrap items-center">
            <span className="text-xs" style={{ color: C.muted }}>لایه:</span>
            <Btn on={tier === "all"} onClick={() => setTier("all")}>هر دو</Btn>
            <Btn on={tier === "base"} onClick={() => setTier("base")} tone={C.slate}>پایه</Btn>
            <Btn on={tier === "edge"} onClick={() => setTier("edge")} tone={C.plum}>تمایز</Btn>
            <span className="mx-1 text-xs" style={{ color: C.muted }}>|</span>
            <span className="text-xs" style={{ color: C.muted }}>دسترسی:</span>
            <Btn on={ir === "all"} onClick={() => setIr("all")}>همه</Btn>
            <Btn on={ir === "g"} onClick={() => setIr("g")} tone={C.green}>🟢 کم‌اصطکاک</Btn>
            <Btn on={ir === "y"} onClick={() => setIr("y")} tone={C.amber}>🟡 متوسط</Btn>
            <Btn on={ir === "r"} onClick={() => setIr("r")} tone={C.ox}>🔴 دشوار</Btn>
            <Btn on={ir === "u"} onClick={() => setIr("u")} tone={C.slate}>⚪ بررسی‌نشده</Btn>
            <span className="mx-1 text-xs" style={{ color: C.muted }}>|</span>
            <Btn on={costOnly} onClick={() => setCostOnly(!costOnly)} tone={C.green}>$ فقط دارای هزینه</Btn>
          </div>

          <div className="flex gap-2 flex-wrap items-center">
            <span className="text-xs" style={{ color: C.muted }}>نسخه:</span>
            <button onClick={() => save(new Set(MIN))} className="px-3 py-1.5 text-xs" style={{ background: C.brassBg, color: C.brass, border: `1px solid ${C.brass}` }}>حداقلی</button>
            <button onClick={() => save(new Set(MID))} className="px-3 py-1.5 text-xs" style={{ background: C.verdBg, color: C.verd, border: `1px solid ${C.verd}` }}>فشرده</button>
            <button onClick={() => save(new Set(BALANCED))} className="px-3 py-1.5 text-xs" style={{ background: C.plumBg, color: C.plum, border: `1px solid ${C.plum}` }}>متوازن ۷۰-۳۰</button>
            <button onClick={() => save(new Set(ALL))} className="px-3 py-1.5 text-xs" style={{ background: C.card, color: C.inkSoft, border: `1px solid ${C.line}` }}>کامل</button>
            <button onClick={() => save(new Set())} className="px-3 py-1.5 text-xs" style={{ background: C.oxBg, color: C.ox, border: `1px solid ${C.ox}` }}>پاک کردن</button>
          </div>
        </section>

        <div className="grid gap-3">
          {visible.map((d) => {
            const pct = cov(d);
            const started = stats.covered.has(d.n);
            const isOpen = open.has(d.n);
            return (
              <article key={d.n} style={{ background: C.card, border: `1px solid ${started ? C.brass : C.line}` }}>
                <div className="px-4 pt-3 pb-2">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div>
                      <div className="flex items-baseline gap-2">
                        <span className="mono text-xs font-semibold" style={{ color: C.muted }}>{String(d.n).padStart(2, "0")}</span>
                        <h2 className="text-base font-bold">{d.fa}</h2>
                      </div>
                      <p className="text-xs mt-0.5" style={{ color: C.muted }}>{d.alt}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {d.hot && <span className="text-[10px] px-1.5 py-0.5" style={{ background: C.greenBg, color: C.green }}>بالاترین بازده</span>}
                      {d.nd && <span className="text-[10px] px-1.5 py-0.5" style={{ background: C.slateBg, color: C.slate }}>حوزه جدید</span>}
                      {d.c.some((c) => c.gf) && <span className="text-[10px] px-1.5 py-0.5" style={{ background: C.plumBg, color: C.plum }}>رفع شکاف</span>}
                      <span className="text-xs px-2 py-0.5" style={{
                        background: d.st === "dual" ? C.verdBg : d.st === "mono" ? C.brassBg : C.slateBg,
                        color: d.st === "dual" ? C.verd : d.st === "mono" ? C.brass : C.slate,
                      }}>{STRUCT[d.st]}</span>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center gap-2">
                    <div className="flex-1 h-1.5" style={{ background: C.line }}>
                      <div className="bar h-1.5" style={{ width: `${pct}%`, background: pct >= 85 ? C.brass : pct >= 60 ? C.verd : C.ox }} />
                    </div>
                    <span className="mono text-xs" style={{ color: C.inkSoft }}>{pct}%</span>
                  </div>
                </div>

                {d.vd && (
                  <p className="px-4 pb-2 text-xs leading-relaxed" style={{ color: C.ink, borderRight: `2px solid ${C.brass}`, paddingRight: 10, margin: "0 16px 8px 0" }}>
                    {d.vd}
                  </p>
                )}
                {d.dual && <p className="px-4 pb-2 text-xs leading-relaxed" style={{ color: C.verd }}>{d.dual}</p>}

                <div style={{ borderTop: `1px solid ${C.line}` }}>
                  {[...d.c].sort(byRole).filter(showC).map((c) => (
                   <div key={c.k}>
                    <label className="row flex items-center gap-3 px-4 py-2 cursor-pointer" style={{ borderBottom: `1px solid ${C.paper}` }}>
                      <input type="checkbox" checked={picked.has(c.k)} onChange={() => toggle(c.k)} />
                      <span className="flex-1 min-w-0">
                        <span className="mono text-sm font-medium">
                          {c.code}
                          {c.nw && <span style={{ color: C.verd }}> ＋</span>}
                          {c.gf && <span style={{ color: C.plum }}> ◆</span>}
                          {c.dup && <span className="text-[10px] px-1 mr-1" style={{ background: C.slateBg, color: C.slate }}> در اطلس اصلی هم هست</span>}
                        </span>
                        {c.nm && <span className="block text-[11px] leading-tight truncate" style={{ color: C.muted, direction: "ltr", textAlign: "right" }}>{c.nm}</span>}
                      </span>
                      <span className="text-xs hidden sm:inline shrink-0" style={{ color: C.muted }}>{c.b}</span>
                      {srcOf(c.b) && (
                        <a href={`https://${srcOf(c.b)}`} target="_blank" rel="noopener noreferrer"
                           onClick={(e) => e.stopPropagation()}
                           className="mono text-[10px] hidden lg:inline shrink-0"
                           style={{ color: C.slate, textDecoration: "underline", textUnderlineOffset: 2 }}
                           title={`سایت رسمی ${c.b}`}>{srcOf(c.b)}</a>
                      )}
                      <a href={`https://duckduckgo.com/?q=${encodeURIComponent(c.code + " " + c.b + " certification")}`}
                         target="_blank" rel="noopener noreferrer"
                         onClick={(e) => e.stopPropagation()}
                         className="text-[11px] shrink-0" style={{ color: C.slate }} title="جستجوی این مدرک">⌕</a>
                      <span title={IRMAP[c.ir].fa} className="text-[11px] shrink-0">{IRMAP[c.ir].dot}</span>
                      <span className="text-[10px] px-1.5 py-0.5 hidden sm:inline" style={{ background: TIER[c.tier].bg, color: TIER[c.tier].c }}>{TIER[c.tier].fa}</span>
                      {c.tr && <span className="text-[10px] px-1.5 py-0.5" style={{ background: C.slateBg, color: C.slate }}>{c.tr === "uk" ? "بریتانیا" : "آمریکا"}</span>}
                      <span className="text-[10px] px-1.5 py-0.5" style={{ background: ROLE[c.r].bg, color: ROLE[c.r].c }}>{ROLE[c.r].fa}</span>
                      {c.cx && (
                        <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleCost(c.k); }}
                          className="mono text-[10px] px-1.5 py-0.5 shrink-0"
                          style={{ background: c.cx.v ? C.greenBg : C.amberBg, color: c.cx.v ? C.green : C.amber, border: `1px solid ${c.cx.v ? C.green : C.amber}` }}
                          title="نمایش هزینه">$</button>
                      )}
                      <span className="mono text-xs w-9 text-left" style={{ color: C.inkSoft }}>{c.y}y</span>
                    </label>
                    {c.cx && openCost.has(c.k) && (
                      <div className="px-4 py-3 text-xs" style={{ background: "#F4F6F1", borderBottom: `1px solid ${C.paper}` }}>
                        <div className="grid gap-1.5">
                          <div className="flex gap-2"><span style={{ color: C.muted, minWidth: 74 }}>آزمون</span><span className="mono" style={{ direction: "ltr" }}>{c.cx.e}</span></div>
                          <div className="flex gap-2"><span style={{ color: C.muted, minWidth: 74 }}>عضویت</span><span className="mono" style={{ direction: "ltr" }}>{c.cx.m}</span></div>
                          <div className="flex gap-2"><span style={{ color: C.muted, minWidth: 74 }}>تمدید</span><span>{c.cx.r}</span></div>
                          {c.b1 && <div className="flex gap-2"><span style={{ color: C.muted, minWidth: 74 }}>برآورد کل</span><span className="mono" style={{ direction: "ltr", color: C.green }}>{fmt(c.b1)} – {fmt(c.b2)}</span></div>}
                          {c.cx.n && <div className="flex gap-2"><span style={{ color: C.muted, minWidth: 74 }}>یادداشت</span><span style={{ color: C.inkSoft }}>{c.cx.n}</span></div>}
                          <div className="text-[10px] pt-1" style={{ color: c.cx.v ? C.green : C.amber }}>
                            {c.cx.v ? "✓ از منابع رسمی یا چند منبع مستقل استخراج شده" : "⚠ تخمینی — پیش از اقدام تأیید کنید"}
                          </div>
                        </div>
                      </div>
                    )}
                   </div>
                  ))}
                </div>

                <div className="flex" style={{ borderTop: `1px solid ${C.paper}` }}>
                  <button onClick={() => toggleOpen(d.n)} className="flex-1 px-4 py-2 text-xs text-right"
                    style={{ color: C.slate }}>
                    {isOpen ? "بستن زیرشاخه‌ها" : `نمایش ${d.sub.length} زیرشاخه`}
                  </button>
                  {STUDY[d.n] && (
                    <button onClick={() => toggleStudy(d.n)} className="px-4 py-2 text-xs shrink-0"
                      style={{ color: openStudy.has(d.n) ? C.verd : C.slate, borderRight: `1px solid ${C.paper}`,
                        background: openStudy.has(d.n) ? C.verdBg : "transparent", fontWeight: 700 }}>
                      📖 منابع مطالعه
                    </button>
                  )}
                </div>

                {STUDY[d.n] && openStudy.has(d.n) && (() => {
                  const st = STUDY[d.n];
                  return (
                    <div className="px-4 py-3" style={{ background: C.verdBg, borderTop: `1px solid ${C.verd}` }}>
                      <div className="mb-3">
                        <h4 className="text-xs font-bold mb-1" style={{ color: C.verd }}>سند مرجع رسمی</h4>
                        <p className="text-xs" style={{ color: C.ink }}>{st.bok}</p>
                      </div>
                      <div className="mb-3">
                        <h4 className="text-xs font-bold mb-1" style={{ color: C.verd }}>کتاب‌های مرجع</h4>
                        <ul className="grid gap-0.5">
                          {st.bk.map((b, i) => (
                            <li key={i} className="text-xs" style={{ color: C.ink, direction: "rtl" }}>— {b}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="mb-2">
                        <h4 className="text-xs font-bold mb-1" style={{ color: C.verd }}>منابع رایگان</h4>
                        <ul className="grid gap-0.5">
                          {st.fr.map((f, i) => (
                            <li key={i} className="text-xs" style={{ color: C.inkSoft }}>— {f}</li>
                          ))}
                        </ul>
                      </div>
                      {st.nt && (
                        <p className="text-xs mt-2 pt-2 leading-relaxed" style={{ color: C.ink, borderTop: `1px solid ${C.verd}` }}>
                          {st.nt}
                        </p>
                      )}
                    </div>
                  );
                })()}

                {isOpen && (
                  <div className="px-4 pb-3 grid gap-1" style={{ background: "#F4F6F1" }}>
                    <div className="pt-3" />
                    {d.sub.map(([label, s], i) => (
                      <div key={i} className="flex items-center justify-between gap-2 text-xs py-1" style={{ borderBottom: `1px solid ${C.paper}` }}>
                        <span style={{ color: s === "x" ? C.ox : C.inkSoft }}>{label}</span>
                        <span className="px-1.5 py-0.5 text-[10px] shrink-0" style={{ background: ST[s].bg, color: ST[s].c }}>{ST[s].fa}</span>
                      </div>
                    ))}
                  </div>
                )}

                {d.fix && <p className="px-4 py-2 text-xs leading-relaxed" style={{ color: C.slate, background: "#EEF1EC" }}>{d.fix}</p>}
                {d.extra && <p className="px-4 py-2 text-xs leading-relaxed" style={{ color: C.verd, background: C.verdBg }}>{d.extra}</p>}
                {d.avoid && <p className="px-4 py-2 text-xs" style={{ color: C.ox, background: C.oxBg }}>خارج از دامنه یا نگیرید: <span className="mono">{d.avoid}</span></p>}
              </article>
            );
          })}
        </div>

        {visible.length === 0 && (
          <p className="text-center py-10 text-sm" style={{ color: C.muted }}>چیزی با این فیلترها پیدا نشد.</p>
        )}

        <section className="mt-6 p-4" style={{ background: C.amberBg, border: `1px solid ${C.amber}` }}>
          <h3 className="text-sm font-bold mb-2" style={{ color: C.amber }}>درباره هزینه‌ها و دسترسی — آنچه تأیید شده و آنچه نه</h3>
          <p className="text-xs leading-relaxed" style={{ color: C.inkSoft }}>
            🟢 آنلاین یا رایگان، بدون مانع شناخته‌شده · 🟡 پرداخت ارزی مشکل‌ساز · 🔴 مانع شناخته‌شده یا سفر · ⚪ بررسی‌نشده — مستقیم از نهاد بپرسید.
            <strong> مهم: Pearson VUE از ۸ سپتامبر ۲۰۲۶ آزمون برای ساکنان ایران را متوقف کرده</strong> (به دنبال تعلیق General License G توسط وزارت خزانه‌داری آمریکا در ۲۴ اوت ۲۰۲۶).
            استثنا فقط برای کسی است که اقامت اصلی بیرون از ایران را مدرک‌دار کند. آخرین گزارش‌هایی که پیدا کردم (اواسط اکتبر ۲۰۲۶) برگشت مجوز را نشان نمی‌داد؛ قبل از هر اقدام، صفحه رسمی Pearson را ببینید.
            هر مدرکی که آزمونش از Pearson است (از جمله SQE و IAPP) تا اطلاع بعدی 🔴 است.
            <br /><br />
            ارقام به پوند، دلار و دلار هنگ‌کنگ‌اند و «برآورد کل» تقریبی به دلار است (۱ پوند ≈ ۱٫۳ دلار). ✓ یعنی رقم را از صفحه رسمی خواندم؛ ⚠ یعنی تخمین یا ناقص است.
            هزینه دوره‌های آمادگی، سفر و ویزا در بیشتر ردیف‌ها نیامده است.
          </p>
        </section>

        <section className="mt-3 p-4" style={{ background: C.oxBg, border: `1px solid ${C.ox}` }}>
          <h3 className="text-sm font-bold mb-2" style={{ color: C.ox }}>مهارت‌هایی که مدرک ندارند — ولی بازدهشان بالاست</h3>
          <div className="grid gap-2">
            {ORPHANS.map((o, i) => (
              <div key={i} className="text-xs">
                <span className="font-bold">{o.fa}</span>
                <span style={{ color: C.inkSoft }}> — {o.note}</span>
              </div>
            ))}
          </div>
        </section>

        <footer className="mt-6 pt-4 text-xs leading-relaxed" style={{ borderTop: `1px solid ${C.line}`, color: C.muted }}>
          کنار هر مدرک: نام نهاد صادرکننده، دامنه سایت رسمی آن، و دکمه ⌕ برای جستجوی مستقیم. نشان «در اطلس اصلی هم هست» یعنی هزینه‌اش را دوبار جمع نکنید. «پایه» یعنی بگیرید تا رد نشوید؛ «تمایز» یعنی بگیرید تا انتخاب شوید — نسبت سالم حدود ۷۰ به ۳۰ است.
          درصد پوشش از وزن زیرشاخه‌ها می‌آید. سال‌ها جمع ساده است؛ با موازی‌کاری حدود یک‌سوم.
        </footer>
      </div>
    </div>
  );
}
