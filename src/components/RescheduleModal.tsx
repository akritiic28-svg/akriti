import React, { useState } from 'react';
import { Calendar, Clock, MapPin, X } from 'lucide-react';
import { DOCTORS, getUpcomingDates } from '../data/dehradunCatalog';
import { buildSlotLockId, rescheduleAppointment } from '../services/appointmentsService';
import { AppointmentRecord, TimeSlotItem } from '../types/healthslot';

interface RescheduleModalProps {
  appointment: AppointmentRecord;
  bookedLockIdsByDate: Record<string, Set<string>>;
  onDateChangeForLocks: (date: string) => void;
  onClose: () => void;
}

export function RescheduleModal({
  appointment,
  bookedLockIdsByDate,
  onDateChangeForLocks,
  onClose,
}: RescheduleModalProps) {
  const upcomingDates = getUpcomingDates(5);
  const doctor = DOCTORS.find((d) => d.id === appointment.doctorId);

  const [selectedDate, setSelectedDate] = useState(appointment.date);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlotItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSelectDate = (iso: string) => {
    setSelectedDate(iso);
    setSelectedSlot(null);
    onDateChangeForLocks(iso);
  };

  const handleConfirmReschedule = async () => {
    if (!selectedSlot) return;
    setSaving(true);
    setErrorMsg(null);
    try {
      await rescheduleAppointment({
        appointment,
        newDate: selectedDate,
        newTimeSlot: selectedSlot.label,
        newSlotCode: selectedSlot.code,
      });
      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Could not reschedule this appointment.'
      );
    } finally {
      setSaving(false);
    }
  };

  const lockSet = bookedLockIdsByDate[selectedDate] || new Set<string>();

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/45 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reschedule-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full overflow-hidden shadow-xl">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2
            id="reschedule-modal-title"
            className="font-display text-lg font-semibold text-slate-900"
          >
            Reschedule Appointment
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close reschedule dialog"
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
            <p className="font-semibold text-sm text-slate-900">{appointment.doctorName}</p>
            <p className="text-slate-600 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              {appointment.hospitalName} · {appointment.hospitalLocality}
            </p>
            <p className="text-slate-500 font-mono tabular-nums">
              Current slot: {appointment.date} at {appointment.timeSlot}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-700 mb-2 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-teal-700" />
              Select New Date
            </p>
            <div className="grid grid-cols-5 gap-2">
              {upcomingDates.map((d) => (
                <button
                  key={d.iso}
                  type="button"
                  onClick={() => handleSelectDate(d.iso)}
                  className={`py-2 px-1.5 rounded-lg border text-center transition-colors ${
                    selectedDate === d.iso
                      ? 'border-teal-700 bg-teal-50 text-teal-900 font-semibold'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <div className="text-[11px]">{d.dayLabel}</div>
                  <div className="text-[11px] font-mono tabular-nums mt-0.5">{d.dateLabel}</div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-700 mb-2 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-teal-700" />
              Select Open Time Slot
            </p>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {(doctor?.slots || []).map((slot) => {
                const lockId = buildSlotLockId(appointment.doctorId, selectedDate, slot.code);
                const isBooked = lockSet.has(lockId);
                const isCurrent = lockId === appointment.slotLockId;
                const isSelected = selectedSlot?.code === slot.code;

                return (
                  <button
                    key={slot.code}
                    type="button"
                    disabled={isBooked || isCurrent}
                    onClick={() => setSelectedSlot(slot)}
                    className={`py-2 px-2 rounded-lg text-xs font-mono tabular-nums font-medium border transition-colors ${
                      isBooked || isCurrent
                        ? 'bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed line-through'
                        : isSelected
                          ? 'bg-teal-700 border-teal-700 text-white'
                          : 'bg-white border-slate-200 text-slate-800 hover:border-teal-700'
                    }`}
                  >
                    {slot.label}
                  </button>
                );
              })}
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

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
            >
              Keep Current
            </button>
            <button
              type="button"
              disabled={!selectedSlot || saving}
              onClick={() => void handleConfirmReschedule()}
              className="px-4 py-2 text-sm font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 disabled:opacity-60"
            >
              {saving ? 'Updating...' : 'Confirm New Slot'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
