import { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { OperationType, db, handleFirestoreError } from '../firebase';
import {
  AppointmentRecord,
  Doctor,
  Hospital,
  SlotLockRecord,
} from '../types/healthslot';

export function buildSlotLockId(doctorId: string, date: string, slotCode: string): string {
  return `${doctorId}_${date}_${slotCode}`;
}

function generateBookingCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 5; i += 1) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `HS-${suffix}`;
}

export function subscribeSlotLocksForDate(
  date: string,
  onData: (locks: SlotLockRecord[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'slotLocks';
  const q = query(
    collection(db, path),
    where('date', '==', date),
    limit(100)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const locks: SlotLockRecord[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<SlotLockRecord, 'id'>),
      }));
      onData(locks);
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    }
  );
}

export function subscribeMyAppointments(
  uid: string,
  onData: (appointments: AppointmentRecord[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'appointments';
  const q = query(
    collection(db, path),
    where('patientId', '==', uid),
    limit(50)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const list: AppointmentRecord[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<AppointmentRecord, 'id'>),
      }));
      list.sort((a, b) => {
        const dateCmp = b.date.localeCompare(a.date);
        if (dateCmp !== 0) return dateCmp;
        return a.timeSlot.localeCompare(b.timeSlot);
      });
      onData(list);
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    }
  );
}

export async function bookAppointment(params: {
  user: User;
  doctor: Doctor;
  hospital: Hospital;
  date: string;
  timeSlot: string;
  slotCode: string;
  patientName: string;
  patientPhone: string;
  visitReason: string;
}): Promise<AppointmentRecord> {
  const { user, doctor, hospital, date, timeSlot, slotCode } = params;
  if (!user.email) {
    throw new Error('Verified Google email is required to book an appointment.');
  }

  const cleanName = params.patientName.trim().slice(0, 100);
  const cleanPhone = params.patientPhone.replace(/[^0-9+\-\s]/g, '').trim().slice(0, 15);
  const cleanReason = params.visitReason.trim().slice(0, 240);

  if (cleanName.length < 2) {
    throw new Error('Patient name must be at least 2 characters.');
  }
  if (!/^[0-9+\-\s]{10,15}$/.test(cleanPhone)) {
    throw new Error('Please enter a valid 10-digit mobile number.');
  }
  if (!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(date)) {
    throw new Error('Invalid appointment date.');
  }
  if (!/^[0-9]{4}$/.test(slotCode)) {
    throw new Error('Invalid time slot selected.');
  }

  const slotLockId = buildSlotLockId(doctor.id, date, slotCode);
  const slotLockRef = doc(db, 'slotLocks', slotLockId);

  // Check upfront if the slot was already taken
  const existingLock = await getDoc(slotLockRef);
  if (existingLock.exists()) {
    throw new Error('This time slot was just booked by another patient. Please pick another available slot.');
  }

  const appointmentId = `apt_${user.uid.slice(0, 8)}_${Date.now()}`;
  const bookingCode = generateBookingCode();
  const appointmentRef = doc(db, 'appointments', appointmentId);

  const appointmentPayload: Record<string, unknown> = {
    patientId: user.uid,
    patientName: cleanName,
    patientPhone: cleanPhone,
    patientEmail: user.email,
    doctorId: doctor.id,
    doctorName: doctor.name.slice(0, 100),
    specialty: doctor.specialty.slice(0, 60),
    hospitalId: hospital.id,
    hospitalName: hospital.name.slice(0, 120),
    hospitalLocality: hospital.locality.slice(0, 80),
    date,
    timeSlot: timeSlot.slice(0, 20),
    slotLockId,
    bookingCode,
    consultationFeeInr: doctor.consultationFeeInr,
    status: 'confirmed',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (cleanReason.length > 0) {
    appointmentPayload.visitReason = cleanReason;
  }

  const slotLockPayload = {
    doctorId: doctor.id,
    hospitalId: hospital.id,
    date,
    timeSlot: timeSlot.slice(0, 20),
    appointmentId,
    createdAt: serverTimestamp(),
  };

  const batch = writeBatch(db);
  batch.set(appointmentRef, appointmentPayload);
  batch.set(slotLockRef, slotLockPayload);

  try {
    await batch.commit();
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    if (message.toLowerCase().includes('permission') || message.toLowerCase().includes('insufficient')) {
      // Check if lock raced right before commit
      const racedLock = await getDoc(slotLockRef);
      if (racedLock.exists()) {
        throw new Error('This slot was just reserved by another patient. Please choose another time.');
      }
      handleFirestoreError(err, OperationType.WRITE, `appointments/${appointmentId}`);
    }
    throw err;
  }

  return {
    id: appointmentId,
    patientId: user.uid,
    patientName: cleanName,
    patientPhone: cleanPhone,
    patientEmail: user.email,
    doctorId: doctor.id,
    doctorName: doctor.name,
    specialty: doctor.specialty,
    hospitalId: hospital.id,
    hospitalName: hospital.name,
    hospitalLocality: hospital.locality,
    date,
    timeSlot,
    slotLockId,
    bookingCode,
    visitReason: cleanReason || undefined,
    consultationFeeInr: doctor.consultationFeeInr,
    status: 'confirmed',
  };
}

export async function cancelAppointment(appointment: AppointmentRecord): Promise<void> {
  const appointmentRef = doc(db, 'appointments', appointment.id);
  const slotLockRef = doc(db, 'slotLocks', appointment.slotLockId);

  const batch = writeBatch(db);
  batch.update(appointmentRef, {
    status: 'cancelled',
    updatedAt: serverTimestamp(),
  });
  batch.delete(slotLockRef);

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `appointments/${appointment.id}`);
  }
}

export async function rescheduleAppointment(params: {
  appointment: AppointmentRecord;
  newDate: string;
  newTimeSlot: string;
  newSlotCode: string;
}): Promise<void> {
  const { appointment, newDate, newTimeSlot, newSlotCode } = params;
  const newSlotLockId = buildSlotLockId(appointment.doctorId, newDate, newSlotCode);

  if (newSlotLockId === appointment.slotLockId) {
    throw new Error('Please choose a different date or time slot.');
  }

  const newSlotLockRef = doc(db, 'slotLocks', newSlotLockId);
  const existingLock = await getDoc(newSlotLockRef);
  if (existingLock.exists()) {
    throw new Error('That slot is already reserved. Please select another open time.');
  }

  const oldSlotLockRef = doc(db, 'slotLocks', appointment.slotLockId);
  const appointmentRef = doc(db, 'appointments', appointment.id);

  const batch = writeBatch(db);
  batch.delete(oldSlotLockRef);
  batch.set(newSlotLockRef, {
    doctorId: appointment.doctorId,
    hospitalId: appointment.hospitalId,
    date: newDate,
    timeSlot: newTimeSlot.slice(0, 20),
    appointmentId: appointment.id,
    createdAt: serverTimestamp(),
  });
  batch.update(appointmentRef, {
    date: newDate,
    timeSlot: newTimeSlot.slice(0, 20),
    slotLockId: newSlotLockId,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `appointments/${appointment.id}`);
  }
}

export async function markAppointmentCompleted(appointmentId: string): Promise<void> {
  const appointmentRef = doc(db, 'appointments', appointmentId);
  try {
    await updateDoc(appointmentRef, {
      status: 'completed',
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `appointments/${appointmentId}`);
  }
}
