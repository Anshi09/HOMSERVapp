import { Clock, Languages, MapPin, Star } from 'lucide-react';
import {
  ProAvatar,
  SubpageHeader,
  VerifiedLabel,
} from '@/src/components/common/UI';
import { SERVICES } from '@/src/services/mock/seedData';
import { useHomeServeStore } from '@/src/store/useHomeServeStore';
import { formatINR } from '@/src/utils/marketplace';

export function ProfessionalProfileScreen({
  professionalId,
  serviceId,
}: {
  professionalId: string;
  serviceId?: string;
}) {
  const { professionals, reviews, goBack, navigate } = useHomeServeStore();
  const pro = professionals.find((p) => p.id === professionalId);

  if (!pro) {
    return (
      <div className="space-y-4">
        <SubpageHeader title="Professional not found" onBack={goBack} />
      </div>
    );
  }

  const proReviews = reviews.filter((r) => r.professionalId === pro.id);
  const offeredServices = SERVICES.filter((s) => pro.categories.includes(s.categoryId));

  return (
    <div className="space-y-6 pb-24 animate-fade-in">
      <SubpageHeader
        title={pro.fullName}
        subtitle={pro.headline}
        onBack={goBack}
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          {/* Identity Card */}
          <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <ProAvatar
                name={pro.fullName}
                initials={pro.initials}
                photoUrl={pro.photoUrl}
                tone={pro.avatarTone}
                size="xl"
              />
              <div className="min-w-0 flex-1">
                <VerifiedLabel />
                <h2 className="mt-1 text-2xl font-extrabold text-[#0F172A]">{pro.fullName}</h2>
                <p className="text-sm text-slate-600">{pro.headline}</p>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500 tabular-nums">
                  <span className="inline-flex items-center gap-1 font-bold text-[#0F172A]">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {pro.rating} ({pro.reviewCount} reviews)
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{pro.experienceYears} years experience</span>
                  <span aria-hidden="true">·</span>
                  <span>{pro.completedJobs} completed jobs</span>
                </div>
              </div>
            </div>

            <p className="mt-4 border-t border-slate-100 pt-4 text-sm leading-relaxed text-[#475569]">
              {pro.bio}
            </p>

            <div className="mt-4 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-3">
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
                <div>
                  <p className="text-[11px] font-semibold text-slate-500">Service areas</p>
                  <p className="text-xs font-medium text-[#0F172A]">
                    {pro.serviceAreas.join(', ')}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
                <div>
                  <p className="text-[11px] font-semibold text-slate-500">Response & availability</p>
                  <p className="text-xs font-medium text-[#0F172A]">
                    {pro.availableToday ? 'Available today' : 'Next slot tomorrow'} · ~{pro.responseTimeMinutes} min
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Languages className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                <div>
                  <p className="text-[11px] font-semibold text-slate-500">Languages</p>
                  <p className="text-xs font-medium text-[#0F172A]">{pro.languages.join(', ')}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Skills & Offered Services */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="text-base font-bold text-[#0F172A]">Services & transparent pricing</h3>
            <p className="mt-1 text-xs text-slate-500">
              Skills: {pro.skills.join(' · ')}
            </p>
            <div className="mt-3 divide-y divide-slate-100">
              {offeredServices.map((srv) => {
                const rate = pro.serviceRates[srv.id] ?? srv.basePrice;
                return (
                  <div key={srv.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#0F172A]">{srv.title}</p>
                      <p className="text-xs text-slate-500 tabular-nums">
                        {srv.durationMinutes} min · {srv.warrantyDays > 0 ? `${srv.warrantyDays}-day warranty` : 'Flexible'}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <span className="text-sm font-bold text-[#0F172A] tabular-nums">
                        {formatINR(rate)}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          navigate({
                            view: 'direct-booking',
                            serviceId: srv.id,
                            professionalId: pro.id,
                          })
                        }
                        className="min-h-[34px] rounded-lg bg-blue-50 px-3 text-xs font-semibold text-[#2563EB] hover:bg-blue-100"
                      >
                        Select
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Slots + CTA + Reviews */}
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-xs text-slate-500">Standard inspection / visit from</p>
            <p className="mt-0.5 text-2xl font-extrabold text-[#0F172A] tabular-nums">
              {formatINR(pro.baseVisitCharge)}
            </p>
            <p className="mt-3 text-xs font-semibold text-slate-700">Upcoming available slots</p>
            <p className="mt-1 text-xs text-slate-500">
              {pro.availabilitySlots.join(' · ')}
            </p>
            <button
              type="button"
              onClick={() =>
                navigate({
                  view: 'direct-booking',
                  serviceId: serviceId ?? offeredServices[0]?.id,
                  professionalId: pro.id,
                })
              }
              className="mt-4 flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#2563EB] px-4 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
            >
              Book Now with {pro.fullName.split(' ')[0]}
            </button>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="text-base font-bold text-[#0F172A]">Customer reviews</h3>
            {proReviews.length === 0 ? (
              <p className="mt-3 text-xs text-slate-500">No reviews posted yet for this specialist.</p>
            ) : (
              <div className="mt-3 divide-y divide-slate-100">
                {proReviews.map((rev) => (
                  <div key={rev.id} className="py-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold text-[#0F172A]">{rev.customerName}</p>
                      <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-amber-600 tabular-nums">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                        {rev.rating}.0
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500">
                      {rev.serviceTitle} · {rev.createdAt}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
