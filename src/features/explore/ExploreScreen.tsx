import { useState } from 'react';
import { Map, Search, SlidersHorizontal, Star, X } from 'lucide-react';
import {
  EmptyState,
  ProAvatar,
  VerifiedLabel,
} from '@/src/components/common/UI';
import { MapPreview } from '@/src/services/maps/MapPreview';
import { CITIES, SERVICE_CATEGORIES, SERVICES } from '@/src/services/mock/seedData';
import { useHomeServeStore } from '@/src/store/useHomeServeStore';
import type { ProfessionalSortBy, ServiceCategoryId } from '@/src/types';
import {
  filterAndSortProfessionals,
  filterServices,
  formatINR,
} from '@/src/utils/marketplace';

export function ExploreScreen() {
  const {
    selectedCity,
    selectedArea,
    setLocation,
    exploreCategory,
    exploreQuery,
    setExploreFilter,
    professionals,
    navigate,
  } = useHomeServeStore();

  const [mode, setMode] = useState<'services' | 'professionals'>('services');
  const [sortBy, setSortBy] = useState<ProfessionalSortBy>('rating');
  const [onlyToday, setOnlyToday] = useState(false);
  const [showMap, setShowMap] = useState(false);

  const cityInfo = CITIES.find((c) => c.id === selectedCity) ?? CITIES[0];

  const matchedServices = filterServices(SERVICES, {
    categoryId: exploreCategory,
    query: exploreQuery,
  });

  const matchedPros = filterAndSortProfessionals(professionals, {
    city: selectedCity,
    categoryId: exploreCategory,
    query: exploreQuery,
    onlyAvailableToday: onlyToday,
    sortBy,
  });

  const allCityApprovedCount = filterAndSortProfessionals(professionals, {
    city: selectedCity,
  }).length;

  const resetFilters = () => {
    setExploreFilter('all', '');
    setOnlyToday(false);
    setSortBy('rating');
  };

  return (
    <div className="space-y-5 pb-8 animate-fade-in">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0F172A]">
            Explore services & pros
          </h1>
          <p className="text-xs text-slate-500">
            Showing verified professionals in {selectedArea}, {cityInfo.name} ({allCityApprovedCount}{' '}
            active)
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate({ view: 'post-job' })}
          className="inline-flex min-h-[40px] items-center justify-center rounded-xl border border-blue-200 bg-blue-50 px-4 text-xs font-semibold text-[#2563EB] hover:bg-blue-100"
        >
          Need a custom quote? Post a Job
        </button>
      </div>

      {/* Search + Mode Switch */}
      <div className="grid gap-3 md:grid-cols-12">
        <div className="relative md:col-span-7">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={exploreQuery}
            onChange={(e) => setExploreFilter(exploreCategory, e.target.value)}
            placeholder="Search AC service, electrician, leak repair, cleaning..."
            aria-label="Search services or professionals"
            className="h-11 w-full rounded-xl border border-slate-200 bg-white pr-9 pl-10 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
          />
          {exploreQuery && (
            <button
              type="button"
              onClick={() => setExploreFilter(exploreCategory, '')}
              aria-label="Clear search"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 md:col-span-5">
          <div className="grid flex-1 grid-cols-2 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setMode('services')}
              className={`min-h-[34px] rounded-lg text-xs font-semibold transition-colors ${
                mode === 'services' ? 'bg-white text-[#0F172A] shadow-sm' : 'text-slate-600'
              }`}
            >
              Services ({matchedServices.length})
            </button>
            <button
              type="button"
              onClick={() => setMode('professionals')}
              className={`min-h-[34px] rounded-lg text-xs font-semibold transition-colors ${
                mode === 'professionals' ? 'bg-white text-[#0F172A] shadow-sm' : 'text-slate-600'
              }`}
            >
              Pros ({matchedPros.length})
            </button>
          </div>
          <button
            type="button"
            onClick={() => setShowMap((v) => !v)}
            aria-label={showMap ? 'Hide area map' : 'Show area map'}
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-colors ${
              showMap
                ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Map className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Category Filter Rail */}
      <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setExploreFilter('all')}
          className={`min-h-[36px] shrink-0 rounded-xl px-3.5 text-xs font-semibold transition-colors ${
            exploreCategory === 'all'
              ? 'bg-[#0F172A] text-white'
              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          All Categories
        </button>
        {SERVICE_CATEGORIES.map((cat) => {
          const active = exploreCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setExploreFilter(cat.id as ServiceCategoryId)}
              className={`min-h-[36px] shrink-0 rounded-xl px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#2563EB] text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {cat.shortName}
            </button>
          );
        })}
      </div>

      {/* Map Preview */}
      {showMap && (
        <MapPreview
          city={cityInfo}
          selectedArea={selectedArea}
          professionals={matchedPros}
          onSelectArea={(area) => setLocation(selectedCity, area)}
        />
      )}

      {/* Sort Controls for Professionals */}
      {mode === 'professionals' && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-2.5">
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <label htmlFor="sort-pros" className="font-semibold">
              Sort by
            </label>
            <select
              id="sort-pros"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as ProfessionalSortBy)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-[#0F172A]"
            >
              <option value="rating">Highest rating</option>
              <option value="price-low">Lowest visit price</option>
              <option value="experience">Most experienced</option>
              <option value="availability">Available soonest</option>
            </select>
          </div>
          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
            <input
              type="checkbox"
              checked={onlyToday}
              onChange={(e) => setOnlyToday(e.target.checked)}
              className="h-4 w-4 rounded accent-[#2563EB]"
            />
            Available today only
          </label>
        </div>
      )}

      {/* Results */}
      {mode === 'services' ? (
        matchedServices.length === 0 ? (
          <EmptyState
            icon={<Search className="h-5 w-5" />}
            title="No services match your search"
            description="Try a broader keyword or clear filters to browse all 10 service categories."
            actionLabel="Reset filters"
            onAction={resetFilters}
          />
        ) : (
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {matchedServices.map((srv) => {
              const cat = SERVICE_CATEGORIES.find((c) => c.id === srv.categoryId);
              return (
                <article
                  key={srv.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 transition-all hover:border-blue-300 hover:shadow-sm"
                >
                  <div>
                    {srv.imageUrl && (
                      <div className="mb-3 h-32 w-full overflow-hidden rounded-xl bg-slate-100">
                        <img
                          src={srv.imageUrl}
                          alt={srv.title}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}
                    <p className="text-[11px] font-medium text-slate-500 tabular-nums">
                      {cat?.name} · {srv.durationMinutes} min · ★ {srv.rating} ({srv.bookingsCount})
                    </p>
                    <h2 className="mt-1 text-base font-bold text-[#0F172A]">{srv.title}</h2>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500">{srv.summary}</p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                    <div>
                      <p className="text-[11px] text-slate-500">Starts at</p>
                      <p className="text-base font-extrabold text-[#0F172A] tabular-nums">
                        {formatINR(srv.basePrice)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => navigate({ view: 'service-detail', serviceId: srv.id })}
                        className="min-h-[38px] rounded-xl border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Details
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate({ view: 'direct-booking', serviceId: srv.id })}
                        className="min-h-[38px] rounded-xl bg-[#2563EB] px-3.5 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
                      >
                        Book
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )
      ) : matchedPros.length === 0 ? (
        <EmptyState
          icon={<Search className="h-5 w-5" />}
          title="No verified professionals found"
          description={`Only admin-approved professionals serving ${cityInfo.name} are shown. Try changing the city, category, or availability toggle.`}
          actionLabel="Reset filters"
          onAction={resetFilters}
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {matchedPros.map((pro) => (
            <article
              key={pro.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 transition-all hover:border-blue-300"
            >
              <div className="flex items-start gap-3.5">
                <ProAvatar
                  name={pro.fullName}
                  initials={pro.initials}
                  photoUrl={pro.photoUrl}
                  tone={pro.avatarTone}
                  size="lg"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="truncate text-base font-bold text-[#0F172A]">{pro.fullName}</h2>
                    <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-[#0F172A] tabular-nums">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {pro.rating} ({pro.reviewCount})
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">{pro.headline}</p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 tabular-nums">
                    <VerifiedLabel compact />
                    <span aria-hidden="true">·</span>
                    <span>{pro.experienceYears} yrs exp</span>
                    <span aria-hidden="true">·</span>
                    <span>{pro.completedJobs} completed</span>
                    <span aria-hidden="true">·</span>
                    <span>{pro.distanceKm} km away</span>
                  </div>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600">
                    {pro.bio}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <div>
                  <p className="text-xs font-bold text-[#0F172A] tabular-nums">
                    From {formatINR(pro.baseVisitCharge)}
                  </p>
                  <p className="text-[11px] text-[#0F766E]">
                    {pro.availableToday ? 'Available today' : 'Next slot tomorrow'} · Replies ~{pro.responseTimeMinutes}m
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => navigate({ view: 'professional-profile', professionalId: pro.id })}
                    className="min-h-[40px] rounded-xl border border-slate-200 px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate({ view: 'direct-booking', professionalId: pro.id })}
                    className="min-h-[40px] rounded-xl bg-[#2563EB] px-4 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
                  >
                    Book Now
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
