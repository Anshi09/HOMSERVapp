import { CheckCircle2, Clock, Star } from 'lucide-react';
import {
  JobStatusText,
  ProAvatar,
  SubpageHeader,
  VerifiedLabel,
} from '@/src/components/common/UI';
import { SERVICE_CATEGORIES } from '@/src/services/mock/seedData';
import { useHomeServeStore } from '@/src/store/useHomeServeStore';
import { formatINR, formatShortDate } from '@/src/utils/marketplace';

export function JobDetailScreen({ jobId }: { jobId: string }) {
  const { jobs, quotations, professionals, acceptQuotation, goBack, navigate } =
    useHomeServeStore();

  const job = jobs.find((j) => j.id === jobId);
  if (!job) {
    return (
      <div className="space-y-4">
        <SubpageHeader title="Job not found" onBack={goBack} />
      </div>
    );
  }

  const jobQuotes = quotations.filter((q) => q.jobId === job.id);
  const category = SERVICE_CATEGORIES.find((c) => c.id === job.categoryId);

  const handleAccept = (quoteId: string) => {
    const res = acceptQuotation(quoteId);
    if (res.ok) {
      navigate({ view: 'booking-detail', bookingId: res.booking.id });
    }
  };

  return (
    <div className="space-y-6 pb-20 animate-fade-in">
      <SubpageHeader
        title={`Job ${job.id}`}
        subtitle={`${category?.name ?? 'Custom Job'} · ${jobQuotes.length} quotation${jobQuotes.length === 1 ? '' : 's'}`}
        onBack={goBack}
      />

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <JobStatusText status={job.status} />
          <span className="capitalize text-slate-500">
            Urgency: {job.urgency.replace('-', ' ')} · Preferred{' '}
            {formatShortDate(job.preferredDate)}
          </span>
        </div>
        <h2 className="mt-2 text-lg font-extrabold text-[#0F172A]">{job.title}</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{job.description}</p>
        <p className="mt-3 text-xs text-slate-500">
          Location: {job.addressSummary}
          {job.estimatedBudget ? ` · Estimated budget ${formatINR(job.estimatedBudget)}` : ''}
        </p>
        {job.mediaLabels.length > 0 && (
          <p className="mt-2 text-xs text-slate-500">
            Attached media: {job.mediaLabels.join(' · ')}
          </p>
        )}
        {job.linkedBookingId && (
          <button
            type="button"
            onClick={() => navigate({ view: 'booking-detail', bookingId: job.linkedBookingId! })}
            className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#0F766E] px-4 text-xs font-semibold text-white"
          >
            <CheckCircle2 className="h-4 w-4" />
            Open linked booking {job.linkedBookingId}
          </button>
        )}
      </section>

      <section className="space-y-3">
        <div>
          <h3 className="text-lg font-bold text-[#0F172A]">Compare quotations</h3>
          <p className="text-xs text-slate-500">
            Accepting a quotation creates a confirmed booking linked to this job.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {jobQuotes.map((quote) => {
            const pro = professionals.find((p) => p.id === quote.professionalId);
            if (!pro) return null;
            const total = quote.price + quote.additionalCharges;
            const accepted = quote.status === 'accepted';
            const declined = quote.status === 'declined';

            return (
              <article
                key={quote.id}
                className={`flex flex-col justify-between rounded-2xl border bg-white p-5 ${
                  accepted
                    ? 'border-[#0F766E] ring-1 ring-teal-200'
                    : declined
                      ? 'border-slate-200 opacity-65'
                      : 'border-slate-200'
                }`}
              >
                <div>
                  <div className="flex items-start gap-3">
                    <ProAvatar
                      name={pro.fullName}
                      initials={pro.initials}
                      photoUrl={pro.photoUrl}
                      tone={pro.avatarTone}
                      size="md"
                    />
                    <div className="min-w-0 flex-1">
                      <h4 className="truncate text-sm font-bold text-[#0F172A]">{pro.fullName}</h4>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 tabular-nums">
                        <VerifiedLabel compact />
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-0.5 font-semibold text-slate-800">
                          <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                          {pro.rating}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{pro.completedJobs} jobs</span>
                      </div>
                    </div>
                  </div>

                  <p className="mt-3 text-xs leading-relaxed text-slate-600">{quote.message}</p>

                  <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3 text-xs tabular-nums">
                    <div>
                      <dt className="text-slate-500">Labor quote</dt>
                      <dd className="text-sm font-bold text-[#0F172A]">{formatINR(quote.price)}</dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Addl. parts/charges</dt>
                      <dd className="text-sm font-bold text-[#0F172A]">
                        {formatINR(quote.additionalCharges)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Est. duration</dt>
                      <dd className="flex items-center gap-1 font-semibold text-[#0F172A]">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        {quote.estimatedDuration}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Earliest slot</dt>
                      <dd className="font-semibold text-[#0F172A]">
                        {formatShortDate(quote.earliestDate)}, {quote.timeSlot}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5">
                  <div>
                    <p className="text-[11px] text-slate-500">Quote total (excl. GST)</p>
                    <p className="text-lg font-extrabold text-[#0F172A] tabular-nums">
                      {formatINR(total)}
                    </p>
                  </div>
                  {accepted ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0F766E]">
                      <CheckCircle2 className="h-4 w-4" />
                      Accepted
                    </span>
                  ) : declined ? (
                    <span className="text-xs font-medium text-slate-400">Declined</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleAccept(quote.id)}
                      className="min-h-[42px] rounded-xl bg-[#2563EB] px-4 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
                    >
                      Accept Quote
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
