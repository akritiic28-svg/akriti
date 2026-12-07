import React, { useEffect, useMemo, useState } from 'react';
import { Calendar, Search, X } from 'lucide-react';
import { AppointmentsSection } from './components/AppointmentsSection';
import { BookingModal } from './components/BookingModal';
import { DoctorCard } from './components/DoctorCard';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HospitalsDirectory } from './components/HospitalsDirectory';
import { Navbar } from './components/Navbar';
import { RescheduleModal } from './components/RescheduleModal';
import { AuthProvider, useAuth } from './context/AuthContext';
import {
  DEHRADUN_LOCALITIES,
  DOCTORS,
  HERO_CLINIC_IMAGE,
  HOSPITALS,
  SPECIALTIES,
  getHospitalById,
  getUpcomingDates,
} from './data/dehradunCatalog';
import {
  subscribeMyAppointments,
  subscribeSlotLocksForDate,
} from './services/appointmentsService';
import {
  AppointmentRecord,
  Doctor,
  Hospital,
  SlotLockRecord,
  TimeSlotItem,
} from './types/healthslot';

function HealthSlotWorkspace() {
  const { user, authReady, authError, clearAuthError } = useAuth();
  const upcomingDates = useMemo(() => getUpcomingDates(5), []);

  const [activeSection, setActiveSection] = useState<
    'discover' | 'hospitals' | 'appointments'
  >('discover');

  const [selectedDate, setSelectedDate] = useState(upcomingDates[0].iso);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>('All Specialties');
  const [selectedLocality, setSelectedLocality] = useState<string>('All Localities');
  const [selectedHospitalId, setSelectedHospitalId] = useState<string>('');
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  // Real-time slot locks keyed by date
  const [locksByDate, setLocksByDate] = useState<Record<string, Set<string>>>({});
  const [extraSubscribedDate, setExtraSubscribedDate] = useState<string | null>(null);

  // Patient appointments synced from Firestore
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [appointmentsLoading, setAppointmentsLoading] = useState(false);

  // Active modals
  const [bookingTarget, setBookingTarget] = useState<{
    doctor: Doctor;
    hospital: Hospital;
    slot: TimeSlotItem;
  } | null>(null);
  const [rescheduleTarget, setRescheduleTarget] = useState<AppointmentRecord | null>(null);

  // Subscribe to live slot locks for the selected date
  useEffect(() => {
    const unsubscribe = subscribeSlotLocksForDate(
      selectedDate,
      (locks: SlotLockRecord[]) => {
        setLocksByDate((prev) => ({
          ...prev,
          [selectedDate]: new Set(locks.map((l) => l.id)),
        }));
      },
      (err) => {
        console.error('Slot lock subscription error:', err);
      }
    );
    return unsubscribe;
  }, [selectedDate]);

  // Also subscribe to an alternate date when rescheduling
  useEffect(() => {
    if (!extraSubscribedDate || extraSubscribedDate === selectedDate) return;
    const unsubscribe = subscribeSlotLocksForDate(
      extraSubscribedDate,
      (locks: SlotLockRecord[]) => {
        setLocksByDate((prev) => ({
          ...prev,
          [extraSubscribedDate]: new Set(locks.map((l) => l.id)),
        }));
      },
      (err) => {
        console.error('Reschedule lock subscription error:', err);
      }
    );
    return unsubscribe;
  }, [extraSubscribedDate, selectedDate]);

  // Subscribe to signed-in patient's appointments
  useEffect(() => {
    if (!authReady || !user) {
      setAppointments([]);
      setAppointmentsLoading(false);
      return;
    }
    setAppointmentsLoading(true);
    const unsubscribe = subscribeMyAppointments(
      user.uid,
      (records) => {
        setAppointments(records);
        setAppointmentsLoading(false);
      },
      (err) => {
        console.error('Appointments subscription error:', err);
        setAppointmentsLoading(false);
      }
    );
    return unsubscribe;
  }, [authReady, user]);

  const filteredDoctors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return DOCTORS.filter((doc) => {
      const hospital = getHospitalById(doc.hospitalId);
      if (!hospital) return false;

      if (selectedHospitalId && doc.hospitalId !== selectedHospitalId) {
        return false;
      }
      if (
        selectedSpecialty !== 'All Specialties' &&
        doc.specialty !== selectedSpecialty
      ) {
        return false;
      }
      if (
        selectedLocality !== 'All Localities' &&
        hospital.locality !== selectedLocality
      ) {
        return false;
      }
      if (q.length > 0) {
        const haystack = [
          doc.name,
          doc.specialty,
          doc.qualifications,
          hospital.name,
          hospital.locality,
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(q);
      }
      return true;
    });
  }, [searchQuery, selectedSpecialty, selectedLocality, selectedHospitalId]);

  const activeBookedLockIds = locksByDate[selectedDate] || new Set<string>();
  const confirmedCount = appointments.filter((a) => a.status === 'confirmed').length;
  const activeHospitalFilter = selectedHospitalId
    ? getHospitalById(selectedHospitalId)
    : undefined;

  const handleSelectHospitalFromDirectory = (hospitalId: string) => {
    setSelectedHospitalId(hospitalId);
    setSelectedLocality('All Localities');
    setActiveSection('discover');
    setTimeout(() => {
      document.getElementById('find-doctors')?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  const handleHeroSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveSection('discover');
    document.getElementById('find-doctors')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar
        activeSection={activeSection}
        onNavigate={(section) => {
          setActiveSection(section);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        appointmentCount={confirmedCount}
      />

      {authError && (
        <div className="bg-red-50 border-b border-red-200 px-4 py-2.5">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-4 text-xs text-red-800">
            <span>{authError}</span>
            <button
              type="button"
              onClick={clearAuthError}
              aria-label="Dismiss message"
              className="p-1 rounded hover:bg-red-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <main className="flex-1">
        {activeSection === 'discover' && (
          <>
            {/* Hero 2-Column Split */}
            <section className="bg-white border-b border-slate-200">
              <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 lg:py-14">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
                  <div className="lg:col-span-7 flex flex-col justify-center">
                    <p className="text-xs font-medium text-teal-800">
                      Dehradun, Uttarakhand · Outpatient Slot Booking
                    </p>
                    <h1 className="mt-3 font-display text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-slate-900 leading-[1.15] text-balance max-w-2xl">
                      Book Dehradun doctor appointments without the reception queue.
                    </h1>
                    <p className="mt-4 text-base text-slate-600 leading-relaxed max-w-xl">
                      Search doctors by specialty or neighborhood, check real-time outpatient timings at partner hospitals and clinics, and reserve your slot online in under a minute.
                    </p>

                    <form
                      onSubmit={handleHeroSearchSubmit}
                      className="mt-7 flex flex-col sm:flex-row gap-2.5 max-w-xl"
                    >
                      <div className="relative flex-1">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Search doctor, specialty, or hospital..."
                          aria-label="Search doctor, specialty, or hospital"
                          className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-teal-700"
                        />
                      </div>
                      <button
                        type="submit"
                        className="px-5 py-2.5 text-sm font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
                      >
                        Find Available Slots
                      </button>
                    </form>
                  </div>

                  <div className="lg:col-span-5">
                    <div className="h-64 sm:h-72 lg:h-full min-h-[280px] rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 relative">
                      {!heroImgFailed ? (
                        <img
                          src={HERO_CLINIC_IMAGE}
                          alt="Sunlit outpatient clinic reception in Dehradun"
                          referrerPolicy="no-referrer"
                          onError={() => setHeroImgFailed(true)}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-slate-100">
                          <span className="font-display text-lg font-semibold text-slate-800">
                            Dehradun Partner Clinics
                          </span>
                          <span className="text-xs text-slate-500 mt-1">
                            Direct OPD Timings &amp; Online Slot Tokens
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* 4-column summary strip */}
                <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 border border-slate-200 rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-slate-200 bg-slate-50/50">
                  <div className="p-4 sm:p-5">
                    <div className="font-mono tabular-nums text-xl font-semibold text-slate-900">
                      {HOSPITALS.length} Centres
                    </div>
                    <div className="mt-1 text-xs text-slate-600">
                      Partner hospitals &amp; clinics in Dehradun
                    </div>
                  </div>
                  <div className="p-4 sm:p-5">
                    <div className="font-mono tabular-nums text-xl font-semibold text-slate-900">
                      {DOCTORS.length} Doctors
                    </div>
                    <div className="mt-1 text-xs text-slate-600">
                      Across 8 outpatient specialties
                    </div>
                  </div>
                  <div className="p-4 sm:p-5">
                    <div className="font-mono tabular-nums text-xl font-semibold text-slate-900">
                      Live Slots
                    </div>
                    <div className="mt-1 text-xs text-slate-600">
                      Instant clinic check-in token code
                    </div>
                  </div>
                  <div className="p-4 sm:p-5">
                    <div className="font-mono tabular-nums text-xl font-semibold text-slate-900">
                      ₹0 Online Fee
                    </div>
                    <div className="mt-1 text-xs text-slate-600">
                      Pay consultation fee directly at clinic
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Doctor Search & Live Slot Picker */}
            <section
              id="find-doctors"
              className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6"
            >
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-bold text-slate-900">
                    Find a Doctor &amp; Book an Open Slot
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Choose a visit date, filter by specialty or Dehradun locality, and click any available timing.
                  </p>
                </div>

                {/* Date Selector */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  {upcomingDates.map((d) => (
                    <button
                      key={d.iso}
                      type="button"
                      onClick={() => setSelectedDate(d.iso)}
                      className={`px-3 py-2 rounded-lg border text-left transition-colors whitespace-nowrap shrink-0 ${
                        selectedDate === d.iso
                          ? 'bg-slate-900 border-slate-900 text-white'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <div className="text-[11px] font-medium leading-none">
                        {d.dayLabel}
                      </div>
                      <div className="text-xs font-mono tabular-nums mt-1 leading-none">
                        {d.dateLabel}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Filters Toolbar */}
              <div className="bg-white border border-slate-200 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter by doctor or clinic..."
                    aria-label="Filter by doctor or clinic"
                    className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-teal-700"
                  />
                </div>

                <select
                  value={selectedSpecialty}
                  onChange={(e) => setSelectedSpecialty(e.target.value)}
                  aria-label="Filter by medical specialty"
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:bg-white focus:border-teal-700"
                >
                  {SPECIALTIES.map((spec) => (
                    <option key={spec} value={spec}>
                      {spec}
                    </option>
                  ))}
                </select>

                <select
                  value={selectedLocality}
                  onChange={(e) => {
                    setSelectedLocality(e.target.value);
                    setSelectedHospitalId('');
                  }}
                  aria-label="Filter by Dehradun locality"
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:bg-white focus:border-teal-700"
                >
                  {DEHRADUN_LOCALITIES.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>

              {activeHospitalFilter && (
                <div className="flex items-center justify-between gap-3 px-4 py-2.5 bg-teal-50/70 border border-teal-200 rounded-lg text-xs text-teal-950">
                  <span>
                    Showing doctors at <strong>{activeHospitalFilter.name}</strong> ({activeHospitalFilter.locality})
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedHospitalId('')}
                    className="font-medium text-teal-800 hover:underline whitespace-nowrap"
                  >
                    Show all hospitals
                  </button>
                </div>
              )}

              {filteredDoctors.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
                  <p className="font-display text-base font-semibold text-slate-900">
                    No matching doctors found
                  </p>
                  <p className="mt-1.5 text-sm text-slate-600">
                    Try clearing your search term or selecting all specialties and localities.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedSpecialty('All Specialties');
                      setSelectedLocality('All Localities');
                      setSelectedHospitalId('');
                    }}
                    className="mt-4 px-4 py-2 text-sm font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  {filteredDoctors.map((doctor) => {
                    const hospital = getHospitalById(doctor.hospitalId);
                    if (!hospital) return null;
                    return (
                      <DoctorCard
                        key={doctor.id}
                        doctor={doctor}
                        hospital={hospital}
                        selectedDate={selectedDate}
                        bookedLockIds={activeBookedLockIds}
                        onSelectSlot={(doc, hosp, slot) =>
                          setBookingTarget({ doctor: doc, hospital: hosp, slot })
                        }
                      />
                    );
                  })}
                </div>
              )}
            </section>

            {/* How It Works */}
            <section
              id="how-it-works"
              className="bg-white border-t border-slate-200 py-12"
            >
              <div className="max-w-6xl mx-auto px-4 sm:px-6">
                <div className="max-w-xl">
                  <h2 className="font-display text-2xl font-bold text-slate-900">
                    How HealthSlot Works
                  </h2>
                  <p className="mt-2 text-sm text-slate-600">
                    Designed to replace unanswered reception phone calls and walk-in queue uncertainty in Dehradun.
                  </p>
                </div>

                <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="border border-slate-200 rounded-xl p-6">
                    <h3 className="font-display text-base font-semibold text-slate-900">
                      01. Search by Specialty or Locality
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      Filter verified doctors across Rajpur Road, Ballupur, GMS Road, Jakhan, Race Course, and Clement Town.
                    </p>
                  </div>
                  <div className="border border-slate-200 rounded-xl p-6">
                    <h3 className="font-display text-base font-semibold text-slate-900">
                      02. Pick an Open Timing
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      See live open OPD timings for today and upcoming days, sign in with Google, and reserve your exact slot.
                    </p>
                  </div>
                  <div className="border border-slate-200 rounded-xl p-6">
                    <h3 className="font-display text-base font-semibold text-slate-900">
                      03. Check In With Your Token
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      Present your booking code at the clinic reception desk and pay the standard consultation fee directly at the hospital.
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}

        {activeSection === 'hospitals' && (
          <HospitalsDirectory
            onSelectHospital={handleSelectHospitalFromDirectory}
          />
        )}

        {activeSection === 'appointments' && (
          <AppointmentsSection
            appointments={appointments}
            loading={appointmentsLoading}
            onFindDoctors={() => setActiveSection('discover')}
            onReschedule={(apt) => {
              setExtraSubscribedDate(apt.date);
              setRescheduleTarget(apt);
            }}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="bg-white border-t border-slate-200 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            <span className="font-display font-semibold text-slate-900 text-sm">
              HealthSlot
            </span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>Dehradun Doctor &amp; Clinic Appointment Booking</span>
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setActiveSection('discover')}
              className="hover:text-slate-900 transition-colors"
            >
              Find Doctors
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('hospitals')}
              className="hover:text-slate-900 transition-colors"
            >
              Clinics
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('appointments')}
              className="hover:text-slate-900 transition-colors inline-flex items-center gap-1"
            >
              <Calendar className="w-3.5 h-3.5" />
              My Appointments
            </button>
          </div>
        </div>
      </footer>

      {bookingTarget && (
        <BookingModal
          doctor={bookingTarget.doctor}
          hospital={bookingTarget.hospital}
          date={selectedDate}
          slot={bookingTarget.slot}
          onClose={() => setBookingTarget(null)}
          onBooked={() => {
            // Live snapshot updates slotLocks & appointments automatically
          }}
        />
      )}

      {rescheduleTarget && (
        <RescheduleModal
          appointment={rescheduleTarget}
          bookedLockIdsByDate={locksByDate}
          onDateChangeForLocks={(d) => setExtraSubscribedDate(d)}
          onClose={() => setRescheduleTarget(null)}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <HealthSlotWorkspace />
      </AuthProvider>
    </ErrorBoundary>
  );
}
