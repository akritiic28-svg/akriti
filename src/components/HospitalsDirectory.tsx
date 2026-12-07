import React, { useState } from 'react';
import { ArrowRight, Clock, MapPin } from 'lucide-react';
import { DEHRADUN_LOCALITIES, DOCTORS, HOSPITALS } from '../data/dehradunCatalog';

interface HospitalsDirectoryProps {
  onSelectHospital: (hospitalId: string) => void;
}

export function HospitalsDirectory({ onSelectHospital }: HospitalsDirectoryProps) {
  const [selectedLocality, setSelectedLocality] = useState<string>('All Localities');

  const filteredHospitals =
    selectedLocality === 'All Localities'
      ? HOSPITALS
      : HOSPITALS.filter((h) => h.locality === selectedLocality);

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <p className="text-xs font-medium text-teal-800">
            Dehradun Partner Network
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-1 text-balance">
            Hospitals &amp; Clinics Across Dehradun
          </h2>
          <p className="mt-2 text-sm text-slate-600 max-w-2xl leading-relaxed">
            Direct OPD slot access with verified reception desks across Rajpur Road, Ballupur Chowk, GMS Road, Jakhan, Race Course, and Clement Town.
          </p>
        </div>

        <div className="shrink-0">
          <label htmlFor="hospital-locality-filter" className="sr-only">
            Filter by Dehradun locality
          </label>
          <select
            id="hospital-locality-filter"
            value={selectedLocality}
            onChange={(e) => setSelectedLocality(e.target.value)}
            className="px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:border-teal-700"
          >
            {DEHRADUN_LOCALITIES.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filteredHospitals.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <p className="font-display font-semibold text-slate-900">
            No partner clinics listed in {selectedLocality} yet
          </p>
          <p className="mt-1 text-sm text-slate-600">
            View all Dehradun partner centres to find nearby specialists.
          </p>
          <button
            type="button"
            onClick={() => setSelectedLocality('All Localities')}
            className="mt-4 px-4 py-2 text-sm font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800"
          >
            Show All Clinics
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredHospitals.map((hospital) => {
            const doctorCount = DOCTORS.filter(
              (d) => d.hospitalId === hospital.id
            ).length;
            const specialties = Array.from(
              new Set(
                DOCTORS.filter((d) => d.hospitalId === hospital.id).map(
                  (d) => d.specialty
                )
              )
            );

            return (
              <article
                key={hospital.id}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between hover:border-slate-300 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-medium text-teal-800">{hospital.type}</span>
                    <span className="font-mono tabular-nums">
                      ~{hospital.avgCheckInWaitMins} min check-in wait
                    </span>
                  </div>

                  <h3 className="mt-2 font-display text-xl font-semibold text-slate-900">
                    {hospital.name}
                  </h3>

                  <div className="mt-2.5 space-y-1.5 text-sm text-slate-600">
                    <p className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                      <span>{hospital.address}</span>
                    </p>
                    <p className="flex items-center gap-2 font-mono tabular-nums text-xs text-slate-600">
                      <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>OPD Hours: {hospital.opdHours}</span>
                    </p>
                  </div>

                  <p className="mt-3 text-xs text-slate-500 leading-relaxed">
                    {hospital.deskPhoneNote}
                    {' · '}
                    {hospital.parkingAvailable ? 'On-site parking available' : 'Street parking nearby'}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                  <div className="text-xs text-slate-600">
                    <span className="font-mono tabular-nums font-semibold text-slate-900">
                      {doctorCount} {doctorCount === 1 ? 'Doctor' : 'Doctors'}
                    </span>
                    <span aria-hidden="true"> · </span>
                    <span>{specialties.join(', ')}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectHospital(hospital.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>View Slots</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
