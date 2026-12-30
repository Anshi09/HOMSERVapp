import { useState } from 'react';
import {
  AlertTriangle,
  ChevronRight,
  CreditCard,
  FileText,
  Headphones,
  LogOut,
  MapPin,
  Plus,
  ShieldCheck,
  Star,
  Trash2,
} from 'lucide-react';
import { EmptyState, SubpageHeader } from '@/src/components/common/UI';
import { CITIES } from '@/src/services/mock/seedData';
import { backendConfig } from '@/src/services/supabase/client';
import { addressSchema, profileSetupSchema } from '@/src/schemas/validation';
import { useHomeServeStore } from '@/src/store/useHomeServeStore';
import type { SavedAddress } from '@/src/types';
import { formatINR } from '@/src/utils/marketplace';

export function ProfileScreen() {
  const {
    customer,
    addresses,
    bookings,
    payments,
    reviews,
    updateCustomerProfile,
    navigate,
    logout,
  } = useHomeServeStore();

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(customer.fullName);
  const [email, setEmail] = useState(customer.email);
  const [error, setError] = useState<string | null>(null);

  const cityName = CITIES.find((c) => c.id === customer.city)?.name ?? 'Bengaluru';

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsed = profileSetupSchema.safeParse({ fullName: name, email });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }
    updateCustomerProfile({ fullName: parsed.data.fullName, email: parsed.data.email });
    setEditing(false);
  };

  const rows = [
    {
      label: 'Saved addresses',
      meta: `${addresses.length} saved`,
      Icon: MapPin,
      onClick: () => navigate({ view: 'addresses' }),
    },
    {
      label: 'Payment history',
      meta: `${payments.length} transactions`,
      Icon: CreditCard,
      onClick: () => navigate({ view: 'payment-history' }),
    },
    {
      label: 'My reviews & ratings',
      meta: `${reviews.filter((r) => r.customerName === customer.fullName).length} reviews`,
      Icon: Star,
      onClick: () => navigate({ view: 'reviews', mode: 'list' }),
    },
    {
      label: 'Complaints & support',
      meta: 'Raise or track tickets',
      Icon: AlertTriangle,
      onClick: () => navigate({ view: 'complaints' }),
    },
    {
      label: 'Help & FAQs',
      meta: '24×7 customer assistance',
      Icon: Headphones,
      onClick: () => navigate({ view: 'settings', section: 'help' }),
    },
    {
      label: 'Privacy policy',
      meta: 'How we protect your data',
      Icon: ShieldCheck,
      onClick: () => navigate({ view: 'settings', section: 'privacy' }),
    },
    {
      label: 'Terms & conditions',
      meta: 'Booking & cancellation rules',
      Icon: FileText,
      onClick: () => navigate({ view: 'settings', section: 'terms' }),
    },
  ];

  return (
    <div className="space-y-6 pb-8 animate-fade-in">
      <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#2563EB] text-xl font-extrabold text-white">
              {customer.fullName
                .split(' ')
                .map((w) => w[0])
                .join('')
                .slice(0, 2)
                .toUpperCase()}
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-[#0F172A]">{customer.fullName}</h1>
              <p className="text-xs text-slate-600 tabular-nums">
                +91 {customer.phone} · {customer.area}, {cityName}
              </p>
              <p className="mt-0.5 text-[11px] text-[#0F766E]">
                {customer.email || 'Add email for GST invoices'} · {bookings.length} bookings
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setEditing((v) => !v)}
            className="min-h-[40px] rounded-xl border border-slate-200 px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            {editing ? 'Cancel' : 'Edit profile'}
          </button>
        </div>

        {editing && (
          <form onSubmit={handleSave} className="mt-5 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2">
            <div>
              <label htmlFor="pf-name" className="block text-xs font-semibold text-slate-700">
                Full name
              </label>
              <input
                id="pf-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-slate-300 px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="pf-email" className="block text-xs font-semibold text-slate-700">
                Email
              </label>
              <input
                id="pf-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-slate-300 px-3 text-sm"
              />
            </div>
            {error && <p className="text-xs text-rose-700 sm:col-span-2">{error}</p>}
            <button
              type="submit"
              className="min-h-[42px] rounded-xl bg-[#2563EB] px-4 text-xs font-semibold text-white sm:col-span-2 sm:w-fit"
            >
              Save changes
            </button>
          </form>
        )}
      </section>

      <section className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {rows.map(({ label, meta, Icon, onClick }) => (
          <button
            key={label}
            type="button"
            onClick={onClick}
            className="flex min-h-[60px] w-full items-center gap-3.5 px-4 py-3 text-left transition-colors hover:bg-slate-50"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
              <Icon className="h-4 w-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-[#0F172A]">{label}</span>
              <span className="block text-xs text-slate-500">{meta}</span>
            </span>
            <ChevronRight className="h-4 w-4 text-slate-400" />
          </button>
        ))}
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
        <p className="text-xs text-slate-500">
          Backend adapter: <span className="font-semibold text-slate-700">{backendConfig.providerLabel}</span>
        </p>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate({ view: 'settings', section: 'delete' })}
            className="text-xs font-semibold text-rose-700 hover:underline"
          >
            Delete account
          </button>
          <button
            type="button"
            onClick={logout}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 text-xs font-semibold text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}

export function AddressesScreen() {
  const { addresses, selectedCity, addAddress, setDefaultAddress, deleteAddress, goBack } =
    useHomeServeStore();
  const [showForm, setShowForm] = useState(false);
  const [label, setLabel] = useState<SavedAddress['label']>('Home');
  const [flatOrHouse, setFlatOrHouse] = useState('');
  const [streetArea, setStreetArea] = useState('');
  const [landmark, setLandmark] = useState('');
  const [pincode, setPincode] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsed = addressSchema.safeParse({ label, flatOrHouse, streetArea, landmark, pincode });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }
    addAddress(
      {
        label: parsed.data.label,
        flatOrHouse: parsed.data.flatOrHouse,
        streetArea: parsed.data.streetArea,
        landmark: parsed.data.landmark,
        city: selectedCity,
        pincode: parsed.data.pincode,
      },
      true
    );
    setFlatOrHouse('');
    setStreetArea('');
    setLandmark('');
    setPincode('');
    setShowForm(false);
  };

  return (
    <div className="space-y-5 pb-20 animate-fade-in">
      <SubpageHeader
        title="Saved addresses"
        onBack={goBack}
        rightSlot={
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex min-h-[38px] items-center gap-1 rounded-xl bg-[#2563EB] px-3 text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </button>
        }
      />

      {showForm && (
        <form
          onSubmit={handleAdd}
          className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5"
        >
          <div className="flex gap-2">
            {(['Home', 'Work', 'Parents', 'Other'] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLabel(l)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  label === l ? 'bg-[#2563EB] text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                {l}
              </button>
            ))}
          </div>
          <input
            type="text"
            value={flatOrHouse}
            onChange={(e) => setFlatOrHouse(e.target.value)}
            placeholder="Flat / House number"
            className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"
          />
          <input
            type="text"
            value={streetArea}
            onChange={(e) => setStreetArea(e.target.value)}
            placeholder="Street / Society / Area"
            className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              value={landmark}
              onChange={(e) => setLandmark(e.target.value)}
              placeholder="Landmark (optional)"
              className="h-11 rounded-xl border border-slate-300 px-3 text-sm"
            />
            <input
              type="text"
              maxLength={6}
              value={pincode}
              onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
              placeholder="6-digit pincode"
              className="h-11 rounded-xl border border-slate-300 px-3 text-sm"
            />
          </div>
          {error && <p className="text-xs text-rose-700">{error}</p>}
          <button
            type="submit"
            className="min-h-[44px] rounded-xl bg-[#0F766E] px-5 text-xs font-semibold text-white"
          >
            Save address
          </button>
        </form>
      )}

      {addresses.length === 0 ? (
        <EmptyState
          icon={<MapPin className="h-5 w-5" />}
          title="No saved addresses"
          description="Add a home or work address for faster checkout."
        />
      ) : (
        <div className="space-y-3">
          {addresses.map((addr) => (
            <div key={addr.id} className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-[#0F172A]">
                    {addr.label}
                    {addr.isDefault && (
                      <span className="ml-2 text-xs font-semibold text-[#0F766E]">Default</span>
                    )}
                  </p>
                  <p className="mt-1 text-xs text-slate-600">{addr.flatOrHouse}</p>
                  <p className="text-xs text-slate-500">
                    {addr.streetArea} — {addr.pincode}
                  </p>
                  {addr.landmark && (
                    <p className="mt-0.5 text-[11px] text-slate-400">Near {addr.landmark}</p>
                  )}
                </div>
                <button
                  type="button"
                  aria-label={`Delete ${addr.label} address`}
                  onClick={() => deleteAddress(addr.id)}
                  className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              {!addr.isDefault && (
                <button
                  type="button"
                  onClick={() => setDefaultAddress(addr.id)}
                  className="mt-3 text-xs font-semibold text-[#2563EB] hover:underline"
                >
                  Set as default
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function PaymentHistoryScreen() {
  const { payments, goBack } = useHomeServeStore();
  return (
    <div className="space-y-5 pb-20 animate-fade-in">
      <SubpageHeader
        title="Payment history"
        subtitle="All transactions verified in Razorpay Test Mode"
        onBack={goBack}
      />
      {payments.length === 0 ? (
        <EmptyState
          icon={<CreditCard className="h-5 w-5" />}
          title="No payments yet"
          description="Receipts from completed bookings appear here."
        />
      ) : (
        <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
          {payments.map((p) => (
            <div key={p.id} className="flex items-center justify-between gap-3 p-4">
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-[#0F172A]">{p.serviceTitle}</p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {p.bookingId} · {p.method.toUpperCase().replace(/_/g, ' ')} · {p.createdAt}
                </p>
                <p className="mt-0.5 font-mono text-[11px] text-slate-400">
                  {p.referenceId} · Test Mode
                </p>
              </div>
              <div className="shrink-0 text-right tabular-nums">
                <p className="text-sm font-extrabold text-[#0F172A]">{formatINR(p.amount)}</p>
                <p className="text-[11px] font-semibold capitalize text-[#0F766E]">{p.status}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function SettingsScreen({ section = 'help' }: { section?: 'privacy' | 'terms' | 'help' | 'delete' }) {
  const { deleteAccountAndReset, goBack, navigate } = useHomeServeStore();
  const [confirmText, setConfirmText] = useState('');

  const title =
    section === 'privacy'
      ? 'Privacy Policy'
      : section === 'terms'
        ? 'Terms & Conditions'
        : section === 'delete'
          ? 'Delete Account Request'
          : 'Help & Support';

  return (
    <div className="space-y-5 pb-20 animate-fade-in">
      <SubpageHeader title={title} onBack={goBack} />
      <div className="mx-auto max-w-2xl space-y-4 rounded-2xl border border-slate-200 bg-white p-6 text-sm leading-relaxed text-slate-600">
        {section === 'privacy' && (
          <>
            <h2 className="text-base font-bold text-[#0F172A]">Your privacy on HomeServe</h2>
            <p>
              Customer phone numbers, saved addresses, chat conversations, and uploaded job media are protected under Row Level Security (RLS) in our Supabase schema. Media assets use private storage buckets accessed only via time-limited signed URLs.
            </p>
            <p>
              HomeServe never stores card details, CVVs, or UPI PINs inside the mobile app or database.
            </p>
          </>
        )}
        {section === 'terms' && (
          <>
            <h2 className="text-base font-bold text-[#0F172A]">Booking & cancellation terms</h2>
            <p>
              Pending bookings may be cancelled free of charge. Confirmed appointments can be rescheduled or cancelled free up to 2 hours before arrival. Arrival OTP verification must be completed before work begins.
            </p>
            <p>
              Service warranties cover workmanship for the duration displayed on each service page. Spare parts replaced with approval are billed transparently at MRP.
            </p>
          </>
        )}
        {section === 'help' && (
          <>
            <h2 className="text-base font-bold text-[#0F172A]">How can we help?</h2>
            <p>
              For booking delays, warranty claims, or invoice requests, open a ticket directly from your booking so our support team sees the full timeline immediately.
            </p>
            <button
              type="button"
              onClick={() => navigate({ view: 'complaints' })}
              className="min-h-[42px] rounded-xl bg-[#2563EB] px-4 text-xs font-semibold text-white"
            >
              Open Complaints & Support
            </button>
          </>
        )}
        {section === 'delete' && (
          <>
            <h2 className="text-base font-bold text-rose-700">Request account deletion</h2>
            <p>
              Deleting your account clears your local demo profile, addresses, bookings, and conversations. Type <span className="font-mono font-bold text-[#0F172A]">DELETE</span> below to confirm.
            </p>
            <input
              type="text"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder="Type DELETE"
              className="h-11 w-full rounded-xl border border-rose-200 px-3 text-sm"
            />
            <button
              type="button"
              disabled={confirmText.trim().toUpperCase() !== 'DELETE'}
              onClick={deleteAccountAndReset}
              className="min-h-[44px] rounded-xl bg-rose-600 px-5 text-xs font-semibold text-white disabled:bg-rose-300"
            >
              Confirm account deletion
            </button>
          </>
        )}
      </div>
    </div>
  );
}
