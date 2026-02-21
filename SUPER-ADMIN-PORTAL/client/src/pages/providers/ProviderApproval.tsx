import { useState, useEffect } from 'react';
import { providersService } from '@/services/providers.service';
import { formatDate } from '@/lib/utils';
import {
  CheckCircle, XCircle, RefreshCw, Building2, Mail, Phone,
  MapPin, Globe, Stethoscope, Shield, BedDouble, Eye, X,
  AlertCircle, Clock, Users, FlaskConical, Ambulance, Syringe,
  Plus, UserPlus, Send, UserCheck, Timer, Ban, Briefcase, ShieldCheck,
} from 'lucide-react';
import { toast } from 'sonner';
import { InviteHospitalModal } from '@/components/modals/InviteHospitalModal';
import { InviteDoctorModal } from '@/components/modals/InviteDoctorModal';
import { InviteAgencyModal } from '@/components/modals/InviteAgencyModal';
import { InviteInsuranceModal } from '@/components/modals/InviteInsuranceModal';

// ─── Types ─────────────────────────────────────────────────────────────────

interface Accreditation {
  type: string;
  number?: string;
}

interface Facilities {
  totalBeds?: number;
  icuBeds?: number;
  operationTheaters?: number;
  numberOfDoctors?: number;
  numberOfNurses?: number;
  registrationNumber?: string;
  taxId?: string;
  hospitalType?: string;
  yearEstablished?: string;
}

interface Services {
  emergency?: boolean;
  emergency24x7?: boolean;
  ambulance?: boolean;
  bloodBank?: boolean;
  pharmacy?: boolean;
  diagnostics?: boolean;
}

interface PendingProvider {
  id: string;
  type: string;
  name: string;
  description?: string;
  specialty?: string;
  specialties: string[];
  email: string;
  phone?: string;
  website?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
  accreditations: Accreditation[];
  facilities: Facilities;
  services: Services;
  yearsOfExperience?: number;
  verified: boolean;
  status: string;
  createdAt: string;
}

interface InvitationItem {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  hospitalName?: string;
  agencyName?: string;
  type: 'hospital' | 'doctor' | 'agency' | 'insurance';
  status: 'pending' | 'accepted' | 'expired' | 'revoked';
  inviteToken: string;
  invitedBy: { id: string; firstName: string; lastName: string; email: string } | null;
  expiresAt: string;
  createdAt: string;
  updatedAt: string;
  registrationDetails: {
    userId: string;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    status: string;
    types: string[];
    hospitalDetails?: any;
    doctorDetails?: any;
    addressDetails?: any;
    registeredAt: string;
  } | null;
}

// ─── Helper Components ──────────────────────────────────────────────────────

function ServiceBadge({ active, label, icon }: { active?: boolean; label: string; icon: React.ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
      active
        ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300'
        : 'bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-500 line-through'
    }`}>
      {icon}
      {label}
    </span>
  );
}

function InfoRow({ label, value }: { label: string; value?: string | number | null }) {
  if (!value && value !== 0) return null;
  return (
    <div className="flex flex-col sm:flex-row sm:items-start gap-1 py-1.5 border-b border-gray-100 dark:border-gray-800 last:border-0">
      <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 w-36 shrink-0 uppercase tracking-wide">
        {label}
      </span>
      <span className="text-sm text-gray-900 dark:text-white">{value}</span>
    </div>
  );
}

// ─── Detail Modal ───────────────────────────────────────────────────────────

function ProviderDetailModal({
  provider,
  onClose,
  onApprove,
  onReject,
}: {
  provider: PendingProvider;
  onClose: () => void;
  onApprove: () => void;
  onReject: () => void;
}) {
  const f = provider.facilities || {};
  const s = provider.services || {};

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 backdrop-blur-sm overflow-y-auto py-6 px-4">
      <div className="w-full max-w-3xl rounded-2xl bg-white dark:bg-gray-900 shadow-2xl border border-gray-200 dark:border-gray-700">

        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-amber-100 dark:bg-amber-900/30 p-3">
              <Building2 className="h-6 w-6 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">{provider.name}</h2>
              <div className="flex items-center gap-2 mt-1">
                <span className="inline-block bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-300 text-xs font-semibold px-2 py-0.5 rounded-full uppercase">
                  {f.hospitalType || provider.type}
                </span>
                <span className="inline-block bg-yellow-100 dark:bg-yellow-900/50 text-yellow-800 dark:text-yellow-300 text-xs font-semibold px-2 py-0.5 rounded-full">
                  Pending Approval
                </span>
              </div>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors">
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">

          {/* Hospital Identity */}
          <section>
            <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-widest mb-3 flex items-center gap-2">
              <Building2 className="h-4 w-4 text-amber-500" /> Hospital Identity
            </h3>
            <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4 space-y-1">
              <InfoRow label="Hospital Name" value={provider.name} />
              <InfoRow label="Hospital Type" value={f.hospitalType} />
              <InfoRow label="Reg. Number" value={f.registrationNumber} />
              <InfoRow label="Tax ID" value={f.taxId} />
              <InfoRow label="Year Established" value={f.yearEstablished} />
              <InfoRow label="Years of Operation" value={provider.yearsOfExperience ? `${provider.yearsOfExperience} years` : undefined} />
            </div>
          </section>

          {/* Contact */}
          <section>
            <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-widest mb-3 flex items-center gap-2">
              <Mail className="h-4 w-4 text-blue-500" /> Contact Information
            </h3>
            <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4 space-y-1">
              <InfoRow label="Hospital Email" value={provider.email} />
              <InfoRow label="Phone" value={provider.phone} />
              <InfoRow label="Website" value={provider.website} />
              <InfoRow label="Address" value={provider.address} />
              <InfoRow label="City" value={provider.city} />
              <InfoRow label="State" value={provider.state} />
              <InfoRow label="Country" value={provider.country} />
              <InfoRow label="Postal Code" value={provider.postalCode} />
            </div>
          </section>

          {/* Accreditation */}
          {provider.accreditations?.length > 0 && (
            <section>
              <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-widest mb-3 flex items-center gap-2">
                <Shield className="h-4 w-4 text-indigo-500" /> Accreditation
              </h3>
              <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4 space-y-2">
                {provider.accreditations.map((acc, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <span className="bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 px-3 py-1 rounded-full text-sm font-bold">
                      {acc.type}
                    </span>
                    {acc.number && (
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        #{acc.number}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Infrastructure */}
          <section>
            <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-widest mb-3 flex items-center gap-2">
              <BedDouble className="h-4 w-4 text-purple-500" /> Infrastructure
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { label: 'Total Beds', value: f.totalBeds },
                { label: 'ICU Beds', value: f.icuBeds },
                { label: 'Operation Theaters', value: f.operationTheaters },
                { label: 'Doctors', value: f.numberOfDoctors },
                { label: 'Nurses', value: f.numberOfNurses },
              ].map(({ label, value }) => (
                value != null && (
                  <div key={label} className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-3 text-center">
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">{value}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{label}</div>
                  </div>
                )
              ))}
            </div>
          </section>

          {/* Services */}
          <section>
            <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-widest mb-3 flex items-center gap-2">
              <Syringe className="h-4 w-4 text-rose-500" /> Services Available
            </h3>
            <div className="flex flex-wrap gap-2">
              <ServiceBadge active={s.emergency} label="Emergency" icon={<AlertCircle className="h-3 w-3" />} />
              <ServiceBadge active={s.emergency24x7} label="24×7 Emergency" icon={<Clock className="h-3 w-3" />} />
              <ServiceBadge active={s.ambulance} label="Ambulance" icon={<Ambulance className="h-3 w-3" />} />
              <ServiceBadge active={s.bloodBank} label="Blood Bank" icon={<FlaskConical className="h-3 w-3" />} />
              <ServiceBadge active={s.pharmacy} label="Pharmacy" icon={<Syringe className="h-3 w-3" />} />
              <ServiceBadge active={s.diagnostics} label="Diagnostics" icon={<Stethoscope className="h-3 w-3" />} />
            </div>
          </section>

          {/* Specialties */}
          {provider.specialties?.length > 0 && (
            <section>
              <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-widest mb-3 flex items-center gap-2">
                <Stethoscope className="h-4 w-4 text-teal-500" /> Specialties ({provider.specialties.length})
              </h3>
              <div className="flex flex-wrap gap-2">
                {provider.specialties.map((spec) => (
                  <span key={spec} className="bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 text-xs font-medium px-3 py-1 rounded-full border border-teal-200 dark:border-teal-800">
                    {spec}
                  </span>
                ))}
              </div>
            </section>
          )}

          {/* Application Meta */}
          <section>
            <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-widest mb-3 flex items-center gap-2">
              <Clock className="h-4 w-4 text-gray-400" /> Application Details
            </h3>
            <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4 space-y-1">
              <InfoRow label="Applied On" value={formatDate(provider.createdAt)} />
              <InfoRow label="Provider ID" value={provider.id} />
              <InfoRow label="Status" value={provider.status} />
            </div>
          </section>
        </div>

        {/* Modal Footer */}
        <div className="flex gap-3 p-6 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={onClose}
            className="flex-1 rounded-xl border border-gray-300 dark:border-gray-600 px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors font-medium"
          >
            Close
          </button>
          <button
            onClick={onReject}
            className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-white hover:bg-red-700 transition-colors font-medium"
          >
            <XCircle className="h-4 w-4" />
            Reject
          </button>
          <button
            onClick={onApprove}
            className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-white hover:bg-emerald-700 transition-colors font-medium"
          >
            <CheckCircle className="h-4 w-4" />
            Approve
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Provider Card ──────────────────────────────────────────────────────────

function ProviderCard({
  provider,
  onViewDetails,
  onApprove,
  onReject,
}: {
  provider: PendingProvider;
  onViewDetails: () => void;
  onApprove: () => void;
  onReject: () => void;
}) {
  const f = provider.facilities || {};
  const s = provider.services || {};
  const accTypes = provider.accreditations?.map((a) => a.type).join(', ');

  return (
    <div className="rounded-2xl border border-gray-200 dark:border-emerald-900/40 bg-white dark:bg-[#0f2518] shadow-sm hover:shadow-lg transition-all">
      {/* Card Header */}
      <div className="p-5 border-b border-gray-100 dark:border-emerald-900/30">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-amber-100 dark:bg-amber-900/30 p-2.5 shrink-0">
              <Building2 className="h-5 w-5 text-amber-600 dark:text-amber-400" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-gray-900 dark:text-white text-base leading-tight truncate">
                {provider.name}
              </h3>
              <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                <span className="bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300 text-xs font-semibold px-2 py-0.5 rounded-full uppercase">
                  {f.hospitalType || 'Hospital'}
                </span>
                {accTypes && (
                  <span className="bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 text-xs font-semibold px-2 py-0.5 rounded-full flex items-center gap-1">
                    <Shield className="h-3 w-3" />
                    {accTypes}
                  </span>
                )}
              </div>
            </div>
          </div>
          <button
            onClick={onViewDetails}
            className="shrink-0 p-2 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            title="View full details"
          >
            <Eye className="h-4 w-4 text-gray-600 dark:text-gray-400" />
          </button>
        </div>
      </div>

      {/* Contact Info */}
      <div className="px-5 py-3 space-y-2">
        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
          <Mail className="h-4 w-4 shrink-0 text-gray-400" />
          <span className="truncate">{provider.email}</span>
        </div>
        {provider.phone && (
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
            <Phone className="h-4 w-4 shrink-0 text-gray-400" />
            <span>{provider.phone}</span>
          </div>
        )}
        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
          <MapPin className="h-4 w-4 shrink-0 text-gray-400" />
          <span>{[provider.city, provider.state, provider.country].filter(Boolean).join(', ')}</span>
        </div>
        {provider.website && (
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
            <Globe className="h-4 w-4 shrink-0 text-gray-400" />
            <a href={provider.website} target="_blank" rel="noreferrer" className="truncate hover:text-emerald-600 dark:hover:text-emerald-400">
              {provider.website}
            </a>
          </div>
        )}
      </div>

      {/* Infrastructure Badges */}
      {(f.totalBeds || f.icuBeds || f.operationTheaters) && (
        <div className="px-5 py-2 border-t border-gray-100 dark:border-emerald-900/20">
          <div className="flex flex-wrap gap-2">
            {f.totalBeds != null && (
              <span className="flex items-center gap-1 bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 text-xs font-medium px-2 py-1 rounded-full">
                <BedDouble className="h-3 w-3" />
                {f.totalBeds} Beds
              </span>
            )}
            {f.icuBeds != null && (
              <span className="flex items-center gap-1 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 text-xs font-medium px-2 py-1 rounded-full">
                <BedDouble className="h-3 w-3" />
                {f.icuBeds} ICU
              </span>
            )}
            {f.operationTheaters != null && (
              <span className="flex items-center gap-1 bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-300 text-xs font-medium px-2 py-1 rounded-full">
                {f.operationTheaters} OT
              </span>
            )}
            {f.numberOfDoctors != null && (
              <span className="flex items-center gap-1 bg-teal-50 dark:bg-teal-900/20 text-teal-700 dark:text-teal-300 text-xs font-medium px-2 py-1 rounded-full">
                <Users className="h-3 w-3" />
                {f.numberOfDoctors} Doctors
              </span>
            )}
          </div>
        </div>
      )}

      {/* Services */}
      <div className="px-5 py-2 border-t border-gray-100 dark:border-emerald-900/20">
        <div className="flex flex-wrap gap-1.5">
          {s.emergency && <span className="bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 text-xs px-2 py-0.5 rounded-full">Emergency</span>}
          {s.emergency24x7 && <span className="bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 text-xs px-2 py-0.5 rounded-full">24×7</span>}
          {s.ambulance && <span className="bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-300 text-xs px-2 py-0.5 rounded-full">Ambulance</span>}
          {s.bloodBank && <span className="bg-pink-50 dark:bg-pink-900/20 text-pink-700 dark:text-pink-300 text-xs px-2 py-0.5 rounded-full">Blood Bank</span>}
          {s.pharmacy && <span className="bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 text-xs px-2 py-0.5 rounded-full">Pharmacy</span>}
          {s.diagnostics && <span className="bg-cyan-50 dark:bg-cyan-900/20 text-cyan-700 dark:text-cyan-300 text-xs px-2 py-0.5 rounded-full">Diagnostics</span>}
        </div>
      </div>

      {/* Specialties */}
      {provider.specialties?.length > 0 && (
        <div className="px-5 py-2 border-t border-gray-100 dark:border-emerald-900/20">
          <p className="text-xs text-gray-400 dark:text-gray-500 mb-1.5 uppercase tracking-wide font-semibold">Specialties</p>
          <div className="flex flex-wrap gap-1.5">
            {provider.specialties.slice(0, 4).map((s) => (
              <span key={s} className="bg-teal-50 dark:bg-teal-900/20 text-teal-700 dark:text-teal-300 text-xs px-2 py-0.5 rounded-full border border-teal-100 dark:border-teal-800">
                {s}
              </span>
            ))}
            {provider.specialties.length > 4 && (
              <span className="text-xs text-gray-400 dark:text-gray-500 px-1 py-0.5">
                +{provider.specialties.length - 4} more
              </span>
            )}
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="px-5 py-3 border-t border-gray-100 dark:border-emerald-900/20 text-xs text-gray-400 dark:text-gray-500">
        Applied {formatDate(provider.createdAt)}
      </div>

      {/* Action Buttons */}
      <div className="px-5 pb-5 flex gap-2">
        <button
          onClick={onApprove}
          className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2.5 text-sm text-white font-medium hover:bg-emerald-700 transition-colors shadow-sm"
        >
          <CheckCircle className="h-4 w-4" />
          Approve
        </button>
        <button
          onClick={onReject}
          className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-red-600 px-3 py-2.5 text-sm text-white font-medium hover:bg-red-700 transition-colors shadow-sm"
        >
          <XCircle className="h-4 w-4" />
          Reject
        </button>
      </div>
    </div>
  );
}

// ─── Invitation Status Badge ─────────────────────────────────────────────────

function InvitationStatusBadge({ status }: { status: string }) {
  const styles: Record<string, { bg: string; text: string; icon: React.ReactNode; label: string }> = {
    pending: { bg: 'bg-yellow-100 dark:bg-yellow-900/40', text: 'text-yellow-800 dark:text-yellow-300', icon: <Timer className="h-3 w-3" />, label: 'Pending Registration' },
    accepted: { bg: 'bg-emerald-100 dark:bg-emerald-900/40', text: 'text-emerald-800 dark:text-emerald-300', icon: <UserCheck className="h-3 w-3" />, label: 'Registered' },
    expired: { bg: 'bg-gray-100 dark:bg-gray-800', text: 'text-gray-600 dark:text-gray-400', icon: <Clock className="h-3 w-3" />, label: 'Expired' },
    revoked: { bg: 'bg-red-100 dark:bg-red-900/40', text: 'text-red-700 dark:text-red-300', icon: <Ban className="h-3 w-3" />, label: 'Revoked' },
  };
  const s = styles[status] || styles.pending;
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${s.bg} ${s.text}`}>
      {s.icon} {s.label}
    </span>
  );
}

// ─── Invitation Detail Modal ─────────────────────────────────────────────────

function InvitationDetailModal({ invitation, onClose }: { invitation: InvitationItem; onClose: () => void }) {
  const reg = invitation.registrationDetails;
  const h = reg?.hospitalDetails?.hospital || reg?.hospitalDetails || {};
  const infra = reg?.hospitalDetails?.infrastructure || {};
  const svc = reg?.hospitalDetails?.services || {};
  const specs = reg?.hospitalDetails?.specialties || [];
  const doc = reg?.doctorDetails || {};
  const addr = reg?.addressDetails || {};

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 backdrop-blur-sm overflow-y-auto py-6 px-4">
      <div className="w-full max-w-3xl rounded-2xl bg-white dark:bg-gray-900 shadow-2xl border border-gray-200 dark:border-gray-700">

        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <div className={`rounded-xl p-3 ${
              invitation.type === 'hospital' ? 'bg-amber-100 dark:bg-amber-900/30'
              : invitation.type === 'doctor' ? 'bg-blue-100 dark:bg-blue-900/30'
              : invitation.type === 'agency' ? 'bg-purple-100 dark:bg-purple-900/30'
              : 'bg-sky-100 dark:bg-sky-900/30'
            }`}>
              {invitation.type === 'hospital'
                ? <Building2 className="h-6 w-6 text-amber-600 dark:text-amber-400" />
                : invitation.type === 'doctor'
                ? <Stethoscope className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                : invitation.type === 'agency'
                ? <Briefcase className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                : <ShieldCheck className="h-6 w-6 text-sky-600 dark:text-sky-400" />}
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                {invitation.firstName} {invitation.lastName}
              </h2>
              <div className="flex items-center gap-2 mt-1">
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full uppercase ${
                  invitation.type === 'hospital'
                    ? 'bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-300'
                    : invitation.type === 'doctor'
                    ? 'bg-blue-100 dark:bg-blue-900/50 text-blue-800 dark:text-blue-300'
                    : invitation.type === 'agency'
                    ? 'bg-purple-100 dark:bg-purple-900/50 text-purple-800 dark:text-purple-300'
                    : 'bg-sky-100 dark:bg-sky-900/50 text-sky-800 dark:text-sky-300'
                }`}>
                  {invitation.type}
                </span>
                <InvitationStatusBadge status={invitation.status} />
              </div>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors">
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">

          {/* Invitation Info */}
          <section>
            <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-widest mb-3 flex items-center gap-2">
              <Send className="h-4 w-4 text-indigo-500" /> Invitation Details
            </h3>
            <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4 space-y-1">
              <InfoRow label="Email" value={invitation.email} />
              <InfoRow label="Name" value={`${invitation.firstName} ${invitation.lastName}`} />
              {invitation.hospitalName && <InfoRow label="Hospital Name" value={invitation.hospitalName} />}
              {invitation.agencyName && <InfoRow label="Agency Name" value={invitation.agencyName} />}
              <InfoRow label="Invited On" value={formatDate(invitation.createdAt)} />
              <InfoRow label="Expires At" value={formatDate(invitation.expiresAt)} />
              <InfoRow label="Invited By" value={invitation.invitedBy ? `${invitation.invitedBy.firstName} ${invitation.invitedBy.lastName} (${invitation.invitedBy.email})` : 'N/A'} />
              <InfoRow label="Status" value={invitation.status.toUpperCase()} />
            </div>
          </section>

          {/* Registration Details (only if accepted) */}
          {reg && (
            <>
              <section>
                <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-widest mb-3 flex items-center gap-2">
                  <UserCheck className="h-4 w-4 text-emerald-500" /> Registration Details
                </h3>
                <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4 space-y-1">
                  <InfoRow label="Full Name" value={`${reg.firstName} ${reg.lastName}`} />
                  <InfoRow label="Email" value={reg.email} />
                  <InfoRow label="Phone" value={reg.phone} />
                  <InfoRow label="Account Status" value={reg.status} />
                  <InfoRow label="Registered At" value={formatDate(reg.registeredAt)} />
                </div>
              </section>

              {/* Address */}
              {addr && (addr.address || addr.city || addr.state) && (
                <section>
                  <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-widest mb-3 flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-blue-500" /> Address
                  </h3>
                  <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4 space-y-1">
                    <InfoRow label="Address" value={addr.address} />
                    <InfoRow label="City" value={addr.city} />
                    <InfoRow label="State" value={addr.state} />
                    <InfoRow label="Country" value={addr.country} />
                    <InfoRow label="Pincode" value={addr.pincode} />
                  </div>
                </section>
              )}

              {/* Hospital-specific details */}
              {invitation.type === 'hospital' && h && (
                <>
                  <section>
                    <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-widest mb-3 flex items-center gap-2">
                      <Building2 className="h-4 w-4 text-amber-500" /> Hospital Info
                    </h3>
                    <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4 space-y-1">
                      <InfoRow label="Hospital Name" value={h.name} />
                      <InfoRow label="Hospital Email" value={h.email} />
                      <InfoRow label="Phone" value={h.phone} />
                      <InfoRow label="Type" value={h.type} />
                      <InfoRow label="Reg. Number" value={h.registrationNumber} />
                      <InfoRow label="Tax ID" value={h.taxId} />
                      <InfoRow label="Accreditation" value={h.accreditation} />
                      <InfoRow label="Accred. Number" value={h.accreditationNumber} />
                      <InfoRow label="Year Established" value={h.yearEstablished} />
                      <InfoRow label="Website" value={h.website} />
                    </div>
                  </section>

                  {/* Infrastructure */}
                  {(infra.totalBeds || infra.icuBeds || infra.operationTheaters) && (
                    <section>
                      <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-widest mb-3 flex items-center gap-2">
                        <BedDouble className="h-4 w-4 text-purple-500" /> Infrastructure
                      </h3>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {[
                          { label: 'Total Beds', value: infra.totalBeds },
                          { label: 'ICU Beds', value: infra.icuBeds },
                          { label: 'Operation Theaters', value: infra.operationTheaters },
                        ].map(({ label, value }) => value != null && (
                          <div key={label} className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-3 text-center">
                            <div className="text-2xl font-bold text-gray-900 dark:text-white">{value}</div>
                            <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{label}</div>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}

                  {/* Staff */}
                  {reg?.hospitalDetails?.staff && (
                    <section>
                      <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-widest mb-3 flex items-center gap-2">
                        <Users className="h-4 w-4 text-teal-500" /> Staff
                      </h3>
                      <div className="grid grid-cols-2 gap-3">
                        {[
                          { label: 'Doctors', value: reg.hospitalDetails.staff?.doctors },
                          { label: 'Nurses', value: reg.hospitalDetails.staff?.nurses },
                        ].map(({ label, value }) => value != null && (
                          <div key={label} className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-3 text-center">
                            <div className="text-2xl font-bold text-gray-900 dark:text-white">{value}</div>
                            <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{label}</div>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}

                  {/* Services */}
                  {svc && (
                    <section>
                      <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-widest mb-3 flex items-center gap-2">
                        <Syringe className="h-4 w-4 text-rose-500" /> Services
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        <ServiceBadge active={svc.emergency} label="Emergency" icon={<AlertCircle className="h-3 w-3" />} />
                        <ServiceBadge active={svc.emergency24x7} label="24x7 Emergency" icon={<Clock className="h-3 w-3" />} />
                        <ServiceBadge active={svc.ambulance} label="Ambulance" icon={<Ambulance className="h-3 w-3" />} />
                        <ServiceBadge active={svc.bloodBank} label="Blood Bank" icon={<FlaskConical className="h-3 w-3" />} />
                        <ServiceBadge active={svc.pharmacy} label="Pharmacy" icon={<Syringe className="h-3 w-3" />} />
                        <ServiceBadge active={svc.diagnostics} label="Diagnostics" icon={<Stethoscope className="h-3 w-3" />} />
                      </div>
                    </section>
                  )}

                  {/* Specialties */}
                  {specs?.length > 0 && (
                    <section>
                      <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-widest mb-3 flex items-center gap-2">
                        <Stethoscope className="h-4 w-4 text-teal-500" /> Specialties
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {specs.map((s: string) => (
                          <span key={s} className="bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 text-xs font-medium px-3 py-1 rounded-full border border-teal-200 dark:border-teal-800">
                            {s}
                          </span>
                        ))}
                      </div>
                    </section>
                  )}
                </>
              )}

              {/* Doctor-specific details */}
              {invitation.type === 'doctor' && doc && (
                <>
                  {doc.credentials && (
                    <section>
                      <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-widest mb-3 flex items-center gap-2">
                        <Shield className="h-4 w-4 text-indigo-500" /> Credentials
                      </h3>
                      <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4 space-y-1">
                        <InfoRow label="Medical License" value={doc.credentials.medicalLicenseNumber} />
                        <InfoRow label="License Expiry" value={doc.credentials.licenseExpiryDate} />
                        <InfoRow label="Council Reg." value={doc.credentials.medicalCouncilRegistration} />
                        <InfoRow label="NPI Number" value={doc.credentials.npiNumber} />
                        <InfoRow label="DEA Number" value={doc.credentials.deaNumber} />
                      </div>
                    </section>
                  )}

                  {doc.specialization && (
                    <section>
                      <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-widest mb-3 flex items-center gap-2">
                        <Stethoscope className="h-4 w-4 text-teal-500" /> Specialization
                      </h3>
                      <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4 space-y-1">
                        <InfoRow label="Primary" value={doc.specialization.primary} />
                        <InfoRow label="Sub-Specialization" value={doc.specialization.sub} />
                        <InfoRow label="Experience" value={doc.specialization.yearsOfExperience ? `${doc.specialization.yearsOfExperience} years` : undefined} />
                      </div>
                    </section>
                  )}

                  {doc.education && (
                    <section>
                      <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-widest mb-3 flex items-center gap-2">
                        <Shield className="h-4 w-4 text-purple-500" /> Education
                      </h3>
                      <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4 space-y-1">
                        <InfoRow label="Highest Degree" value={doc.education.highestDegree} />
                        <InfoRow label="University" value={doc.education.university} />
                        <InfoRow label="Graduation Year" value={doc.education.graduationYear} />
                        <InfoRow label="Certifications" value={doc.education.certifications} />
                      </div>
                    </section>
                  )}

                  {doc.practice && (
                    <section>
                      <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-widest mb-3 flex items-center gap-2">
                        <Building2 className="h-4 w-4 text-amber-500" /> Practice
                      </h3>
                      <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4 space-y-1">
                        <InfoRow label="Hospital" value={doc.practice.currentHospital} />
                        <InfoRow label="Consultation Fee" value={doc.practice.consultationFee} />
                        <InfoRow label="Teleconsultation" value={doc.practice.teleconsultation ? 'Yes' : 'No'} />
                        <InfoRow label="Languages" value={doc.practice.languages} />
                        <InfoRow label="Hours" value={doc.practice.consultationHours} />
                        <InfoRow label="Bio" value={doc.practice.bio} />
                      </div>
                    </section>
                  )}
                </>
              )}
            </>
          )}

          {/* No registration yet */}
          {!reg && invitation.status === 'pending' && (
            <div className="rounded-xl bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 p-6 text-center">
              <Timer className="h-8 w-8 text-yellow-500 mx-auto mb-2" />
              <p className="text-sm font-medium text-yellow-800 dark:text-yellow-300">Awaiting Registration</p>
              <p className="text-xs text-yellow-600 dark:text-yellow-400 mt-1">
                The invited person has not yet completed their registration.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex gap-3 p-6 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={onClose}
            className="flex-1 rounded-xl border border-gray-300 dark:border-gray-600 px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors font-medium"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Invitation Card ─────────────────────────────────────────────────────────

function InvitationCard({ invitation, onViewDetails }: { invitation: InvitationItem; onViewDetails: () => void }) {
  const isExpired = invitation.status === 'expired' || (invitation.status === 'pending' && new Date(invitation.expiresAt) < new Date());

  return (
    <div className={`rounded-2xl border shadow-sm hover:shadow-lg transition-all ${
      invitation.status === 'accepted'
        ? 'border-emerald-200 dark:border-emerald-900/40 bg-white dark:bg-[#0f2518]'
        : isExpired
          ? 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 opacity-75'
          : 'border-yellow-200 dark:border-yellow-900/40 bg-white dark:bg-[#1a1a0f]'
    }`}>
      {/* Card Header */}
      <div className="p-5 border-b border-gray-100 dark:border-gray-800/50">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className={`rounded-xl p-2.5 shrink-0 ${
              invitation.type === 'hospital' ? 'bg-amber-100 dark:bg-amber-900/30'
              : invitation.type === 'doctor' ? 'bg-blue-100 dark:bg-blue-900/30'
              : invitation.type === 'agency' ? 'bg-purple-100 dark:bg-purple-900/30'
              : 'bg-sky-100 dark:bg-sky-900/30'
            }`}>
              {invitation.type === 'hospital'
                ? <Building2 className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                : invitation.type === 'doctor'
                ? <Stethoscope className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                : invitation.type === 'agency'
                ? <Briefcase className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                : <ShieldCheck className="h-5 w-5 text-sky-600 dark:text-sky-400" />}
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-gray-900 dark:text-white text-base leading-tight truncate">
                {invitation.firstName} {invitation.lastName}
              </h3>
              <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full uppercase ${
                  invitation.type === 'hospital'
                    ? 'bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300'
                    : invitation.type === 'doctor'
                    ? 'bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-300'
                    : invitation.type === 'agency'
                    ? 'bg-purple-100 dark:bg-purple-900/40 text-purple-800 dark:text-purple-300'
                    : 'bg-sky-100 dark:bg-sky-900/40 text-sky-800 dark:text-sky-300'
                }`}>
                  {invitation.type}
                </span>
                <InvitationStatusBadge status={isExpired && invitation.status === 'pending' ? 'expired' : invitation.status} />
              </div>
            </div>
          </div>
          <button
            onClick={onViewDetails}
            className="shrink-0 p-2 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            title="View full details"
          >
            <Eye className="h-4 w-4 text-gray-600 dark:text-gray-400" />
          </button>
        </div>
      </div>

      {/* Contact Info */}
      <div className="px-5 py-3 space-y-2">
        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
          <Mail className="h-4 w-4 shrink-0 text-gray-400" />
          <span className="truncate">{invitation.email}</span>
        </div>
        {invitation.hospitalName && (
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
            <Building2 className="h-4 w-4 shrink-0 text-gray-400" />
            <span className="truncate">{invitation.hospitalName}</span>
          </div>
        )}
        {invitation.agencyName && (
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
            <Briefcase className="h-4 w-4 shrink-0 text-gray-400" />
            <span className="truncate">{invitation.agencyName}</span>
          </div>
        )}
      </div>

      {/* Registration summary (if accepted) */}
      {invitation.registrationDetails && (
        <div className="px-5 py-2 border-t border-gray-100 dark:border-gray-800/50">
          <div className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
            <UserCheck className="h-3.5 w-3.5" />
            Registered on {formatDate(invitation.registrationDetails.registeredAt)}
          </div>
          {invitation.registrationDetails.phone && (
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 mt-1">
              <Phone className="h-3.5 w-3.5 text-gray-400" />
              <span>{invitation.registrationDetails.phone}</span>
            </div>
          )}
        </div>
      )}

      {/* Footer */}
      <div className="px-5 py-3 border-t border-gray-100 dark:border-gray-800/50 flex items-center justify-between">
        <span className="text-xs text-gray-400 dark:text-gray-500">
          Invited {formatDate(invitation.createdAt)}
        </span>
        {invitation.invitedBy && (
          <span className="text-xs text-gray-400 dark:text-gray-500">
            by {invitation.invitedBy.firstName} {invitation.invitedBy.lastName}
          </span>
        )}
      </div>
    </div>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────

export function ProviderApproval() {
  const [activeTab, setActiveTab] = useState<'pending' | 'invitations'>('invitations');
  const [providers, setProviders] = useState<PendingProvider[]>([]);
  const [invitations, setInvitations] = useState<InvitationItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [invitationsLoading, setInvitationsLoading] = useState(true);
  const [selectedProvider, setSelectedProvider] = useState<PendingProvider | null>(null);
  const [selectedInvitation, setSelectedInvitation] = useState<InvitationItem | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showInvitationDetailModal, setShowInvitationDetailModal] = useState(false);
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showInviteHospital, setShowInviteHospital] = useState(false);
  const [showInviteDoctor, setShowInviteDoctor] = useState(false);
  const [showInviteAgency, setShowInviteAgency] = useState(false);
  const [showInviteInsurance, setShowInviteInsurance] = useState(false);
  const [invitationFilter, setInvitationFilter] = useState<'all' | 'hospital' | 'doctor' | 'agency' | 'insurance'>('all');
  const [invitationStatusFilter, setInvitationStatusFilter] = useState<'all' | 'pending' | 'accepted' | 'expired' | 'revoked'>('all');
  const [notes, setNotes] = useState('');
  const [rejectReason, setRejectReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const fetchPendingProviders = async () => {
    setIsLoading(true);
    try {
      const data = await providersService.getPending();
      setProviders(Array.isArray(data) ? data : []);
    } catch {
      toast.error('Failed to load pending providers');
      setProviders([]);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchInvitations = async () => {
    setInvitationsLoading(true);
    try {
      const data = await providersService.getInvitations();
      setInvitations(Array.isArray(data) ? data : []);
    } catch {
      toast.error('Failed to load invitations');
      setInvitations([]);
    } finally {
      setInvitationsLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingProviders();
    fetchInvitations();
  }, []);

  const filteredInvitations = invitations.filter((inv) => {
    if (invitationFilter !== 'all' && inv.type !== invitationFilter) return false;
    if (invitationStatusFilter !== 'all' && inv.status !== invitationStatusFilter) return false;
    return true;
  });

  const openApprove = (provider: PendingProvider) => {
    setSelectedProvider(provider);
    setShowDetailModal(false);
    setShowApproveModal(true);
  };

  const openReject = (provider: PendingProvider) => {
    setSelectedProvider(provider);
    setShowDetailModal(false);
    setShowRejectModal(true);
  };

  const handleApprove = async () => {
    if (!selectedProvider) return;
    setActionLoading(true);
    try {
      await providersService.approve(selectedProvider.id, notes);
      toast.success(`${selectedProvider.name} approved! Their login has been activated.`);
      setShowApproveModal(false);
      setSelectedProvider(null);
      setNotes('');
      fetchPendingProviders();
    } catch {
      toast.error('Failed to approve provider');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    if (!selectedProvider || !rejectReason.trim()) {
      toast.error('Please provide a reason for rejection');
      return;
    }
    setActionLoading(true);
    try {
      await providersService.reject(selectedProvider.id, rejectReason, notes);
      toast.success(`${selectedProvider.name} rejected.`);
      setShowRejectModal(false);
      setSelectedProvider(null);
      setRejectReason('');
      setNotes('');
      fetchPendingProviders();
    } catch {
      toast.error('Failed to reject provider');
    } finally {
      setActionLoading(false);
    }
  };

  const pendingInvCount = invitations.filter((i) => i.status === 'pending').length;
  const acceptedInvCount = invitations.filter((i) => i.status === 'accepted').length;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Provider Approval</h1>
          <p className="mt-1 text-gray-500 dark:text-gray-400">
            Track invitations and review registrations
          </p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <button
            onClick={() => { fetchPendingProviders(); fetchInvitations(); }}
            disabled={isLoading || invitationsLoading}
            className="flex items-center gap-2 rounded-xl border border-gray-300 dark:border-emerald-900/50 bg-white dark:bg-[#0f2518] px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-emerald-900/20 transition-all disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${isLoading || invitationsLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            onClick={() => setShowInviteHospital(true)}
            className="flex items-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-600 px-4 py-2 text-white font-medium shadow-lg shadow-amber-500/20 transition-all"
          >
            <Plus className="h-4 w-4" />
            <Building2 className="h-4 w-4" />
            Invite Hospital
          </button>
          <button
            onClick={() => setShowInviteDoctor(true)}
            className="flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2 text-white font-medium shadow-lg shadow-blue-500/20 transition-all"
          >
            <UserPlus className="h-4 w-4" />
            Invite Doctor
          </button>
          <button
            onClick={() => setShowInviteAgency(true)}
            className="flex items-center gap-2 rounded-xl bg-purple-600 hover:bg-purple-700 px-4 py-2 text-white font-medium shadow-lg shadow-purple-500/20 transition-all"
          >
            <Plus className="h-4 w-4" />
            <Briefcase className="h-4 w-4" />
            Invite Agency
          </button>
          <button
            onClick={() => setShowInviteInsurance(true)}
            className="flex items-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-700 px-4 py-2 text-white font-medium shadow-lg shadow-sky-500/20 transition-all"
          >
            <Plus className="h-4 w-4" />
            <ShieldCheck className="h-4 w-4" />
            Invite Insurance
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 rounded-xl p-1">
        <button
          onClick={() => setActiveTab('invitations')}
          className={`flex-1 flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-all ${
            activeTab === 'invitations'
              ? 'bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-sm'
              : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
          }`}
        >
          <Send className="h-4 w-4" />
          Invitations
          {invitations.length > 0 && (
            <span className="bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 text-xs font-semibold px-2 py-0.5 rounded-full">
              {invitations.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('pending')}
          className={`flex-1 flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-all ${
            activeTab === 'pending'
              ? 'bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-sm'
              : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
          }`}
        >
          <Clock className="h-4 w-4" />
          Pending Approval
          {providers.length > 0 && (
            <span className="bg-yellow-100 dark:bg-yellow-900/40 text-yellow-800 dark:text-yellow-300 text-xs font-semibold px-2 py-0.5 rounded-full">
              {providers.length}
            </span>
          )}
        </button>
      </div>

      {/* Invitation Stats */}
      {activeTab === 'invitations' && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 p-4 text-center">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">{invitations.length}</div>
            <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Total Invitations</div>
          </div>
          <div className="rounded-xl bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 p-4 text-center">
            <div className="text-2xl font-bold text-yellow-700 dark:text-yellow-300">{pendingInvCount}</div>
            <div className="text-xs text-yellow-600 dark:text-yellow-400 mt-0.5">Pending Registration</div>
          </div>
          <div className="rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 p-4 text-center">
            <div className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">{acceptedInvCount}</div>
            <div className="text-xs text-emerald-600 dark:text-emerald-400 mt-0.5">Registered</div>
          </div>
          <div className="rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-4 text-center">
            <div className="text-2xl font-bold text-gray-700 dark:text-gray-300">{invitations.filter((i) => i.status === 'expired' || i.status === 'revoked').length}</div>
            <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Expired / Revoked</div>
          </div>
        </div>
      )}

      {/* Invitation Filters */}
      {activeTab === 'invitations' && (
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 rounded-lg p-0.5">
            {(['all', 'hospital', 'doctor', 'agency', 'insurance'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setInvitationFilter(f)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                  invitationFilter === f
                    ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700'
                }`}
              >
                {f === 'all' ? 'All Types' : f === 'hospital' ? 'Hospitals' : f === 'doctor' ? 'Doctors' : f === 'agency' ? 'Agencies' : 'Insurance'}
              </button>
            ))}
          </div>
          <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 rounded-lg p-0.5">
            {(['all', 'pending', 'accepted', 'expired', 'revoked'] as const).map((s) => (
              <button
                key={s}
                onClick={() => setInvitationStatusFilter(s)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                  invitationStatusFilter === s
                    ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700'
                }`}
              >
                {s === 'all' ? 'All Status' : s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Content */}
      {activeTab === 'invitations' ? (
        invitationsLoading ? (
          <div className="flex items-center justify-center py-16">
            <div className="text-center">
              <div className="inline-block h-10 w-10 animate-spin rounded-full border-4 border-indigo-500 border-r-transparent"></div>
              <p className="mt-4 text-gray-500 dark:text-gray-400">Loading invitations...</p>
            </div>
          </div>
        ) : filteredInvitations.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-16 text-center">
            <Send className="mx-auto h-14 w-14 text-gray-300 dark:text-gray-600" />
            <h3 className="mt-4 text-lg font-semibold text-gray-900 dark:text-white">No invitations found</h3>
            <p className="mt-2 text-gray-500 dark:text-gray-400">
              {invitations.length > 0 ? 'No invitations match the current filters.' : 'Use the buttons above to invite hospitals or doctors.'}
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {filteredInvitations.map((invitation) => (
              <InvitationCard
                key={invitation.id}
                invitation={invitation}
                onViewDetails={() => { setSelectedInvitation(invitation); setShowInvitationDetailModal(true); }}
              />
            ))}
          </div>
        )
      ) : isLoading ? (
        <div className="flex items-center justify-center py-16">
          <div className="text-center">
            <div className="inline-block h-10 w-10 animate-spin rounded-full border-4 border-emerald-500 border-r-transparent"></div>
            <p className="mt-4 text-gray-500 dark:text-gray-400">Loading pending providers...</p>
          </div>
        </div>
      ) : providers.length === 0 ? (
        <div className="rounded-2xl border border-gray-200 dark:border-emerald-900/30 bg-white dark:bg-[#0f2518] p-16 text-center">
          <Building2 className="mx-auto h-14 w-14 text-gray-300 dark:text-gray-600" />
          <h3 className="mt-4 text-lg font-semibold text-gray-900 dark:text-white">No pending providers</h3>
          <p className="mt-2 text-gray-500 dark:text-gray-400">All provider applications have been reviewed.</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {providers.map((provider) => (
            <ProviderCard
              key={provider.id}
              provider={provider}
              onViewDetails={() => { setSelectedProvider(provider); setShowDetailModal(true); }}
              onApprove={() => openApprove(provider)}
              onReject={() => openReject(provider)}
            />
          ))}
        </div>
      )}

      {/* Detail Modal */}
      {showDetailModal && selectedProvider && (
        <ProviderDetailModal
          provider={selectedProvider}
          onClose={() => { setShowDetailModal(false); setSelectedProvider(null); }}
          onApprove={() => openApprove(selectedProvider)}
          onReject={() => openReject(selectedProvider)}
        />
      )}

      {/* Approve Confirmation Modal */}
      {showApproveModal && selectedProvider && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-gray-900 p-6 shadow-2xl border dark:border-gray-700">
            <div className="flex items-center gap-3 mb-4">
              <div className="rounded-full bg-emerald-100 dark:bg-emerald-900/30 p-3">
                <CheckCircle className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Approve Hospital</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">This will activate their login</p>
              </div>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-300 mb-4 bg-gray-50 dark:bg-gray-800 rounded-xl p-3">
              Approving <strong className="text-gray-900 dark:text-white">{selectedProvider.name}</strong> will:
              <ul className="mt-2 space-y-1 list-disc list-inside text-gray-500 dark:text-gray-400">
                <li>Mark provider as <span className="text-emerald-600 dark:text-emerald-400 font-semibold">active + verified</span></li>
                <li>Activate hospital admin login credentials</li>
                <li>Send approval email to {selectedProvider.email}</li>
              </ul>
            </p>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Notes (Optional)</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="Optional approval notes..."
            />
            <div className="mt-5 flex gap-3">
              <button
                onClick={() => { setShowApproveModal(false); setNotes(''); }}
                className="flex-1 rounded-xl border border-gray-300 dark:border-gray-600 px-4 py-2.5 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleApprove}
                disabled={actionLoading}
                className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-white font-medium hover:bg-emerald-700 transition-colors disabled:opacity-50"
              >
                {actionLoading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <CheckCircle className="h-4 w-4" />}
                Approve & Activate
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Invitation Detail Modal */}
      {showInvitationDetailModal && selectedInvitation && (
        <InvitationDetailModal
          invitation={selectedInvitation}
          onClose={() => { setShowInvitationDetailModal(false); setSelectedInvitation(null); }}
        />
      )}

      {/* Invite Hospital Modal */}
      {showInviteHospital && (
        <InviteHospitalModal onClose={() => { setShowInviteHospital(false); fetchPendingProviders(); fetchInvitations(); }} />
      )}

      {/* Invite Doctor Modal */}
      {showInviteDoctor && (
        <InviteDoctorModal onClose={() => { setShowInviteDoctor(false); fetchInvitations(); }} />
      )}

      {/* Invite Agency Modal */}
      {showInviteAgency && (
        <InviteAgencyModal onClose={() => { setShowInviteAgency(false); fetchInvitations(); }} />
      )}

      {/* Invite Insurance Modal */}
      {showInviteInsurance && (
        <InviteInsuranceModal onClose={() => { setShowInviteInsurance(false); fetchInvitations(); }} />
      )}

      {/* Reject Confirmation Modal */}
      {showRejectModal && selectedProvider && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-gray-900 p-6 shadow-2xl border dark:border-gray-700">
            <div className="flex items-center gap-3 mb-4">
              <div className="rounded-full bg-red-100 dark:bg-red-900/30 p-3">
                <XCircle className="h-6 w-6 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Reject Hospital</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">This will suspend their login</p>
              </div>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              Rejecting <strong className="text-gray-900 dark:text-white">{selectedProvider.name}</strong> will mark them inactive and suspend login access.
            </p>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Reason for Rejection <span className="text-red-500">*</span>
            </label>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              rows={3}
              required
              className="w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500 mb-3"
              placeholder="e.g., Invalid accreditation number, incomplete documents..."
            />
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Additional Notes (Optional)</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              className="w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500"
              placeholder="Any additional details..."
            />
            <div className="mt-5 flex gap-3">
              <button
                onClick={() => { setShowRejectModal(false); setRejectReason(''); setNotes(''); }}
                className="flex-1 rounded-xl border border-gray-300 dark:border-gray-600 px-4 py-2.5 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleReject}
                disabled={actionLoading}
                className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-white font-medium hover:bg-red-700 transition-colors disabled:opacity-50"
              >
                {actionLoading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <XCircle className="h-4 w-4" />}
                Reject Provider
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
