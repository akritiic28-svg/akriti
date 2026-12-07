import React, { useState } from 'react';
import { Clock, MapPin } from 'lucide-react';
import { Doctor, Hospital, TimeSlotItem } from '../types/healthslot';
import { buildSlotLockId } from '../services/appointmentsService';

interface DoctorCardProps {
  doctor: Doctor;
  hospital: Hospital;
  selectedDate: string;
  bookedLockIds: Set<string>;
  onSelectSlot: (doctor: Doctor, hospital: Hospital, slot: TimeSlotItem) => void;
}

export function DoctorCard({
  doctor,
  hospital,
  selectedDate,
  bookedLockIds,
  onSelectSlot,
}: DoctorCardProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const openSlotsCount = doctor.slots.filter(
    (s) => !bookedLockIds.has(buildSlotLockId(doctor.id, selectedDate, s.code))
  ).length;

  return (
    <article className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col justify-between transition-colors hover:border-slate-300">
      <div>
        <div className="flex items-start gap-4">
          {doctor.portraitUrl && !imgFailed ? (
            <img
              src={doctor.portraitUrl}
              alt={doctor.name}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover shrink-0 border border-slate-200 bg-slate-100"
            />
          ) : (
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
              <span className="font-display text-lg font-semibold text-teal-800">
                {doctor.initials}
              </span>
            </div>
          )}

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-display text-lg font-semibold text-slate-900 leading-snug">
                {doctor.name}
              </h3>
              <span className="font-mono tabular-nums text-sm font-semibold text-slate-900 shrink-0">
                ₹{doctor.consultationFeeInr}
              </span>
            </div>

            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-600">
              <span className="font-medium text-teal-800">{doctor.specialty}</span>
              <span aria-hidden="true">·</span>
              <span>{doctor.qualifications}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{doctor.experienceYears} yrs exp</span>
            </div>

            <div className="mt-2 flex items-start gap-1.5 text-xs text-slate-600">
              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
              <span>
                <strong className="font-medium text-slate-800">{hospital.name}</strong>
                {' — '}
                {hospital.locality}
              </span>
            </div>
          </div>
        </div>

        <p className="mt-4 text-sm text-slate-600 leading-relaxed">
          {doctor.about}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
          <span>Languages: {doctor.languages.join(', ')}</span>
          <span aria-hidden="true">·</span>
          <span>Fee payable at clinic desk</span>
        </div>
      </div>

      {/* Slot selection section */}
      <div className="mt-5 pt-4 border-t border-slate-100">
        <div className="flex items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
            <Clock className="w-3.5 h-3.5 text-teal-700" />
            <span>Available Timings</span>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-500">
            {openSlotsCount} of {doctor.slots.length} open
          </span>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
          {doctor.slots.map((slot) => {
            const lockId = buildSlotLockId(doctor.id, selectedDate, slot.code);
            const isBooked = bookedLockIds.has(lockId);

            return (
              <button
                key={slot.code}
                type="button"
                disabled={isBooked}
                onClick={() => onSelectSlot(doctor, hospital, slot)}
                className={`py-2 px-2.5 rounded-lg text-xs font-mono tabular-nums font-medium border transition-colors whitespace-nowrap text-center ${
                  isBooked
                    ? 'bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed line-through'
                    : 'bg-white border-slate-200 text-slate-800 hover:border-teal-700 hover:bg-teal-50/60 hover:text-teal-900 focus-visible:outline-2 focus-visible:outline-teal-700'
                }`}
                title={isBooked ? 'Already booked' : `Book ${slot.label} with ${doctor.name}`}
              >
                {slot.label}
              </button>
            );
          })}
        </div>
      </div>
    </article>
  );
}
