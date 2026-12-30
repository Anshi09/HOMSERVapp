import { useState } from 'react';
import { CalendarCheck2, ClipboardList, Plus } from 'lucide-react';
import {
  BookingStatusText,
  EmptyState,
  JobStatusText,
  ProAvatar,
} from '@/src/components/common/UI';
import { useHomeServeStore } from '@/src/store/useHomeServeStore';
import type { BookingStatus } from '@/src/types';
import { formatINR, formatShortDate } from '@/src/utils/marketplace';

type FilterTab = 'all' | BookingStatus;

const TABS: { id: FilterTab; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'pending', label: 'Pending' },
  { id: 'confirmed', label: 'Confirmed' },
  { id: 'in-progress', label: 'In Progress' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' },
];

export function MyBookingsScreen() {
  const { bookings, jobs, quotations, navigate, goTab } = useHomeServeStore();
  const [activeTab, setActiveTab] = useState<FilterTab>('all');

  const filtered =
    activeTab === 'all' ? bookings : bookings.filter((b) => b.status === activeTab);

  return (
    <div className="space-y-6 pb-8 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0F172A]">My Bookings</h1>
          <p className="text-xs text-slate-500">
            Track upcoming appointments, arrival OTPs, recurring visits, and posted jobs
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate({ view: 'post-job' })}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
        >
          <Plus className="h-4 w-4" />
          Post a Job
        </button>
      </div>

      {/* Status Filter Tabs */}
      <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto rounded-2xl bg-slate-100 p-1">
        {TABS.map((t) => {
          const count =
            t.id === 'all' ? bookings.length : bookings.filter((b) => b.status === t.id).length;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`min-h-[38px] shrink-0 rounded-xl px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                active ? 'bg-white text-[#0F172A] shadow-sm' : 'text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              {t.label} ({count})
            </button>
          );
        })}
      </div>

      {/* Booking Cards */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<CalendarCheck2 className="h-5 w-5" />}
          title={`No ${activeTab === 'all' ? '' : activeTab} bookings yet`}
          description="Browse verified home professionals or post a custom job to get started."
          actionLabel="Explore services"
          onAction={() => goTab('explore')}
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {filtered.map((booking) => (
            <article
              key={booking.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 transition-all hover:border-blue-300"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <BookingStatusText status={booking.status} />
                  <span className="font-mono text-[11px] font-medium text-slate-500">
                    {booking.id}
                  </span>
                </div>
                <div className="mt-3 flex items-start gap-3">
                  <ProAvatar
                    name={booking.professionalName}
                    initials={booking.professionalInitials}
                    photoUrl={booking.professionalPhoto}
                    tone={booking.professionalTone}
                    size="md"
                  />
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate text-sm font-bold text-[#0F172A]">
                      {booking.serviceTitle}
                    </h2>
                    <p className="text-xs text-slate-600">{booking.professionalName}</p>
                    <p className="mt-1 text-xs text-slate-500 tabular-nums">
                      {formatShortDate(booking.scheduledDate)} · {booking.timeSlot}
                      {booking.recurrence !== 'one-time' ? ` · ${booking.recurrence}` : ''}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-slate-500">
                      {booking.addressSummary}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <div className="text-xs tabular-nums">
                  <span className="font-extrabold text-[#0F172A]">
                    {formatINR(booking.totalAmount)}
                  </span>
                  <span className="ml-2 font-medium capitalize text-slate-500">
                    {booking.paymentStatus === 'paid'
                      ? 'Paid'
                      : booking.paymentStatus === 'refunded'
                        ? 'Refunded'
                        : booking.paymentStatus === 'authorized'
                          ? 'Pay after service'
                          : 'Unpaid'}
                  </span>
                </div>
                <div className="flex gap-2">
                  {booking.paymentStatus === 'unpaid' && booking.status !== 'cancelled' && (
                    <button
                      type="button"
                      onClick={() => navigate({ view: 'checkout', bookingId: booking.id })}
                      className="min-h-[36px] rounded-xl border border-blue-200 bg-blue-50 px-3 text-xs font-semibold text-[#2563EB]"
                    >
                      Pay
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => navigate({ view: 'booking-detail', bookingId: booking.id })}
                    className="min-h-[36px] rounded-xl bg-slate-900 px-3.5 text-xs font-semibold text-white"
                  >
                    Details
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Custom Jobs & Quotations */}
      <section className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-bold text-[#0F172A]">
            <ClipboardList className="h-5 w-5 text-[#0F766E]" />
            Posted jobs & quotations
          </h2>
          <button
            type="button"
            onClick={() => navigate({ view: 'post-job' })}
            className="text-xs font-semibold text-[#2563EB] hover:underline"
          >
            New job
          </button>
        </div>
        {jobs.length === 0 ? (
          <p className="rounded-2xl border border-slate-200 bg-white p-4 text-xs text-slate-500">
            No custom jobs posted yet. Describe a unique repair to compare quotes from nearby professionals.
          </p>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {jobs.map((job) => {
              const qCount = quotations.filter((q) => q.jobId === job.id).length;
              return (
                <button
                  key={job.id}
                  type="button"
                  onClick={() => navigate({ view: 'job-detail', jobId: job.id })}
                  className="flex flex-col rounded-2xl border border-slate-200 bg-white p-4 text-left transition-all hover:border-blue-300"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <JobStatusText status={job.status} />
                    <span className="font-mono text-[11px] text-slate-500">{job.id}</span>
                  </div>
                  <h3 className="mt-1.5 text-sm font-bold text-[#0F172A]">{job.title}</h3>
                  <p className="mt-1 text-xs text-slate-500 tabular-nums">
                    {qCount} quotation{qCount === 1 ? '' : 's'} · Preferred{' '}
                    {formatShortDate(job.preferredDate)}
                    {job.estimatedBudget ? ` · Budget ${formatINR(job.estimatedBudget)}` : ''}
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
