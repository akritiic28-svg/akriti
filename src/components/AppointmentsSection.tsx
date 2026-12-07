import React, { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { DEHRADUN_LOCALITIES } from '../data/dehradunCatalog';
import {
  cancelAppointment,
  markAppointmentCompleted,
} from '../services/appointmentsService';
import { AppointmentRecord, AppointmentStatus } from '../types/healthslot';
import { GoogleLogoIcon } from './Navbar';

interface AppointmentsSectionProps {
  appointments: AppointmentRecord[];
  loading: boolean;
  onFindDoctors: () => void;
  onReschedule: (appointment: AppointmentRecord) => void;
}

export function AppointmentsSection({
  appointments,
  loading,
  onFindDoctors,
  onReschedule,
}: AppointmentsSectionProps) {
  const { user, profile, signingIn, signInWithGoogle, updatePatientProfile } = useAuth();
  const [statusFilter, setStatusFilter] = useState<'all' | AppointmentStatus>('all');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const [editingProfile, setEditingProfile] = useState(false);
  const [profileName, setProfileName] = useState(profile?.displayName || user?.displayName || '');
  const [profilePhone, setProfilePhone] = useState(profile?.phone || '');
  const [profileLocality, setProfileLocality] = useState(profile?.locality || 'Rajpur Road');
  const [savingProfile, setSavingProfile] = useState(false);

  const openProfileEditor = () => {
    setProfileName(profile?.displayName || user?.displayName || '');
    setProfilePhone(profile?.phone || '');
    setProfileLocality(profile?.locality || 'Rajpur Road');
    setEditingProfile(true);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await updatePatientProfile({
        displayName: profileName,
        phone: profilePhone,
        locality: profileLocality,
      });
      setEditingProfile(false);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleCancel = async (apt: AppointmentRecord) => {
    setBusyId(apt.id);
    setActionError(null);
    try {
      await cancelAppointment(apt);
      setConfirmCancelId(null);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to cancel appointment.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleComplete = async (aptId: string) => {
    setBusyId(aptId);
    setActionError(null);
    try {
      await markAppointmentCompleted(aptId);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to update appointment status.'
      );
    } finally {
      setBusyId(null);
    }
  };

  if (!user) {
    return (
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 max-w-2xl mx-auto text-center">
          <h2 className="font-display text-2xl font-bold text-slate-900">
            Your Dehradun Appointments
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
            Sign in with Google to view your booked clinic tokens, reschedule visit timings, or release a slot if your schedule changes.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              disabled={signingIn}
              className="inline-flex items-center gap-2.5 px-5 py-2.5 text-sm font-medium text-slate-900 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
            >
              <GoogleLogoIcon />
              <span>{signingIn ? 'Signing in...' : 'Continue with Google'}</span>
            </button>
            <button
              type="button"
              onClick={onFindDoctors}
              className="px-5 py-2.5 text-sm font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors"
            >
              Browse Doctors First
            </button>
          </div>
        </div>
      </section>
    );
  }

  const filteredAppointments =
    statusFilter === 'all'
      ? appointments
      : appointments.filter((a) => a.status === statusFilter);

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Patient account summary */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {user.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.displayName || 'Patient'}
                referrerPolicy="no-referrer"
                className="w-12 h-12 rounded-full object-cover border border-slate-200"
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-teal-700 text-white font-display font-semibold flex items-center justify-center">
                {(user.displayName || 'P')[0].toUpperCase()}
              </div>
            )}
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900">
                {profile?.displayName || user.displayName || 'Patient Account'}
              </h2>
              <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500 mt-0.5">
                <span>{user.email}</span>
                {profile?.phone && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{profile.phone}</span>
                  </>
                )}
                {profile?.locality && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{profile.locality}, Dehradun</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={editingProfile ? () => setEditingProfile(false) : openProfileEditor}
              className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 whitespace-nowrap"
            >
              {editingProfile ? 'Close Details' : 'Saved Contact Info'}
            </button>
            <button
              type="button"
              onClick={onFindDoctors}
              className="px-4 py-2 text-xs font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 whitespace-nowrap"
            >
              Book New Slot
            </button>
          </div>
        </div>

        {editingProfile && (
          <form
            onSubmit={handleSaveProfile}
            className="mt-5 pt-5 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
          >
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Patient Name
              </label>
              <input
                type="text"
                required
                maxLength={100}
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-teal-700"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Default Phone
              </label>
              <input
                type="tel"
                maxLength={20}
                value={profilePhone}
                onChange={(e) => setProfilePhone(e.target.value)}
                placeholder="9876543210"
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-teal-700"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Preferred Locality
              </label>
              <select
                value={profileLocality}
                onChange={(e) => setProfileLocality(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-teal-700"
              >
                {DEHRADUN_LOCALITIES.filter((l) => l !== 'All Localities').map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              disabled={savingProfile}
              className="px-4 py-2 text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 disabled:opacity-60"
            >
              {savingProfile ? 'Saving...' : 'Save Contact'}
            </button>
          </form>
        )}
      </div>

      {/* Appointments Header & Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-xl font-bold text-slate-900">
            Booked Appointments
          </h3>
          <p className="text-sm text-slate-600">
            Show your booking token at clinic reception 10 minutes before your slot.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
          {(['all', 'confirmed', 'completed', 'cancelled'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize transition-colors whitespace-nowrap ${
                statusFilter === tab
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {actionError && (
        <div
          role="alert"
          className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3"
        >
          {actionError}
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((item) => (
            <div
              key={item}
              className="h-32 bg-white border border-slate-200 rounded-xl animate-pulse"
            />
          ))}
        </div>
      ) : filteredAppointments.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <p className="font-display text-base font-semibold text-slate-900">
            {statusFilter === 'all'
              ? 'No appointments booked yet'
              : `No ${statusFilter} appointments`}
          </p>
          <p className="mt-1.5 text-sm text-slate-600">
            Search Dehradun doctors by specialty or locality and pick an open timing in seconds.
          </p>
          <button
            type="button"
            onClick={onFindDoctors}
            className="mt-5 px-4 py-2 text-sm font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors"
          >
            Find a Doctor
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredAppointments.map((apt) => {
            const formattedDate = new Date(`${apt.date}T00:00:00`).toLocaleDateString(
              'en-IN',
              {
                weekday: 'short',
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              }
            );

            return (
              <article
                key={apt.id}
                className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="font-mono tabular-nums text-sm font-semibold text-teal-800">
                      {apt.bookingCode}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      /
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium">
                      {apt.status === 'confirmed' && (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-teal-700" />
                          <span className="text-teal-800">Confirmed</span>
                        </>
                      )}
                      {apt.status === 'completed' && (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-slate-600" />
                          <span className="text-slate-700">Visit Completed</span>
                        </>
                      )}
                      {apt.status === 'cancelled' && (
                        <>
                          <XCircle className="w-3.5 h-3.5 text-red-600" />
                          <span className="text-red-700">Cancelled</span>
                        </>
                      )}
                    </span>
                  </div>

                  <div>
                    <h4 className="font-display text-lg font-semibold text-slate-900">
                      {apt.doctorName}
                    </h4>
                    <p className="text-xs text-slate-600 mt-0.5">
                      {apt.specialty} · Patient: {apt.patientName}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-600 pt-1">
                    <span className="inline-flex items-center gap-1.5 font-mono tabular-nums text-slate-800 font-medium">
                      <Calendar className="w-3.5 h-3.5 text-teal-700" />
                      {formattedDate}
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-mono tabular-nums text-slate-800 font-medium">
                      <Clock className="w-3.5 h-3.5 text-teal-700" />
                      {apt.timeSlot}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      {apt.hospitalName}, {apt.hospitalLocality}
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      {apt.patientPhone}
                    </span>
                  </div>

                  {apt.visitReason && (
                    <p className="text-xs text-slate-500">
                      Note: {apt.visitReason}
                    </p>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-3 shrink-0 border-t lg:border-t-0 pt-4 lg:pt-0 border-slate-100">
                  <div className="text-xs text-slate-500">
                    Fee at clinic:{' '}
                    <span className="font-mono tabular-nums font-semibold text-slate-900 text-sm">
                      ₹{apt.consultationFeeInr}
                    </span>
                  </div>

                  {apt.status === 'confirmed' && (
                    <div className="flex flex-wrap items-center gap-2">
                      {confirmCancelId === apt.id ? (
                        <>
                          <button
                            type="button"
                            disabled={busyId === apt.id}
                            onClick={() => void handleCancel(apt)}
                            className="px-3 py-1.5 text-xs font-medium text-white bg-red-700 rounded-lg hover:bg-red-800 whitespace-nowrap disabled:opacity-60"
                          >
                            {busyId === apt.id ? 'Cancelling...' : 'Confirm Cancel'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmCancelId(null)}
                            className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 whitespace-nowrap"
                          >
                            Keep Slot
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => onReschedule(apt)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 whitespace-nowrap"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                            Reschedule
                          </button>
                          <button
                            type="button"
                            disabled={busyId === apt.id}
                            onClick={() => void handleComplete(apt.id)}
                            className="px-3 py-1.5 text-xs font-medium text-teal-800 bg-teal-50 border border-teal-200 rounded-lg hover:bg-teal-100 whitespace-nowrap"
                          >
                            Mark Visited
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmCancelId(apt.id)}
                            className="px-3 py-1.5 text-xs font-medium text-red-700 bg-white border border-red-200 rounded-lg hover:bg-red-50 whitespace-nowrap"
                          >
                            Cancel
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
