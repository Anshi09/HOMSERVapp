import { useState } from 'react';
import { ImagePlus, LifeBuoy } from 'lucide-react';
import {
  ComplaintStatusText,
  EmptyState,
  SubpageHeader,
} from '@/src/components/common/UI';
import { complaintSchema } from '@/src/schemas/validation';
import { useHomeServeStore } from '@/src/store/useHomeServeStore';

export function ComplaintsScreen({ initialBookingId }: { initialBookingId?: string }) {
  const { bookings, complaints, submitComplaint, goBack } = useHomeServeStore();

  const [bookingId, setBookingId] = useState(initialBookingId ?? bookings[0]?.id ?? '');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [evidenceLabels, setEvidenceLabels] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsed = complaintSchema.safeParse({ bookingId, subject, description });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }
    submitComplaint({
      bookingId: parsed.data.bookingId,
      subject: parsed.data.subject,
      description: parsed.data.description,
      evidenceLabels,
    });
    setSubject('');
    setDescription('');
    setEvidenceLabels([]);
  };

  return (
    <div className="space-y-6 pb-20 animate-fade-in">
      <SubpageHeader
        title="Complaints & Support"
        subtitle="Raise a ticket and track resolution updates"
        onBack={goBack}
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-6"
        >
          <h2 className="text-base font-bold text-[#0F172A]">Raise a new complaint</h2>

          <div>
            <label htmlFor="cmp-booking" className="block text-xs font-bold text-[#0F172A]">
              Related booking
            </label>
            <select
              id="cmp-booking"
              value={bookingId}
              onChange={(e) => setBookingId(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
            >
              {bookings.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.id} — {b.serviceTitle}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="cmp-subject" className="block text-xs font-bold text-[#0F172A]">
              Subject
            </label>
            <input
              id="cmp-subject"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g., Issue not fully resolved after visit"
              className="mt-1.5 h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"
            />
          </div>

          <div>
            <label htmlFor="cmp-desc" className="block text-xs font-bold text-[#0F172A]">
              Description
            </label>
            <textarea
              id="cmp-desc"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain what happened and how we can resolve this..."
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
            />
          </div>

          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 py-3 text-xs font-semibold text-slate-600">
            <ImagePlus className="h-4 w-4 text-[#2563EB]" />
            <span>Attach supporting evidence (optional)</span>
            <input
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => {
                const files = e.target.files;
                if (files) setEvidenceLabels(Array.from(files).map((f) => f.name));
              }}
            />
          </label>
          {evidenceLabels.length > 0 && (
            <p className="text-xs text-slate-500">Attached: {evidenceLabels.join(', ')}</p>
          )}

          {error && <p className="text-xs font-medium text-rose-700">{error}</p>}

          <button
            type="submit"
            className="min-h-[46px] w-full rounded-xl bg-[#2563EB] text-sm font-semibold text-white hover:bg-[#1D4ED8]"
          >
            Submit complaint
          </button>
        </form>

        <section className="space-y-3 lg:col-span-6">
          <h2 className="text-base font-bold text-[#0F172A]">Your support tickets</h2>
          {complaints.length === 0 ? (
            <EmptyState
              icon={<LifeBuoy className="h-5 w-5" />}
              title="No open complaints"
              description="Any issue you submit will appear here with real-time resolution updates."
            />
          ) : (
            complaints.map((cmp) => (
              <article key={cmp.id} className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <ComplaintStatusText status={cmp.status} />
                  <span className="font-mono text-[11px] text-slate-500">{cmp.id}</span>
                </div>
                <h3 className="mt-1.5 text-sm font-bold text-[#0F172A]">{cmp.subject}</h3>
                <p className="text-[11px] text-slate-500">
                  Booking {cmp.bookingId} · {cmp.serviceTitle} · {cmp.createdAt}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">{cmp.description}</p>
                <div className="mt-3 space-y-2 border-t border-slate-100 pt-3">
                  {cmp.updates.map((upd) => (
                    <div key={upd.id} className="rounded-xl bg-slate-50 px-3 py-2 text-xs">
                      <p className="font-semibold text-[#0F172A]">
                        {upd.author}{' '}
                        <span className="font-normal text-slate-400">· {upd.timestamp}</span>
                      </p>
                      <p className="mt-0.5 text-slate-600">{upd.message}</p>
                    </div>
                  ))}
                </div>
              </article>
            ))
          )}
        </section>
      </div>
    </div>
  );
}
