import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Clock,
  MapPin,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { HomeServeLogo } from '@/src/components/common/UI';
import { CITIES, HERO_IMAGE } from '@/src/services/mock/seedData';
import {
  addressSchema,
  loginSchema,
  otpSchema,
  profileSetupSchema,
  registerSchema,
} from '@/src/schemas/validation';
import { useHomeServeStore } from '@/src/store/useHomeServeStore';
import type { CityId, SavedAddress } from '@/src/types';

export function AuthFlow() {
  const {
    authStep,
    setAuthStep,
    pendingAuth,
    startOtpFlow,
    completeOtpVerification,
    completeProfileSetup,
    completeLocationSetup,
    signInDemoCustomer,
    customer,
  } = useHomeServeStore();

  const [phone, setPhone] = useState(pendingAuth?.phone || '');
  const [fullName, setFullName] = useState(customer.fullName || '');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [resendTimer, setResendTimer] = useState(25);
  const [selectedCity, setSelectedCity] = useState<CityId>(customer.city);
  const [selectedArea, setSelectedArea] = useState(customer.area || 'Indiranagar');
  const [addAddressNow, setAddAddressNow] = useState(false);
  const [flatOrHouse, setFlatOrHouse] = useState('');
  const [streetArea, setStreetArea] = useState('');
  const [landmark, setLandmark] = useState('');
  const [pincode, setPincode] = useState('');
  const [addressLabel, setAddressLabel] = useState<SavedAddress['label']>('Home');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authStep !== 'verify-otp') return;
    setResendTimer(25);
    const id = window.setInterval(() => {
      setResendTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [authStep]);

  const activeCity = CITIES.find((c) => c.id === selectedCity) ?? CITIES[0];

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = loginSchema.safeParse({ phone });
    if (!res.success) {
      setError(res.error.issues[0].message);
      return;
    }
    startOtpFlow({ mode: 'login', fullName: '', phone: res.data.phone, email: '' });
    setOtp('');
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = registerSchema.safeParse({ fullName, phone, email });
    if (!res.success) {
      setError(res.error.issues[0].message);
      return;
    }
    startOtpFlow({
      mode: 'register',
      fullName: res.data.fullName,
      phone: res.data.phone,
      email: res.data.email,
    });
    setOtp('');
  };

  const handleOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = otpSchema.safeParse(otp);
    if (!res.success) {
      setError(res.error.issues[0].message);
      return;
    }
    if (otp !== '123456') {
      setError('Use demo OTP 123456 to verify in local preview mode.');
      return;
    }
    completeOtpVerification();
  };

  const handleProfileSetupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = profileSetupSchema.safeParse({ fullName, email });
    if (!res.success) {
      setError(res.error.issues[0].message);
      return;
    }
    completeProfileSetup(res.data.fullName, res.data.email);
  };

  const handleLocationFinish = () => {
    setError(null);
    if (addAddressNow) {
      const res = addressSchema.safeParse({
        label: addressLabel,
        flatOrHouse,
        streetArea,
        landmark,
        pincode,
      });
      if (!res.success) {
        setError(res.error.issues[0].message);
        return;
      }
      completeLocationSetup(selectedCity, selectedArea, {
        label: res.data.label,
        flatOrHouse: res.data.flatOrHouse,
        streetArea: res.data.streetArea,
        landmark: res.data.landmark,
        city: selectedCity,
        pincode: res.data.pincode,
      });
      return;
    }
    completeLocationSetup(selectedCity, selectedArea);
  };

  if (authStep === 'splash') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#2563EB] px-6 text-white">
        <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-white text-[#2563EB] shadow-lg">
          <svg viewBox="0 0 24 24" className="h-9 w-9" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 10.5L12 3l9 7.5" />
            <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
            <path d="M9.5 14.5l1.8 1.8 3.6-3.8" />
          </svg>
        </div>
        <h1 className="mt-5 text-3xl font-extrabold tracking-tight">HomeServe</h1>
        <p className="mt-2 text-sm text-blue-100">Trusted local home services near you</p>
        <button
          type="button"
          onClick={() => setAuthStep('welcome')}
          className="mt-8 min-h-[44px] rounded-xl bg-white px-6 py-2.5 text-sm font-semibold text-[#2563EB] shadow-sm transition-transform active:scale-95"
        >
          Continue
        </button>
      </div>
    );
  }

  if (authStep === 'welcome') {
    return (
      <div className="min-h-screen bg-[#F8FAFC]">
        <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 lg:px-8">
          <HomeServeLogo size="md" />
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setError(null);
                setAuthStep('login');
              }}
              className="min-h-[40px] rounded-xl px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 whitespace-nowrap"
            >
              Sign in
            </button>
          </div>
        </header>

        <main className="mx-auto grid max-w-6xl items-stretch gap-8 px-5 pt-2 pb-12 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:pt-8">
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="text-xs font-semibold text-[#0F766E]">
              Serving Bengaluru, Mumbai, Pune, Hyderabad, Delhi NCR & Chennai
            </p>
            <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-[#0F172A] text-balance sm:text-4xl lg:text-5xl">
              Verified home professionals, ready when you are
            </h1>
            <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-[#475569]">
              Compare transparent prices, book trusted local experts directly, or post a custom job to receive competitive quotations right in the app.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={signInDemoCustomer}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#1D4ED8] active:scale-[0.98]"
              >
                Explore HomeServe
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setAuthStep('register');
                }}
                className="inline-flex min-h-[48px] items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-[#0F172A] transition-colors hover:bg-slate-50"
              >
                Create account
              </button>
            </div>

            <div className="mt-8 grid grid-cols-3 gap-4 border-t border-slate-200 pt-6">
              <div>
                <BadgeCheck className="h-5 w-5 text-[#0F766E]" />
                <p className="mt-2 text-sm font-bold text-[#0F172A]">KYC Verified</p>
                <p className="mt-0.5 text-xs text-slate-500">Approved pros only</p>
              </div>
              <div>
                <ShieldCheck className="h-5 w-5 text-[#2563EB]" />
                <p className="mt-2 text-sm font-bold text-[#0F172A]">Arrival OTP</p>
                <p className="mt-0.5 text-xs text-slate-500">Safe doorstep check</p>
              </div>
              <div>
                <Clock className="h-5 w-5 text-[#0F766E]" />
                <p className="mt-2 text-sm font-bold text-[#0F172A]">Upfront Pricing</p>
                <p className="mt-0.5 text-xs text-slate-500">No surprise fees</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-64 overflow-hidden rounded-3xl bg-slate-200 shadow-sm sm:h-80 lg:h-full lg:min-h-[460px]">
              <img
                src={HERO_IMAGE}
                alt="HomeServe technician servicing a split air conditioner inside a sunlit living room"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 via-slate-950/35 to-transparent p-5 text-white">
                <p className="text-sm font-bold">10 home service categories</p>
                <p className="mt-0.5 text-xs text-slate-200">
                  Electricians · Plumbers · Deep Cleaning · AC Repair · Carpentry & more
                </p>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] px-4 py-8">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 animate-fade-in">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              setError(null);
              if (authStep === 'verify-otp') setAuthStep(pendingAuth?.mode || 'login');
              else if (authStep === 'profile-setup') setAuthStep('verify-otp');
              else if (authStep === 'location-setup') setAuthStep('profile-setup');
              else setAuthStep('welcome');
            }}
            aria-label="Go back"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <HomeServeLogo size="sm" />
        </div>

        {authStep === 'login' && (
          <form onSubmit={handleLoginSubmit} className="mt-6 space-y-4">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-[#0F172A]">Welcome back</h1>
              <p className="mt-1 text-sm text-slate-500">
                Sign in with your mobile number to receive a 6-digit OTP.
              </p>
            </div>
            <div>
              <label htmlFor="login-phone" className="block text-xs font-semibold text-slate-700">
                Mobile number
              </label>
              <div className="mt-1.5 flex items-center rounded-xl border border-slate-300 bg-white px-3 focus-within:border-[#2563EB] focus-within:ring-2 focus-within:ring-blue-100">
                <span className="border-r border-slate-200 pr-3 text-sm font-semibold text-slate-600">
                  +91
                </span>
                <input
                  id="login-phone"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  placeholder="9876543210"
                  className="h-12 w-full bg-transparent pl-3 text-sm font-medium text-[#0F172A] outline-none"
                />
              </div>
            </div>
            {error && (
              <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                {error}
              </p>
            )}
            <button
              type="submit"
              className="flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#2563EB] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
            >
              Send OTP
            </button>
            <div className="border-t border-slate-100 pt-4 text-center">
              <p className="text-xs text-slate-500">
                New to HomeServe?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setAuthStep('register');
                  }}
                  className="font-semibold text-[#2563EB] hover:underline"
                >
                  Create account
                </button>
              </p>
              <button
                type="button"
                onClick={signInDemoCustomer}
                className="mt-3 text-xs font-semibold text-[#0F766E] hover:underline"
              >
                Continue with demo customer account
              </button>
            </div>
          </form>
        )}

        {authStep === 'register' && (
          <form onSubmit={handleRegisterSubmit} className="mt-6 space-y-4">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-[#0F172A]">
                Create your account
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Book verified home specialists and manage schedules in one place.
              </p>
            </div>
            <div>
              <label htmlFor="reg-name" className="block text-xs font-semibold text-slate-700">
                Full name
              </label>
              <input
                id="reg-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Anshika Rao"
                className="mt-1.5 h-12 w-full rounded-xl border border-slate-300 px-3 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="reg-phone" className="block text-xs font-semibold text-slate-700">
                Mobile number
              </label>
              <div className="mt-1.5 flex items-center rounded-xl border border-slate-300 px-3 focus-within:border-[#2563EB]">
                <span className="border-r border-slate-200 pr-3 text-sm font-semibold text-slate-600">
                  +91
                </span>
                <input
                  id="reg-phone"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  placeholder="9876543210"
                  className="h-12 w-full bg-transparent pl-3 text-sm text-[#0F172A] outline-none"
                />
              </div>
            </div>
            <div>
              <label htmlFor="reg-email" className="block text-xs font-semibold text-slate-700">
                Email address (optional)
              </label>
              <input
                id="reg-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.in"
                className="mt-1.5 h-12 w-full rounded-xl border border-slate-300 px-3 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
              />
            </div>
            {error && (
              <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                {error}
              </p>
            )}
            <button
              type="submit"
              className="flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#2563EB] px-4 py-3 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
            >
              Verify phone number
            </button>
          </form>
        )}

        {authStep === 'verify-otp' && (
          <form onSubmit={handleOtpSubmit} className="mt-6 space-y-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-[#2563EB]">
              <Smartphone className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-[#0F172A]">Enter OTP</h1>
              <p className="mt-1 text-sm text-slate-500">
                We sent a 6-digit verification code to +91 {pendingAuth?.phone || phone}.
              </p>
              <p className="mt-2 rounded-xl bg-teal-50 px-3 py-2 text-xs font-medium text-[#0F766E]">
                Demo verification mode: enter <span className="font-mono font-bold">123456</span>
              </p>
            </div>
            <div>
              <label htmlFor="otp-input" className="block text-xs font-semibold text-slate-700">
                6-digit OTP
              </label>
              <input
                id="otp-input"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                placeholder="123456"
                className="mt-1.5 h-12 w-full rounded-xl border border-slate-300 px-4 text-center font-mono text-lg font-bold tracking-[0.4em] text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
              />
            </div>
            {error && (
              <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                {error}
              </p>
            )}
            <button
              type="submit"
              className="flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#2563EB] px-4 py-3 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
            >
              Verify & Continue
            </button>
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>{resendTimer > 0 ? `Resend code in ${resendTimer}s` : 'Didn’t receive code?'}</span>
              <button
                type="button"
                disabled={resendTimer > 0}
                onClick={() => setResendTimer(25)}
                className="font-semibold text-[#2563EB] disabled:text-slate-400"
              >
                Resend OTP
              </button>
            </div>
          </form>
        )}

        {authStep === 'profile-setup' && (
          <form onSubmit={handleProfileSetupSubmit} className="mt-6 space-y-4">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-[#0F172A]">
                Complete your profile
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                So verified professionals know who they are assisting.
              </p>
            </div>
            <div>
              <label htmlFor="setup-name" className="block text-xs font-semibold text-slate-700">
                Full name
              </label>
              <input
                id="setup-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-1.5 h-12 w-full rounded-xl border border-slate-300 px-3 text-sm text-[#0F172A]"
              />
            </div>
            <div>
              <label htmlFor="setup-email" className="block text-xs font-semibold text-slate-700">
                Email for invoices (optional)
              </label>
              <input
                id="setup-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.in"
                className="mt-1.5 h-12 w-full rounded-xl border border-slate-300 px-3 text-sm text-[#0F172A]"
              />
            </div>
            {error && (
              <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                {error}
              </p>
            )}
            <button
              type="submit"
              className="flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#2563EB] px-4 py-3 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
            >
              Next: Choose Location
            </button>
          </form>
        )}

        {authStep === 'location-setup' && (
          <div className="mt-6 space-y-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-[#0F766E]">
              <MapPin className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-[#0F172A]">
                Choose your service city
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                We’ll match you with verified professionals available in your neighbourhood.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {CITIES.map((city) => {
                const active = city.id === selectedCity;
                return (
                  <button
                    key={city.id}
                    type="button"
                    onClick={() => {
                      setSelectedCity(city.id);
                      setSelectedArea(city.areas[0]);
                    }}
                    className={`rounded-xl border px-3 py-2.5 text-left transition-colors ${
                      active
                        ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <p className="text-sm font-semibold">{city.name}</p>
                    <p className="text-[11px] opacity-75">{city.activePros} verified pros</p>
                  </button>
                );
              })}
            </div>
            <div>
              <label htmlFor="setup-area" className="block text-xs font-semibold text-slate-700">
                Locality
              </label>
              <select
                id="setup-area"
                value={selectedArea}
                onChange={(e) => setSelectedArea(e.target.value)}
                className="mt-1.5 h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-[#0F172A]"
              >
                {activeCity.areas.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>

            <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={addAddressNow}
                onChange={(e) => setAddAddressNow(e.target.checked)}
                className="h-4 w-4 rounded accent-[#2563EB]"
              />
              Add my first home address now
            </label>

            {addAddressNow && (
              <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
                <div className="flex gap-2">
                  {(['Home', 'Work', 'Parents', 'Other'] as const).map((lbl) => (
                    <button
                      key={lbl}
                      type="button"
                      onClick={() => setAddressLabel(lbl)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                        addressLabel === lbl
                          ? 'bg-[#2563EB] text-white'
                          : 'bg-white text-slate-600'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={flatOrHouse}
                  onChange={(e) => setFlatOrHouse(e.target.value)}
                  placeholder="Flat / Floor / House no."
                  className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs"
                />
                <input
                  type="text"
                  value={streetArea}
                  onChange={(e) => setStreetArea(e.target.value)}
                  placeholder="Street / Society / Area"
                  className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                    placeholder="Landmark (optional)"
                    className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-xs"
                  />
                  <input
                    type="text"
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                    placeholder="Pincode"
                    className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-xs"
                  />
                </div>
              </div>
            )}

            {error && (
              <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                {error}
              </p>
            )}

            <button
              type="button"
              onClick={handleLocationFinish}
              className="flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#2563EB] px-4 py-3 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
            >
              Start exploring HomeServe
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
