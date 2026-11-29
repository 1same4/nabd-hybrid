export interface HealthService {
  id: string;
  nameEn: string;
  nameAr: string;
  scheduleEn: string;
  scheduleAr: string;
  feeEn: string;
  feeAr: string;
  descriptionEn: string;
  descriptionAr: string;
}

export const CLINIC_INFO = {
  nameEn: 'Remote Health Center',
  nameAr: 'المركز الصحي النائي',
  subNameEn: 'Primary Care & Community Health Desk (Fictional Demo)',
  subNameAr: 'استقبال الرعاية الأولية والصحة المجتمعية (نموذج تجريبي وهمي)',
  taglineEn: 'Offline-First AI Reception · Firebase AI Logic Hybrid Inference',
  taglineAr: 'استقبال ذكي يعمل بلا نت · Firebase AI Logic الهجين',
  addressEn: 'Sector 4 Health Road, Building A, Rural Community District (Fictional Demo Address)',
  addressAr: 'طريق الصحة، القطاع 4، بناية A، المنطقة الريفية (عنوان تجريبي وهمي)',
  phone: '+964 770 000 0202 (Demo Only)',
  email: 'desk@remote-health-demo.example',
  hoursEn: [
    'Sunday – Thursday: 8:00 AM – 3:00 PM (Primary Care & Labs)',
    'Saturday: 9:00 AM – 1:00 PM (General Clinic & Wound Care)',
    'Friday: Regular clinic closed (Emergency First-Aid Nurse on call)',
  ],
  hoursAr: [
    'الأحد – الخميس: 8:00 صباحاً – 3:00 عصراً (الرعاية الأولية والمختبر)',
    'السبت: 9:00 صباحاً – 1:00 ظهراً (العيادة العامة والضماد)',
    'الجمعة: العيادة الاعتيادية مغلقة (ممرض إسعاف أولي خفر)',
  ],
  preparationEn: 'Bring your ID card and any current medication list or child vaccination booklet.',
  preparationAr: 'يرجى إحضار البطاقة الشخصية وقائمة الأدوية الحالية أو دفتر لقاحات الأطفال.',
  emergencyEn: 'For severe chest pain, breathing trouble, or heavy bleeding, go directly to the Emergency First-Aid Desk or call local emergency services.',
  emergencyAr: 'لحالات ألم الصدر الشديد أو صعوبة التنفس أو النزيف، توجه مباشرة لقسم الإسعاف الأولي أو اتصل بالطوارئ.',
  services: [
    {
      id: 'general-care',
      nameEn: 'General Medicine & Family Consultation',
      nameAr: 'استشارة طب عام وطب أسرة',
      scheduleEn: 'Sun – Thu (8 AM – 3 PM), Sat (9 AM – 1 PM)',
      scheduleAr: 'الأحد – الخميس (8 ص – 3 م)، السبت (9 ص – 1 م)',
      feeEn: 'Free public care (Demo)',
      feeAr: 'رعاية عامة مجانية (تجريبي)',
      descriptionEn: 'Primary checkups, blood pressure and diabetes follow-up, and referrals.',
      descriptionAr: 'فحوصات أولية، متابعة الضغط والسكري، والتحويلات الطبية.',
    },
    {
      id: 'maternal-care',
      nameEn: 'Maternal & Prenatal Care Unit',
      nameAr: 'وحدة رعاية الأمومة والحوامل',
      scheduleEn: 'Sun, Tue, Thu (8:30 AM – 2:00 PM)',
      scheduleAr: 'الأحد، الثلاثاء، الخميس (8:30 ص – 2:00 م)',
      feeEn: 'Free public care (Demo)',
      feeAr: 'رعاية عامة مجانية (تجريبي)',
      descriptionEn: 'Routine antenatal visits, iron/folate guidance, and newborn growth checks.',
      descriptionAr: 'متابعة الحمل الدورية، إرشادات الحديد والفوليك، وفحوصات نمو الرضع.',
    },
    {
      id: 'vaccinations',
      nameEn: 'Childhood Vaccination & Immunization',
      nameAr: 'تطعيم ولقاحات الأطفال',
      scheduleEn: 'Mon & Wed (8:00 AM – 1:30 PM)',
      scheduleAr: 'الإثنين والأربعاء (8:00 ص – 1:30 م)',
      feeEn: 'Free public care (Demo)',
      feeAr: 'رعاية عامة مجانية (تجريبي)',
      descriptionEn: 'Scheduled pediatric immunizations — please bring the child vaccination booklet.',
      descriptionAr: 'لقاحات الأطفال المجدولة — يرجى إحضار دفتر لقاحات الطفل.',
    },
    {
      id: 'basic-lab',
      nameEn: 'Basic Blood & Lab Panel',
      nameAr: 'فحوصات الدم والمختبر الأساسية',
      scheduleEn: 'Sun – Thu (8:00 AM – 12:30 PM)',
      scheduleAr: 'الأحد – الخميس (8:00 ص – 12:30 م)',
      feeEn: '5,000 IQD / $4 (Demo Fee)',
      feeAr: '5,000 د.ع / 4$ (رسم تجريبي)',
      descriptionEn: 'CBC, fasting blood glucose, and urinalysis with same-day printed results.',
      descriptionAr: 'صورة دم كاملة، فحص السكر الصائم، وفحص الإدرار مع نتائج بنفس اليوم.',
    },
    {
      id: 'wound-care',
      nameEn: 'Wound Dressing & First-Aid Triage',
      nameAr: 'ضماد الجروح وفرز الإسعاف الأولي',
      scheduleEn: 'Daily during clinic hours + on-call first aid',
      scheduleAr: 'يومياً أوقات الدوام + إسعاف أولي خفر',
      feeEn: 'Free public care (Demo)',
      feeAr: 'رعاية عامة مجانية (تجريبي)',
      descriptionEn: 'Sterile wound cleaning, suture removal, and initial stabilization before hospital transfer.',
      descriptionAr: 'تنظيف الجروح المعقم، رفع الغرز، والاستقرار الأولي قبل التحويل للمستشفى.',
    },
  ] as HealthService[],
};

export function buildClinicSystemPrompt(lang: 'en' | 'ar'): string {
  const servicesText = CLINIC_INFO.services
    .map(
      (s) =>
        `- ${s.nameEn} (${s.scheduleEn}): ${s.feeEn} — ${s.descriptionEn}`
    )
    .join('\n');

  return [
    `You are the calm, helpful AI receptionist for "${CLINIC_INFO.nameEn}" (a fictional demonstration public health center).`,
    `Answer patient questions ONLY using the verified health center facts below. Never invent doctors, lab fees, or medical diagnoses.`,
    `If the user describes a medical emergency or asks for a diagnosis, politely direct them to seek immediate care from a licensed clinician or emergency desk.`,
    `If the patient wants to schedule a visit, remind them they can use the Appointment Request form on this page (it saves locally offline and syncs automatically once internet returns).`,
    lang === 'ar'
      ? `Reply concisely in clear, warm Arabic (2-4 sentences).`
      : `Reply concisely in clear, warm English (2-4 sentences).`,
    ``,
    `HEALTH CENTER FACTS:`,
    `Name: ${CLINIC_INFO.nameEn}`,
    `Address: ${CLINIC_INFO.addressEn}`,
    `Phone: ${CLINIC_INFO.phone}`,
    `Working Hours:\n${CLINIC_INFO.hoursEn.map((h) => `- ${h}`).join('\n')}`,
    `What to Bring: ${CLINIC_INFO.preparationEn}`,
    `Emergency Guidance: ${CLINIC_INFO.emergencyEn}`,
    `Departments & Demo Fees:\n${servicesText}`,
  ].join('\n');
}
