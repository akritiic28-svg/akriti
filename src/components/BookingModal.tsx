import React, { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, Clock, MapPin, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { bookAppointment } from '../services/appointmentsService';
import { AppointmentRecord, Doctor, Hospital, TimeSlotItem } from '../types/healthslot';
import { GoogleLogoIcon } from './Navbar';

interface BookingModalProps {
  doctor: Doctor;
  hospital: Hospital;
  date: string;
  slot: TimeSlotItem;
  onClose: () => void;
  onBooked: (appointment: AppointmentRecord) => void;
}

export function BookingModal({
  doctor,
  hospital,
  date,
  slot,
  onClose,
  onBooked,
}: BookingModalProps) {
  const { user, profile, signingIn, signInWithGoogle } = useAuth();

  const [patientName, setPatientName] = useState(
    profile?.displayName || user?.displayName || ''
  );
  const [patientPhone, setPatientPhone] = useState(profile?.phone || '');
  const [visitReason, setVisitReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedAppointment, setConfirmedAppointment] =
    useState<AppointmentRecord | null>(null);

  useEffect(() => {
    if (!patientName && (profile?.displayName || user?.displayName)) {
      setPatientName(profile?.displayName || user?.displayName || '');
    }
    if (!patientPhone && profile?.phone) {
      setPatientPhone(profile.phone);
    }
  }, [profile, user, patientName, patientPhone]);

  const formattedDate = new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    let activeUser = user;
    if (!activeUser) {
      activeUser = await signInWithGoogle();
      if (!activeUser) return;
    }

    setSubmitting(true);
    try {
      const appointment = await bookAppointment({
        user: activeUser,
        doctor,
        hospital,
        date,
        timeSlot: slot.label,
        slotCode: slot.code,
        patientName,
        patientPhone,
        visitReason,
      });
      setConfirmedAppointment(appointment);
      onBooked(appointment);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to confirm appointment. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/45 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full overflow-hidden shadow-xl">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2
            id="booking-modal-title"
            className="font-display text-lg font-semibold text-slate-900"
          >
            {confirmedAppointment ? 'Appointment Confirmed' : 'Confirm Appointment Slot'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking dialog"
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {confirmedAppointment ? (
          <div className="p-6">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-teal-700 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm text-slate-700 leading-relaxed">
                  Your visit with <strong className="text-slate-900">{confirmedAppointment.doctorName}</strong> is booked. Show your booking code at the hospital reception desk upon arrival.
                </p>
              </div>
            </div>

            <div className="mt-5 p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Booking Token</span>
                <span className="font-mono tabular-nums font-semibold text-base text-teal-800">
                  {confirmedAppointment.bookingCode}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Patient</span>
                <span className="font-medium text-slate-900">
                  {confirmedAppointment.patientName}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Date &amp; Time</span>
                <span className="font-mono tabular-nums text-slate-900">
                  {formattedDate} · {confirmedAppointment.timeSlot}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Clinic</span>
                <span className="text-slate-900 text-right">
                  {confirmedAppointment.hospitalName}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Consultation Fee</span>
                <span className="font-mono tabular-nums text-slate-900">
                  ₹{confirmedAppointment.consultationFeeInr} (Pay at clinic)
                </span>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            {/* Selected doctor & slot summary */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex items-baseline justify-between gap-2">
                <p className="font-display font-semibold text-slate-900">{doctor.name}</p>
                <span className="font-mono tabular-nums text-sm font-semibold text-slate-900">
                  ₹{doctor.consultationFeeInr}
                </span>
              </div>
              <p className="text-xs text-slate-600">
                {doctor.specialty} · {hospital.name}
              </p>
              <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center gap-4 text-xs text-slate-700">
                <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                  <Calendar className="w-3.5 h-3.5 text-teal-700" />
                  {formattedDate}
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono tabular-nums font-medium">
                  <Clock className="w-3.5 h-3.5 text-teal-700" />
                  {slot.label}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-teal-700" />
                  {hospital.locality}
                </span>
              </div>
            </div>

            {!user && (
              <div className="p-3.5 rounded-xl bg-teal-50/70 border border-teal-200 flex items-center justify-between gap-3">
                <p className="text-xs text-teal-950 leading-relaxed">
                  Sign in with your Google account to reserve this slot and receive your clinic token.
                </p>
                <button
                  type="button"
                  onClick={() => void signInWithGoogle()}
                  disabled={signingIn}
                  className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-slate-900 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 shrink-0 whitespace-nowrap"
                >
                  <GoogleLogoIcon />
                  <span>{signingIn ? 'Signing in...' : 'Google Sign-In'}</span>
                </button>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="patientName"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Patient Full Name
                </label>
                <input
                  id="patientName"
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  placeholder="Enter patient name"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-teal-700"
                />
              </div>

              <div>
                <label
                  htmlFor="patientPhone"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Mobile Number (for clinic desk check-in)
                </label>
                <input
                  id="patientPhone"
                  type="tel"
                  required
                  minLength={10}
                  maxLength={15}
                  value={patientPhone}
                  onChange={(e) => setPatientPhone(e.target.value)}
                  placeholder="e.g. 9876543210"
                  className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-teal-700"
                />
              </div>

              <div>
                <label
                  htmlFor="visitReason"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Reason for Visit (optional)
                </label>
                <input
                  id="visitReason"
                  type="text"
                  maxLength={240}
                  value={visitReason}
                  onChange={(e) => setVisitReason(e.target.value)}
                  placeholder="e.g. Routine check-up, fever, follow-up review"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-teal-700"
                />
              </div>
            </div>

            {errorMsg && (
              <p
                role="alert"
                className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2"
              >
                {errorMsg}
              </p>
            )}

            <div className="pt-2 flex items-center justify-between gap-3">
              <p className="text-xs text-slate-500">
                No online payment required. Pay ₹{doctor.consultationFeeInr} at the clinic.
              </p>
              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || signingIn}
                  className="px-4 py-2 text-sm font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors whitespace-nowrap disabled:opacity-60"
                >
                  {submitting
                    ? 'Confirming...'
                    : user
                      ? 'Confirm Appointment'
                      : 'Sign in & Book'}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
