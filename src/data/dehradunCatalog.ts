import { Doctor, Hospital, TimeSlotItem } from '../types/healthslot';

export const HERO_CLINIC_IMAGE =
  '/src/assets/images/hero_dehradun_clinic_1796635847935.jpg';

export const DEHRADUN_LOCALITIES = [
  'All Localities',
  'Rajpur Road',
  'Ballupur Chowk',
  'GMS Road',
  'Jakhan',
  'Race Course',
  'Patel Nagar',
  'Clement Town',
  'Sahastradhara Road',
] as const;

export const SPECIALTIES = [
  'All Specialties',
  'General Medicine',
  'Cardiology',
  'Orthopedics',
  'Pediatrics',
  'Dermatology',
  'Gynecology',
  'ENT',
  'Dental Care',
] as const;

export const HOSPITALS: Hospital[] = [
  {
    id: 'himalayan-city-clinic',
    name: 'Doon Valley Multi-Specialty Centre',
    type: 'Multi-Specialty Hospital',
    locality: 'Rajpur Road',
    address: '114 Rajpur Road, Near Gandhi Park, Dehradun 248001',
    opdHours: '09:00 AM - 08:00 PM',
    avgCheckInWaitMins: 10,
    parkingAvailable: true,
    deskPhoneNote: 'Direct OPD token desk at Ground Floor Wing A',
  },
  {
    id: 'ballupur-care-hospital',
    name: 'Shivalik Care Hospital',
    type: 'Multi-Specialty Hospital',
    locality: 'Ballupur Chowk',
    address: '42 Chakrata Road, Ballupur Chowk, Dehradun 248001',
    opdHours: '08:30 AM - 07:30 PM',
    avgCheckInWaitMins: 12,
    parkingAvailable: true,
    deskPhoneNote: 'Priority online booking counter at Reception 2',
  },
  {
    id: 'gms-ortho-clinic',
    name: 'GMS Joint & Ortho Clinic',
    type: 'Specialty Clinic',
    locality: 'GMS Road',
    address: '18 General Mahadev Singh Road, Near Balliwala Flyover, Dehradun 248001',
    opdHours: '09:30 AM - 07:00 PM',
    avgCheckInWaitMins: 8,
    parkingAvailable: true,
    deskPhoneNote: 'X-Ray & physiotherapy wing adjacent to OPD',
  },
  {
    id: 'jakhan-family-polyclinic',
    name: 'Jakhan Family Polyclinic',
    type: 'Diagnostic & OPD Centre',
    locality: 'Jakhan',
    address: '72 Canal Road Junction, Jakhan, Dehradun 248001',
    opdHours: '09:00 AM - 08:00 PM',
    avgCheckInWaitMins: 5,
    parkingAvailable: false,
    deskPhoneNote: 'Walk-in pharmacy & morning sample collection on site',
  },
  {
    id: 'race-course-womens-clinic',
    name: 'Garhwal Women & Child Clinic',
    type: 'Specialty Clinic',
    locality: 'Race Course',
    address: '29 East Rest Camp, Race Course Road, Dehradun 248001',
    opdHours: '10:00 AM - 07:00 PM',
    avgCheckInWaitMins: 10,
    parkingAvailable: true,
    deskPhoneNote: 'Separate pediatric waiting lounge on First Floor',
  },
  {
    id: 'clement-town-dental-ent',
    name: 'Subhash Nagar ENT & Dental Care',
    type: 'Specialty Clinic',
    locality: 'Clement Town',
    address: '9 Turner Road, Clement Town, Dehradun 248002',
    opdHours: '09:30 AM - 07:30 PM',
    avgCheckInWaitMins: 7,
    parkingAvailable: true,
    deskPhoneNote: 'Convenient access for Graphic Era & Clement Town residents',
  },
];

const MORNING_SLOTS: TimeSlotItem[] = [
  { code: '0930', label: '09:30 AM', session: 'Morning' },
  { code: '1000', label: '10:00 AM', session: 'Morning' },
  { code: '1030', label: '10:30 AM', session: 'Morning' },
  { code: '1115', label: '11:15 AM', session: 'Morning' },
  { code: '1200', label: '12:00 PM', session: 'Morning' },
];

const AFTERNOON_EVENING_SLOTS: TimeSlotItem[] = [
  { code: '1430', label: '02:30 PM', session: 'Afternoon' },
  { code: '1530', label: '03:30 PM', session: 'Afternoon' },
  { code: '1630', label: '04:30 PM', session: 'Evening' },
  { code: '1730', label: '05:30 PM', session: 'Evening' },
  { code: '1830', label: '06:30 PM', session: 'Evening' },
];

const FULL_DAY_SLOTS: TimeSlotItem[] = [
  { code: '0930', label: '09:30 AM', session: 'Morning' },
  { code: '1015', label: '10:15 AM', session: 'Morning' },
  { code: '1100', label: '11:00 AM', session: 'Morning' },
  { code: '1215', label: '12:15 PM', session: 'Morning' },
  { code: '1600', label: '04:00 PM', session: 'Evening' },
  { code: '1700', label: '05:00 PM', session: 'Evening' },
  { code: '1800', label: '06:00 PM', session: 'Evening' },
];

export const DOCTORS: Doctor[] = [
  {
    id: 'dr-ananya-joshi',
    name: 'Dr. Ananya Joshi',
    qualifications: 'MBBS, MD (Internal Medicine)',
    specialty: 'General Medicine',
    hospitalId: 'himalayan-city-clinic',
    experienceYears: 11,
    consultationFeeInr: 500,
    languages: ['English', 'Hindi'],
    portraitUrl: '/src/assets/images/doctor_portrait_female_physician_1796635848663.jpg',
    initials: 'AJ',
    about: 'Senior general physician specializing in fever evaluation, hypertension, thyroid management, and preventive annual health reviews.',
    slots: FULL_DAY_SLOTS,
  },
  {
    id: 'dr-rajesh-rawat',
    name: 'Dr. Rajesh Rawat',
    qualifications: 'MBBS, MD, DM (Cardiology)',
    specialty: 'Cardiology',
    hospitalId: 'himalayan-city-clinic',
    experienceYears: 16,
    consultationFeeInr: 800,
    languages: ['English', 'Hindi', 'Garhwali'],
    portraitUrl: '/src/assets/images/doctor_portrait_male_specialist_1796635847547.jpg',
    initials: 'RR',
    about: 'Interventional and preventive cardiologist managing ECG assessments, chest pain workups, lipid disorders, and senior cardiac care.',
    slots: MORNING_SLOTS,
  },
  {
    id: 'dr-meera-negii',
    name: 'Dr. Meera Negi',
    qualifications: 'MBBS, MD (Pediatrics)',
    specialty: 'Pediatrics',
    hospitalId: 'race-course-womens-clinic',
    experienceYears: 9,
    consultationFeeInr: 550,
    languages: ['English', 'Hindi'],
    portraitUrl: '/src/assets/images/doctor_portrait_senior_doctor_1796635847672.jpg',
    initials: 'MN',
    about: 'Child health specialist covering childhood vaccinations, seasonal respiratory care, growth tracking, and newborn consultations.',
    slots: FULL_DAY_SLOTS,
  },
  {
    id: 'dr-vikram-bhatt',
    name: 'Dr. Vikram Bhatt',
    qualifications: 'MBBS, MS (Orthopedics)',
    specialty: 'Orthopedics',
    hospitalId: 'gms-ortho-clinic',
    experienceYears: 14,
    consultationFeeInr: 650,
    languages: ['English', 'Hindi', 'Garhwali'],
    initials: 'VB',
    about: 'Focused on sports knee injuries, cervical and lumbar spine pain, fracture follow-ups, and arthritis mobility plans.',
    slots: FULL_DAY_SLOTS,
  },
  {
    id: 'dr-priya-kandpal',
    name: 'Dr. Priya Kandpal',
    qualifications: 'MBBS, MD (Dermatology)',
    specialty: 'Dermatology',
    hospitalId: 'jakhan-family-polyclinic',
    experienceYears: 8,
    consultationFeeInr: 600,
    languages: ['English', 'Hindi'],
    initials: 'PK',
    about: 'Clinical dermatologist treating eczema, acne, hair fall evaluation, fungal infections, and allergy patch testing.',
    slots: AFTERNOON_EVENING_SLOTS,
  },
  {
    id: 'dr-saurabh-pande',
    name: 'Dr. Saurabh Pande',
    qualifications: 'MBBS, MS (ENT)',
    specialty: 'ENT',
    hospitalId: 'clement-town-dental-ent',
    experienceYears: 12,
    consultationFeeInr: 500,
    languages: ['English', 'Hindi'],
    initials: 'SP',
    about: 'Ear, nose, and throat specialist handling sinusitis, vertigo, tonsillitis, and allergy-related voice and hearing issues.',
    slots: FULL_DAY_SLOTS,
  },
  {
    id: 'dr-kavita-bisht',
    name: 'Dr. Kavita Bisht',
    qualifications: 'MBBS, MS (Obstetrics & Gynecology)',
    specialty: 'Gynecology',
    hospitalId: 'race-course-womens-clinic',
    experienceYears: 15,
    consultationFeeInr: 700,
    languages: ['English', 'Hindi', 'Garhwali'],
    initials: 'KB',
    about: 'Experienced gynecologist providing antenatal check-ups, PCOS management, and routine women’s wellness consultations.',
    slots: MORNING_SLOTS,
  },
  {
    id: 'dr-arjun-thapa',
    name: 'Dr. Arjun Thapa',
    qualifications: 'MBBS, MD (General Medicine)',
    specialty: 'General Medicine',
    hospitalId: 'ballupur-care-hospital',
    experienceYears: 10,
    consultationFeeInr: 450,
    languages: ['English', 'Hindi'],
    initials: 'AT',
    about: 'Primary care physician helping working professionals with diabetes follow-ups, migraine care, and urgent outpatient visits.',
    slots: FULL_DAY_SLOTS,
  },
  {
    id: 'dr-neha-chaturvedi',
    name: 'Dr. Neha Chaturvedi',
    qualifications: 'BDS, MDS (Conservative Dentistry)',
    specialty: 'Dental Care',
    hospitalId: 'clement-town-dental-ent',
    experienceYears: 7,
    consultationFeeInr: 400,
    languages: ['English', 'Hindi'],
    initials: 'NC',
    about: 'Gentle dental specialist focused on painless root canal treatments, scaling, wisdom tooth evaluation, and crowns.',
    slots: AFTERNOON_EVENING_SLOTS,
  },
  {
    id: 'dr-rohit-uniyal',
    name: 'Dr. Rohit Uniyal',
    qualifications: 'MBBS, DM (Cardiology)',
    specialty: 'Cardiology',
    hospitalId: 'ballupur-care-hospital',
    experienceYears: 13,
    consultationFeeInr: 750,
    languages: ['English', 'Hindi', 'Garhwali'],
    initials: 'RU',
    about: 'Consults on blood pressure optimization, echocardiography reviews, and post-hospitalization cardiac follow-up.',
    slots: AFTERNOON_EVENING_SLOTS,
  },
];

export function getHospitalById(hospitalId: string): Hospital | undefined {
  return HOSPITALS.find((h) => h.id === hospitalId);
}

export function getUpcomingDates(count = 5): { iso: string; dayLabel: string; dateLabel: string }[] {
  const results: { iso: string; dayLabel: string; dateLabel: string }[] = [];
  const now = new Date();

  for (let i = 0; i < count; i += 1) {
    const d = new Date(now);
    d.setDate(now.getDate() + i);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const iso = `${year}-${month}-${day}`;

    const dayLabel =
      i === 0
        ? 'Today'
        : i === 1
          ? 'Tomorrow'
          : d.toLocaleDateString('en-IN', { weekday: 'short' });
    const dateLabel = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    results.push({ iso, dayLabel, dateLabel });
  }
  return results;
}
