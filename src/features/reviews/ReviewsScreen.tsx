import { useState } from 'react';
import { ImagePlus, Star } from 'lucide-react';
import { EmptyState, SubpageHeader } from '@/src/components/common/UI';
import { reviewSchema } from '@/src/schemas/validation';
import { useHomeServeStore } from '@/src/store/useHomeServeStore';

export function ReviewsScreen({
  initialMode = 'list',
  initialBookingId,
}: {
  initialMode?: 'list' | 'write';
  initialBookingId?: string;
}) {
  const { customer, bookings, reviews, submitReview, goBack } = useHomeServeStore();

  const eligibleBookings = bookings.filter((b) => b.status === 'completed' && !b.reviewed);
  const myReviews = reviews.filter((r) => r.customerName === customer.fullName);

  const [mode, setMode] = useState<'list' | 'write'>(
    initialMode === 'write' && eligibleBookings.length > 0 ? 'write' : 'list'
  );
  const [selectedBookingId, setSelectedBookingId] = useState(
    initialBookingId ?? eligibleBookings[0]?.id ?? ''
  );
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [photoLabels, setPhotoLabels] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!selectedBookingId) {
      setError('Select an eligible completed booking.');
      return;
    }
    const parsed = reviewSchema.safeParse({ rating, comment });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }
    const res = submitReview({
      bookingId: selectedBookingId,
      rating: parsed.data.rating,
      comment: parsed.data.comment,
      photoLabels,
    });
    if (!res.ok) {
      setError(res.error ?? 'Unable to save review');
      return;
    }
    setComment('');
    setPhotoLabels([]);
    setMode('list');
  };

  return (
    <div className="space-y-6 pb-20 animate-fade-in">
      <SubpageHeader title="Reviews & Ratings" onBack={goBack} />

      <div className="grid grid-cols-2 rounded-2xl bg-slate-100 p-1">
        <button
          type="button"
          onClick={() => setMode('list')}
          className={`min-h-[38px] rounded-xl text-xs font-semibold ${
            mode === 'list' ? 'bg-white text-[#0F172A] shadow-sm' : 'text-slate-600'
          }`}
        >
          My Reviews ({myReviews.length})
        </button>
        <button
          type="button"
          onClick={() => setMode('write')}
          className={`min-h-[38px] rounded-xl text-xs font-semibold ${
            mode === 'write' ? 'bg-white text-[#0F172A] shadow-sm' : 'text-slate-600'
          }`}
        >
          Write Review ({eligibleBookings.length})
        </button>
      </div>

      {mode === 'write' ? (
        eligibleBookings.length === 0 ? (
          <EmptyState
            icon={<Star className="h-5 w-5" />}
            title="No completed bookings awaiting review"
            description="Only completed bookings can be reviewed. Once a booking is completed, it appears here."
          />
        ) : (
          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5"
          >
            <div>
              <label htmlFor="rev-booking" className="block text-xs font-bold text-[#0F172A]">
                Select completed booking
              </label>
              <select
                id="rev-booking"
                value={selectedBookingId}
                onChange={(e) => setSelectedBookingId(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
              >
                {eligibleBookings.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.id} — {b.serviceTitle} ({b.professionalName})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <p className="text-xs font-bold text-[#0F172A]">Rating</p>
              <div className="mt-2 flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((num) => (
                  <button
                    key={num}
                    type="button"
                    aria-label={`Rate ${num} star${num === 1 ? '' : 's'}`}
                    onClick={() => setRating(num)}
                    className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-slate-50"
                  >
                    <Star
                      className={`h-5 w-5 ${
                        num <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="rev-comment" className="block text-xs font-bold text-[#0F172A]">
                Your review
              </label>
              <textarea
                id="rev-comment"
                rows={4}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share punctuality, work quality, cleanliness, and pricing experience..."
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
              />
            </div>

            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 py-3 text-xs font-semibold text-slate-600">
              <ImagePlus className="h-4 w-4 text-[#2563EB]" />
              <span>Attach photos (optional)</span>
              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => {
                  const files = e.target.files;
                  if (files) setPhotoLabels(Array.from(files).map((f) => f.name));
                }}
              />
            </label>
            {photoLabels.length > 0 && (
              <p className="text-xs text-slate-500">Attached: {photoLabels.join(', ')}</p>
            )}

            {error && <p className="text-xs font-medium text-rose-700">{error}</p>}

            <button
              type="submit"
              className="min-h-[48px] w-full rounded-xl bg-[#2563EB] text-sm font-semibold text-white hover:bg-[#1D4ED8]"
            >
              Submit review
            </button>
          </form>
        )
      ) : myReviews.length === 0 ? (
        <EmptyState
          icon={<Star className="h-5 w-5" />}
          title="No reviews submitted yet"
          description="Your reviews help other customers choose trusted professionals."
        />
      ) : (
        <div className="space-y-3">
          {myReviews.map((rev) => (
            <article key={rev.id} className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-bold text-[#0F172A]">{rev.serviceTitle}</p>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600 tabular-nums">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {rev.rating}.0
                </span>
              </div>
              <p className="mt-0.5 text-[11px] text-slate-500">{rev.createdAt}</p>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">{rev.comment}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
