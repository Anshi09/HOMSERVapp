import { useState } from 'react';
import {
  ArrowRight,
  CalendarClock,
  ChevronRight,
  ClipboardList,
  Headphones,
  MapPin,
  Search,
  Star,
  Tag,
} from 'lucide-react';
import {
  BookingStatusText,
  CategoryIcon,
  ProAvatar,
  VerifiedLabel,
} from '@/src/components/common/UI';
import {
  CITIES,
  HERO_IMAGE,
  OFFERS,
  SERVICE_CATEGORIES,
  SERVICES,
} from '@/src/services/mock/seedData';
import { useHomeServeStore } from '@/src/store/useHomeServeStore';
import {
  filterAndSortProfessionals,
  formatINR,
  formatShortDate,
} from '@/src/utils/marketplace';

interface HomeScreenProps {
  onOpenLocationModal: () => void;
}

export function HomeScreen({ onOpenLocationModal }: HomeScreenProps) {
  const {
    customer,
    selectedCity,
    selectedArea,
    bookings,
    jobs,
    professionals,
    navigate,
    goTab,
    setExploreFilter,
    showToast,
  } = useHomeServeStore();

  const [searchInput, setSearchInput] = useState('');

  const cityInfo = CITIES.find((c) => c.id === selectedCity) ?? CITIES[0];
  const nearbyPros = filterAndSortProfessionals(professionals, {
    city: selectedCity,
    sortBy: 'rating',
  });
  const fallbackPros =
    nearbyPros.length > 0
      ? nearbyPros
      : filterAndSortProfessionals(professionals, { sortBy: 'rating' }).slice(0, 4);

  const popularServices = SERVICES.filter((s) => s.popular).slice(0, 4);
  const recommendedServices = SERVICES.filter((s) => s.recommended).slice(0, 3);
  const upcomingBooking = bookings.find(
    (b) => b.status === 'confirmed' || b.status === 'pending' || b.status === 'in-progress'
  );
  const recentCompleted = bookings.filter((b) => b.status === 'completed').slice(0, 2);
  const quotedJobsCount = jobs.filter((j) => j.status === 'quoted').length;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setExploreFilter('all', searchInput.trim());
    goTab('explore');
  };

  return (
    <div className="space-y-8 pb-8 animate-fade-in">
      {/* Desktop welcome + location + search strip */}
      <section className="space-y-4">
        <div className="hidden items-end justify-between gap-4 lg:flex">
          <div>
            <button
              type="button"
              onClick={onOpenLocationModal}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F766E] hover:underline"
            >
              <MapPin className="h-3.5 w-3.5" />
              <span>
                {selectedArea}, {cityInfo.name} · Change
              </span>
            </button>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#0F172A]">
              Good day, {customer.fullName.split(' ')[0]}
            </h1>
          </div>
          <p className="text-xs text-slate-500">
            Demo data adapter active · {cityInfo.activePros} verified pros in {cityInfo.name}
          </p>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="What service do you need?"
            aria-label="What service do you need?"
            className="h-12 w-full rounded-2xl border border-slate-200 bg-white pr-24 pl-11 text-sm text-[#0F172A] shadow-sm placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none"
          />
          <button
            type="submit"
            className="absolute top-1.5 right-1.5 bottom-1.5 rounded-xl bg-[#2563EB] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
          >
            Search
          </button>
        </form>
      </section>

      {/* Hero Split Banner */}
      <section className="grid items-stretch overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm lg:grid-cols-12">
        <div className="flex flex-col justify-center p-5 sm:p-6 lg:col-span-6 lg:p-8">
          <p className="text-xs font-semibold text-[#0F766E]">
            Same-day & scheduled service in {selectedArea}
          </p>
          <h2 className="mt-2 text-2xl font-extrabold leading-tight tracking-tight text-[#0F172A] text-balance lg:text-3xl">
            Reliable help for every corner of your home
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[#475569]">
            Book a background-verified specialist at upfront rates or describe a custom job to compare quotations.
          </p>
          <div className="mt-5 flex items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => navigate({ view: 'post-job' })}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8] whitespace-nowrap sm:flex-none sm:px-5"
            >
              <ClipboardList className="h-4 w-4 shrink-0" />
              <span>Post a Job{quotedJobsCount > 0 ? ` (${quotedJobsCount})` : ''}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setExploreFilter('all', '');
                goTab('explore');
              }}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-[#0F172A] hover:bg-slate-100 whitespace-nowrap sm:flex-none"
            >
              <span>Browse services</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
            </button>
          </div>
        </div>
        <div className="relative h-48 bg-slate-100 sm:h-60 lg:col-span-6 lg:h-full">
          <img
            src={HERO_IMAGE}
            alt="Verified technician performing AC maintenance in a modern Indian home"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-transparent lg:hidden" />
        </div>
      </section>

      {/* Upcoming Booking Preview */}
      {upcomingBooking && (
        <section className="rounded-2xl border border-blue-200 bg-blue-50/60 p-4 sm:p-5">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-[#2563EB] shadow-sm">
                <CalendarClock className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <BookingStatusText status={upcomingBooking.status} />
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                  <span className="font-mono text-slate-600">{upcomingBooking.id}</span>
                </div>
                <h3 className="mt-1 truncate text-sm font-bold text-[#0F172A]">
                  {upcomingBooking.serviceTitle}
                </h3>
                <p className="mt-0.5 text-xs text-slate-600 tabular-nums">
                  {upcomingBooking.professionalName} · {formatShortDate(upcomingBooking.scheduledDate)} at{' '}
                  {upcomingBooking.timeSlot} · Arrival OTP{' '}
                  <span className="font-mono font-bold text-[#0F172A]">
                    {upcomingBooking.arrivalOtp}
                  </span>
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => navigate({ view: 'chat', bookingId: upcomingBooking.id })}
                className="min-h-[40px] rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Chat
              </button>
              <button
                type="button"
                onClick={() => navigate({ view: 'booking-detail', bookingId: upcomingBooking.id })}
                className="min-h-[40px] rounded-xl bg-[#2563EB] px-4 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
              >
                View booking
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Service Categories Grid (all 10) */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold tracking-tight text-[#0F172A]">
            Service categories
          </h2>
          <button
            type="button"
            onClick={() => {
              setExploreFilter('all', '');
              goTab('explore');
            }}
            className="text-xs font-semibold text-[#2563EB] hover:underline"
          >
            View all
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
          {SERVICE_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setExploreFilter(cat.id, '');
                goTab('explore');
              }}
              className="group flex flex-col items-start rounded-2xl border border-slate-200 bg-white p-3.5 text-left transition-all hover:border-blue-300 hover:shadow-sm active:scale-[0.98]"
            >
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-xl ${cat.accentBg} ${cat.accentText}`}
              >
                <CategoryIcon name={cat.iconName} className="h-5 w-5" />
              </div>
              <p className="mt-3 text-sm font-bold text-[#0F172A] group-hover:text-[#2563EB]">
                {cat.shortName}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
                From {formatINR(cat.startingPrice)}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Popular Services */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold tracking-tight text-[#0F172A]">Popular services</h2>
          <button
            type="button"
            onClick={() => {
              setExploreFilter('all', '');
              goTab('explore');
            }}
            className="text-xs font-semibold text-[#2563EB] hover:underline"
          >
            Explore catalog
          </button>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {popularServices.map((srv) => (
            <button
              key={srv.id}
              type="button"
              onClick={() => navigate({ view: 'service-detail', serviceId: srv.id })}
              className="flex flex-col rounded-2xl border border-slate-200 bg-white p-4 text-left transition-all hover:border-blue-300 hover:shadow-sm"
            >
              {srv.imageUrl && (
                <div className="mb-3 h-28 w-full overflow-hidden rounded-xl bg-slate-100">
                  <img
                    src={srv.imageUrl}
                    alt={srv.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500 tabular-nums">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                <span className="font-semibold text-slate-800">{srv.rating}</span>
                <span aria-hidden="true">·</span>
                <span>{srv.durationMinutes} min</span>
              </div>
              <h3 className="mt-1.5 text-sm font-bold leading-snug text-[#0F172A]">
                {srv.title}
              </h3>
              <p className="mt-1 line-clamp-2 flex-1 text-xs leading-relaxed text-slate-500">
                {srv.summary}
              </p>
              <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5">
                <span className="text-sm font-bold text-[#0F172A] tabular-nums">
                  {formatINR(srv.basePrice)}
                </span>
                <span className="inline-flex items-center text-xs font-semibold text-[#2563EB]">
                  Details <ChevronRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Nearby Verified Professionals */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-[#0F172A]">
              Nearby verified professionals
            </h2>
            <p className="text-xs text-slate-500">
              Background-checked specialists approved in {cityInfo.name}
            </p>
          </div>
          <button
            type="button"
            onClick={() => goTab('explore')}
            className="text-xs font-semibold text-[#2563EB] hover:underline"
          >
            See all
          </button>
        </div>

        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {fallbackPros.slice(0, 6).map((pro) => (
            <button
              key={pro.id}
              type="button"
              onClick={() => navigate({ view: 'professional-profile', professionalId: pro.id })}
              className="flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-white p-4 text-left transition-all hover:border-blue-300 hover:shadow-sm"
            >
              <ProAvatar
                name={pro.fullName}
                initials={pro.initials}
                photoUrl={pro.photoUrl}
                tone={pro.avatarTone}
                size="lg"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="truncate text-sm font-bold text-[#0F172A]">{pro.fullName}</h3>
                  <span className="inline-flex shrink-0 items-center gap-0.5 text-xs font-bold text-[#0F172A] tabular-nums">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {pro.rating}
                  </span>
                </div>
                <p className="truncate text-xs text-slate-500">{pro.headline}</p>
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 tabular-nums">
                  <VerifiedLabel compact />
                  <span aria-hidden="true">·</span>
                  <span>{pro.experienceYears} yrs exp</span>
                  <span aria-hidden="true">·</span>
                  <span>{pro.completedJobs} jobs</span>
                </div>
                <p className="mt-2 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-[#0F172A] tabular-nums">
                  <span>Visit from {formatINR(pro.baseVisitCharge)}</span>
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                  <span className="font-medium text-[#0F766E]">
                    {pro.availableToday ? 'Available today' : 'Next slot tomorrow'}
                  </span>
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Special Offers */}
      <section>
        <h2 className="mb-4 text-lg font-bold tracking-tight text-[#0F172A]">Special offers</h2>
        <div className="grid gap-3 md:grid-cols-3">
          {OFFERS.map((offer) => (
            <div
              key={offer.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4"
            >
              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0F766E]">
                  <Tag className="h-3.5 w-3.5" />
                  <span>{offer.highlightText}</span>
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                  <span className="font-normal text-slate-500">Till {offer.validTill}</span>
                </div>
                <h3 className="mt-2 text-sm font-bold text-[#0F172A]">{offer.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">{offer.subtitle}</p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="font-mono text-xs font-bold text-[#2563EB]">
                  {offer.couponCode}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(offer.couponCode).catch(() => {});
                    showToast(`Coupon ${offer.couponCode} copied — apply at checkout`);
                  }}
                  className="text-xs font-semibold text-[#0F172A] hover:text-[#2563EB]"
                >
                  Copy code
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Recommended & Recently Booked Split */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-base font-bold text-[#0F172A]">Recommended for your home</h2>
          <div className="mt-3 divide-y divide-slate-100">
            {recommendedServices.map((srv) => (
              <button
                key={srv.id}
                type="button"
                onClick={() => navigate({ view: 'service-detail', serviceId: srv.id })}
                className="flex w-full items-center justify-between gap-3 py-3 text-left transition-colors hover:bg-slate-50"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#0F172A]">{srv.title}</p>
                  <p className="text-xs text-slate-500 tabular-nums">
                    {srv.durationMinutes} min · {srv.warrantyDays > 0 ? `${srv.warrantyDays}-day warranty` : 'Flexible schedule'}
                  </p>
                </div>
                <span className="shrink-0 text-sm font-bold text-[#2563EB] tabular-nums">
                  {formatINR(srv.basePrice)}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5">
          <div>
            <h2 className="text-base font-bold text-[#0F172A]">Recently booked</h2>
            {recentCompleted.length === 0 ? (
              <p className="mt-3 text-xs text-slate-500">Your completed services will appear here.</p>
            ) : (
              <div className="mt-3 divide-y divide-slate-100">
                {recentCompleted.map((b) => (
                  <div key={b.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#0F172A]">
                        {b.serviceTitle}
                      </p>
                      <p className="text-xs text-slate-500">
                        {b.professionalName} · {formatShortDate(b.scheduledDate)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        navigate({
                          view: 'direct-booking',
                          serviceId: b.serviceId,
                          professionalId: b.professionalId,
                        })
                      }
                      className="shrink-0 text-xs font-semibold text-[#2563EB] hover:underline"
                    >
                      Book again
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => navigate({ view: 'settings', section: 'help' })}
            className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-left transition-colors hover:bg-slate-100"
          >
            <span className="flex items-center gap-2.5">
              <Headphones className="h-4 w-4 text-[#0F766E]" />
              <span>
                <span className="block text-xs font-bold text-[#0F172A]">
                  Need help with a booking?
                </span>
                <span className="block text-[11px] text-slate-500">
                  24×7 support, warranty claims & FAQs
                </span>
              </span>
            </span>
            <ChevronRight className="h-4 w-4 text-slate-400" />
          </button>
        </div>
      </section>
    </div>
  );
}
