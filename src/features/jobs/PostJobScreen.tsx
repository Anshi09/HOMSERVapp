import { useState } from 'react';
import { ImagePlus, X } from 'lucide-react';
import { SubpageHeader } from '@/src/components/common/UI';
import { SERVICE_CATEGORIES } from '@/src/services/mock/seedData';
import { postJobSchema } from '@/src/schemas/validation';
import { useHomeServeStore } from '@/src/store/useHomeServeStore';
import type { JobUrgency, ServiceCategoryId } from '@/src/types';
import { getNextDates } from '@/src/utils/marketplace';

export function PostJobScreen() {
  const { addresses, postCustomJob, goBack, navigate } = useHomeServeStore();
  const nextDates = getNextDates(7);

  const [categoryId, setCategoryId] = useState<ServiceCategoryId>('electrician');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [estimatedBudget, setEstimatedBudget] = useState('');
  const [addressSummary, setAddressSummary] = useState(
    addresses[0]
      ? `${addresses[0].flatOrHouse}, ${addresses[0].streetArea}`
      : 'Indiranagar, Bengaluru'
  );
  const [preferredDate, setPreferredDate] = useState(nextDates[1]?.iso ?? nextDates[0].iso);
  const [urgency, setUrgency] = useState<JobUrgency>('this-week');
  const [mediaLabels, setMediaLabels] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    const names = Array.from(files).map((f) => f.name);
    setMediaLabels((prev) => [...prev, ...names].slice(0, 4));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsed = postJobSchema.safeParse({
      categoryId,
      title,
      description,
      estimatedBudget,
      preferredDate,
      urgency,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }

    const job = postCustomJob({
      categoryId,
      title: parsed.data.title,
      description: parsed.data.description,
      estimatedBudget: parsed.data.estimatedBudget ? Number(parsed.data.estimatedBudget) : undefined,
      addressSummary,
      preferredDate: parsed.data.preferredDate,
      urgency: parsed.data.urgency,
      mediaLabels,
    });

    navigate({ view: 'job-detail', jobId: job.id });
  };

  return (
    <div className="space-y-6 pb-20 animate-fade-in">
      <SubpageHeader
        title="Post a custom job"
        subtitle="Describe your requirement and compare quotations from verified pros"
        onBack={goBack}
      />

      <form
        onSubmit={handleSubmit}
        className="mx-auto max-w-2xl space-y-5 rounded-3xl border border-slate-200 bg-white p-5 sm:p-7"
      >
        <div>
          <label htmlFor="job-cat" className="block text-xs font-bold text-[#0F172A]">
            Service category
          </label>
          <select
            id="job-cat"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value as ServiceCategoryId)}
            className="mt-1.5 h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-[#0F172A]"
          >
            {SERVICE_CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="job-title" className="block text-xs font-bold text-[#0F172A]">
            Job title
          </label>
          <input
            id="job-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Install chandelier & rewire dimmer switch in living room"
            className="mt-1.5 h-11 w-full rounded-xl border border-slate-300 px-3 text-sm text-[#0F172A]"
          />
        </div>

        <div>
          <label htmlFor="job-desc" className="block text-xs font-bold text-[#0F172A]">
            Detailed description
          </label>
          <textarea
            id="job-desc"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Share measurements, brand/model, access constraints, or materials you already have..."
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-[#0F172A]"
          />
        </div>

        <div>
          <p className="text-xs font-bold text-[#0F172A]">Photos or video (optional)</p>
          <label className="mt-1.5 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-4 text-xs font-semibold text-slate-600 hover:bg-slate-100">
            <ImagePlus className="h-4 w-4 text-[#2563EB]" />
            <span>Attach photos/videos (stored privately via signed URLs)</span>
            <input
              type="file"
              accept="image/*,video/*"
              multiple
              onChange={handleFilePick}
              className="hidden"
            />
          </label>
          {mediaLabels.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {mediaLabels.map((m) => (
                <span
                  key={m}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs text-slate-700"
                >
                  {m}
                  <button
                    type="button"
                    aria-label={`Remove ${m}`}
                    onClick={() => setMediaLabels((prev) => prev.filter((x) => x !== m))}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="job-budget" className="block text-xs font-bold text-[#0F172A]">
              Estimated budget in ₹ (optional)
            </label>
            <input
              id="job-budget"
              type="number"
              min={100}
              value={estimatedBudget}
              onChange={(e) => setEstimatedBudget(e.target.value)}
              placeholder="e.g., 1800"
              className="mt-1.5 h-11 w-full rounded-xl border border-slate-300 px-3 text-sm tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="job-date" className="block text-xs font-bold text-[#0F172A]">
              Preferred date
            </label>
            <input
              id="job-date"
              type="date"
              value={preferredDate}
              onChange={(e) => setPreferredDate(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"
            />
          </div>
        </div>

        <div>
          <label htmlFor="job-addr" className="block text-xs font-bold text-[#0F172A]">
            Service location
          </label>
          <input
            id="job-addr"
            type="text"
            value={addressSummary}
            onChange={(e) => setAddressSummary(e.target.value)}
            className="mt-1.5 h-11 w-full rounded-xl border border-slate-300 px-3 text-sm"
          />
        </div>

        <div>
          <p className="text-xs font-bold text-[#0F172A]">Urgency</p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {(
              [
                { id: 'flexible', label: 'Flexible' },
                { id: 'this-week', label: 'This week' },
                { id: 'urgent', label: 'Urgent' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setUrgency(opt.id)}
                className={`min-h-[42px] rounded-xl border text-xs font-semibold ${
                  urgency === opt.id
                    ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]'
                    : 'border-slate-200 bg-white text-slate-700'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          className="flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#2563EB] px-4 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
        >
          Submit job & receive quotations
        </button>
      </form>
    </div>
  );
}
