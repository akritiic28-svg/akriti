export interface Hospital {
  id: string;
  name: string;
  type: 'Multi-Specialty Hospital' | 'Specialty Clinic' | 'Diagnostic & OPD Centre';
  locality: string;
  address: string;
  opdHours: string;
  avgCheckInWaitMins: number;
  parkingAvailable: boolean;
  deskPhoneNote: string;
}

export interface TimeSlotItem {
  code: string; // 4-digit 24h code e.g. "0930"
  label: string; // Human-readable e.g. "09:30 AM"
  session: 'Morning' | 'Afternoon' | 'Evening';
}

export interface Doctor {
  id: string;
  name: string;
  qualifications: string;
  specialty: string;
  hospitalId: string;
  experienceYears: number;
  consultationFeeInr: number;
  languages: string[];
  portraitUrl?: string;
  initials: string;
  about: string;
  slots: TimeSlotItem[];
}

export type AppointmentStatus = 'confirmed' | 'cancelled' | 'completed';

export interface AppointmentRecord {
  id: string;
  patientId: string;
  patientName: string;
  patientPhone: string;
  patientEmail: string;
  doctorId: string;
  doctorName: string;
  specialty: string;
  hospitalId: string;
  hospitalName: string;
  hospitalLocality: string;
  date: string;
  timeSlot: string;
  slotLockId: string;
  bookingCode: string;
  visitReason?: string;
  consultationFeeInr: number;
  status: AppointmentStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SlotLockRecord {
  id: string;
  doctorId: string;
  hospitalId: string;
  date: string;
  timeSlot: string;
  appointmentId: string;
}

export interface UserProfileRecord {
  uid: string;
  displayName: string;
  email: string;
  phone?: string;
  locality?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}
