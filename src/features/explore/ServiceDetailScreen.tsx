import { Check, Clock, ShieldCheck, Star, X } from 'lucide-react';
import {
  ProAvatar,
  SubpageHeader,
  VerifiedLabel,
} from '@/src/components/common/UI';
import { SERVICE_CATEGORIES, SERVICES } from '@/src/services/mock/seedData';
import { useHomeServeStore } from '@/src/store/useHomeServeStore';
import { filterAndSortProfessionals, formatINR } from '@/src/utils/marketplace';

export function ServiceDetailScreen({ serviceId }: { serviceId: string }) {
  const { selectedCity, professionals, goBack, navigate } = useHomeServeStore();
  const service = SERVICES.find((s) => s.id === serviceId);

  if (!service) {
    return (
      <div className="space-y-4 pb-8">
        <SubpageHeader title="Service not found" onBack={goBack} />
        <p className="px-4 text-sm text-slate-500">This service could not be located.</p>
      </div>
    );
  }

  const category = SERVICE_CATEGORIES.find((c) => c.id === service.categoryId);
  const eligiblePros = filterAndSortProfessionals(professionals, {
    city: selectedCity,
    categoryId: service.categoryId,
    sortBy: 'rating',
  });
  const displayPros =
    eligiblePros.length > 0
      ? eligiblePros
      : filterAndSortProfessionals(professionals, {
          categoryId: service.categoryId,
          sortBy: 'rating',
        });

  return (
    <div className="space-y-6 pb-24 animate-fade-in">
      <SubpageHeader
        title={service.title}
        subtitle={`${category?.name ?? 'Home Service'} · ${service.durationMinutes} min`}
        onBack={goBack}
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          {service.imageUrl && (
            <div className="h-56 overflow-hidden rounded-3xl bg-slate-100 sm:h-64">
              <img
                src={service.imageUrl}
                alt={service.title}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
          )}

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 tabular-nums">
              <span className="inline-flex items-center gap-1 font-bold text-[#0F172A]">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                {service.rating}
              </span>
              <span aria-hidden="true">·</span>
              <span>{service.bookingsCount.toLocaleString('en-IN')} bookings completed</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {service.durationMinutes} mins
              </span>
            </div>
            <h2 className="mt-2 text-xl font-extrabold text-[#0F172A]">{service.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#475569]">{service.summary}</p>
            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
              <div>
                <p className="text-xs text-slate-500">Transparent starting price</p>
                <p className="text-2xl font-extrabold text-[#0F172A] tabular-nums">
                  {formatINR(service.basePrice)}
                </p>
              </div>
              {service.warrantyDays > 0 && (
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0F766E]">
                  <ShieldCheck className="h-4 w-4" />
                  <span>{service.warrantyDays}-day warranty</span>
                </div>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h3 className="text-sm font-bold text-[#0F172A]">What’s included</h3>
              <ul className="mt-3 space-y-2">
                {service.includedItems.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-xs leading-relaxed text-slate-600">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F766E]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h3 className="text-sm font-bold text-[#0F172A]">Not included</h3>
              <ul className="mt-3 space-y-2">
                {service.excludedItems.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-xs leading-relaxed text-slate-600">
                    <X className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="text-base font-bold text-[#0F172A]">
              Choose a verified professional
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              All listed specialists are approved and eligible for this service.
            </p>
            <div className="mt-4 space-y-3">
              {displayPros.map((pro) => {
                const proRate = pro.serviceRates[service.id] ?? service.basePrice;
                return (
                  <div
                    key={pro.id}
                    className="rounded-xl border border-slate-200 p-3.5 transition-colors hover:border-blue-300"
                  >
                    <div className="flex items-center gap-3">
                      <ProAvatar
                        name={pro.fullName}
                        initials={pro.initials}
                        photoUrl={pro.photoUrl}
                        tone={pro.avatarTone}
                        size="md"
                      />
                      <div className="min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={() =>
                            navigate({
                              view: 'professional-profile',
                              professionalId: pro.id,
                              serviceId: service.id,
                            })
                          }
                          className="truncate text-sm font-bold text-[#0F172A] hover:text-[#2563EB]"
                        >
                          {pro.fullName}
                        </button>
                        <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 tabular-nums">
                          <VerifiedLabel compact />
                          <span aria-hidden="true">·</span>
                          <span>★ {pro.rating}</span>
                          <span aria-hidden="true">·</span>
                          <span>{pro.completedJobs} jobs</span>
                        </div>
                      </div>
                      <p className="shrink-0 text-sm font-bold text-[#0F172A] tabular-nums">
                        {formatINR(proRate)}
                      </p>
                    </div>
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          navigate({
                            view: 'professional-profile',
                            professionalId: pro.id,
                            serviceId: service.id,
                          })
                        }
                        className="min-h-[38px] flex-1 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        View profile
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          navigate({
                            view: 'direct-booking',
                            serviceId: service.id,
                            professionalId: pro.id,
                          })
                        }
                        className="min-h-[38px] flex-1 rounded-xl bg-[#2563EB] text-xs font-semibold text-white hover:bg-[#1D4ED8]"
                      >
                        Book Now
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => navigate({ view: 'direct-booking', serviceId: service.id })}
              className="mt-4 flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#2563EB] px-4 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
            >
              Continue to Booking
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
