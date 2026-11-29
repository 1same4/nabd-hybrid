export interface ClinicService {
  id: string;
  nameEn: string;
  nameAr: string;
  durationMin: number;
  priceUsd: number;
  priceIqd: string;
  descriptionEn: string;
  descriptionAr: string;
}

export const CLINIC_INFO = {
  nameEn: 'Demo Physio Clinic',
  nameAr: 'عيادة العلاج الطبيعي التجريبية',
  taglineEn: 'Offline-first AI Reception Desk — Powered by Firebase AI Logic Hybrid Inference',
  taglineAr: 'استقبال ذكي يعمل بدون إنترنت — مدعوم بـ Firebase AI Logic الهجين',
  addressEn: '14 Al-Mansour Medical Street, Building B, Floor 2, Demo District, Baghdad (Fictional Demo Address)',
  addressAr: 'شارع المنصور الطبي 14، بناية B، الطابق 2، بغداد (عنوان تجريبي وهمي)',
  phone: '+964 770 000 0101 (Demo Only)',
  email: 'reception@demo-physio.example',
  hoursEn: [
    'Saturday – Wednesday: 9:00 AM – 8:00 PM',
    'Thursday: 9:00 AM – 4:00 PM',
    'Friday: Closed',
  ],
  hoursAr: [
    'السبت – الأربعاء: 9:00 صباحاً – 8:00 مساءً',
    'الخميس: 9:00 صباحاً – 4:00 عصراً',
    'الجمعة: مغلق',
  ],
  parkingEn: 'Free ground-floor patient parking and wheelchair-accessible elevator.',
  parkingAr: 'موقف مجاني للمرضى بالطابق الأرضي ومصعد مناسب للكراسي المتحركة.',
  paymentEn: 'Cash (IQD or USD) at reception. No online prepayment required.',
  paymentAr: 'الدفع نقداً (دينار أو دولار) في الاستقبال. لا حاجة لدفع مسبق.',
  services: [
    {
      id: 'initial-eval',
      nameEn: 'Initial Physiotherapy Assessment',
      nameAr: 'تقييم علاج طبيعي أولي',
      durationMin: 45,
      priceUsd: 25,
      priceIqd: '35,000 IQD',
      descriptionEn: 'Full posture, joint mobility, and pain evaluation with a written recovery plan.',
      descriptionAr: 'تقييم شامل للوضعية وحركة المفاصل والألم مع خطة تعافي مكتوبة.',
    },
    {
      id: 'manual-therapy',
      nameEn: 'Back & Neck Manual Therapy Session',
      nameAr: 'جلسة علاج يدوي للظهر والرقبة',
      durationMin: 45,
      priceUsd: 30,
      priceIqd: '42,000 IQD',
      descriptionEn: 'Targeted mobilization, myofascial release, and ergonomic coaching for desk or disc strain.',
      descriptionAr: 'تحريك علاجي وإرخاء عضلي وإرشادات للوضعية لآلام الظهر والرقبة.',
    },
    {
      id: 'sports-rehab',
      nameEn: 'Sports Injury Rehabilitation',
      nameAr: 'تأهيل إصابات رياضية',
      durationMin: 60,
      priceUsd: 35,
      priceIqd: '50,000 IQD',
      descriptionEn: 'Progressive strength and stability rehab for knee, ankle, and shoulder injuries.',
      descriptionAr: 'تأهيل تدريجي للقوة والثبات لإصابات الركبة والكاحل والكتف.',
    },
    {
      id: 'post-op',
      nameEn: 'Post-Surgery Mobility Program',
      nameAr: 'برنامج تأهيل ما بعد العمليات',
      durationMin: 60,
      priceUsd: 40,
      priceIqd: '56,000 IQD',
      descriptionEn: 'Guided post-orthopedic recovery following ACL, meniscus, or joint replacement surgery.',
      descriptionAr: 'تأهيل حركي منظم بعد عمليات الرباط الصليبي أو المفاصل.',
    },
    {
      id: 'electro-ultrasound',
      nameEn: 'TENS & Ultrasound Pain Relief Add-on',
      nameAr: 'جلسة تخفيف ألم بالأمواج فوق الصوتية و TENS',
      durationMin: 25,
      priceUsd: 15,
      priceIqd: '20,000 IQD',
      descriptionEn: 'Gentle electrotherapy and therapeutic ultrasound to reduce acute muscle spasm.',
      descriptionAr: 'علاج كهربائي لطيف وأمواج فوق صوتية لتقليل التشنج العضلي الحاد.',
    },
  ] as ClinicService[],
};

export function buildClinicSystemPrompt(lang: 'en' | 'ar'): string {
  const servicesText = CLINIC_INFO.services
    .map(
      (s) =>
        `- ${s.nameEn} (${s.durationMin} min): $${s.priceUsd} / ${s.priceIqd} — ${s.descriptionEn}`
    )
    .join('\n');

  return [
    `You are the polite, concise AI receptionist for "${CLINIC_INFO.nameEn}" (a fictional demonstration clinic).`,
    `Answer patient questions ONLY using the verified clinic facts below. Never invent doctors, prices, or medical diagnoses.`,
    `If asked for medical diagnosis or emergency help, politely advise seeing a licensed physician or visiting an emergency room.`,
    `If the patient wants to book an appointment, remind them they can use the Booking Request form on this page (it even works offline and syncs automatically).`,
    lang === 'ar'
      ? `Reply concisely in clear, natural Arabic (2-4 sentences).`
      : `Reply concisely in clear, friendly English (2-4 sentences).`,
    ``,
    `CLINIC FACTS:`,
    `Name: ${CLINIC_INFO.nameEn}`,
    `Address: ${CLINIC_INFO.addressEn}`,
    `Phone: ${CLINIC_INFO.phone}`,
    `Working Hours:\n${CLINIC_INFO.hoursEn.map((h) => `- ${h}`).join('\n')}`,
    `Parking & Accessibility: ${CLINIC_INFO.parkingEn}`,
    `Payment: ${CLINIC_INFO.paymentEn}`,
    `Services & Prices:\n${servicesText}`,
  ].join('\n');
}
