import { useState, type ReactNode } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  Clock3,
  Droplets,
  Hammer,
  Home,
  PaintRoller,
  ShieldCheck,
  Sparkles,
  Truck,
  Wind,
  Wrench,
  XCircle,
  Zap,
} from 'lucide-react';
import type { BookingStatus, ComplaintStatus, JobStatus } from '@/src/types';

export function HomeServeLogo({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const iconBox =
    size === 'lg' ? 'h-11 w-11 rounded-2xl' : size === 'sm' ? 'h-7 w-7 rounded-lg' : 'h-8 w-8 rounded-xl';
  const textSize = size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-base' : 'text-lg';
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap shrink-0">
      <span
        className={`inline-flex ${iconBox} items-center justify-center bg-[#2563EB] text-white shadow-sm`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className="h-[60%] w-[60%]" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 10.5L12 3l9 7.5" />
          <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
          <path d="M9.5 14.5l1.8 1.8 3.6-3.8" />
        </svg>
      </span>
      <span className={`${textSize} font-bold tracking-tight text-[#0F172A]`}>
        Home<span className="text-[#2563EB]">Serve</span>
      </span>
    </span>
  );
}

export function CategoryIcon({ name, className = 'h-5 w-5' }: { name: string; className?: string }) {
  switch (name) {
    case 'Zap':
      return <Zap className={className} />;
    case 'Droplets':
      return <Droplets className={className} />;
    case 'Sparkles':
      return <Sparkles className={className} />;
    case 'Home':
      return <Home className={className} />;
    case 'Hammer':
      return <Hammer className={className} />;
    case 'PaintRoller':
      return <PaintRoller className={className} />;
    case 'Wind':
      return <Wind className={className} />;
    case 'Wrench':
      return <Wrench className={className} />;
    case 'ShieldCheck':
      return <ShieldCheck className={className} />;
    case 'Truck':
      return <Truck className={className} />;
    default:
      return <Wrench className={className} />;
  }
}

export function ProAvatar({
  name,
  initials,
  photoUrl,
  tone = 'bg-blue-100 text-blue-800',
  size = 'md',
}: {
  name: string;
  initials: string;
  photoUrl?: string;
  tone?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}) {
  const [imgError, setImgError] = useState(false);
  const dims =
    size === 'xl'
      ? 'h-20 w-20 text-xl'
      : size === 'lg'
        ? 'h-14 w-14 text-base'
        : size === 'sm'
          ? 'h-10 w-10 text-xs'
          : 'h-12 w-12 text-sm';

  if (photoUrl && !imgError) {
    return (
      <img
        src={photoUrl}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`${dims} shrink-0 rounded-2xl object-cover object-top bg-slate-100`}
      />
    );
  }

  return (
    <div
      aria-label={name}
      className={`${dims} ${tone} flex shrink-0 items-center justify-center rounded-2xl font-bold`}
    >
      {initials}
    </div>
  );
}

export function VerifiedLabel({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#0F766E]">
      <BadgeCheck className="h-3.5 w-3.5 shrink-0" />
      <span>{compact ? 'Verified' : 'Verified Pro'}</span>
    </span>
  );
}

export function BookingStatusText({ status }: { status: BookingStatus }) {
  const map: Record<BookingStatus, { label: string; color: string; Icon: typeof Clock3 }> = {
    pending: { label: 'Pending confirmation', color: 'text-amber-700', Icon: Clock3 },
    confirmed: { label: 'Confirmed', color: 'text-[#2563EB]', Icon: CheckCircle2 },
    'in-progress': { label: 'In progress', color: 'text-[#0F766E]', Icon: Wrench },
    completed: { label: 'Completed', color: 'text-emerald-700', Icon: CheckCircle2 },
    cancelled: { label: 'Cancelled', color: 'text-rose-700', Icon: XCircle },
  };
  const cfg = map[status];
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${cfg.color}`}>
      <cfg.Icon className="h-3.5 w-3.5 shrink-0" />
      <span>{cfg.label}</span>
    </span>
  );
}

export function JobStatusText({ status }: { status: JobStatus }) {
  const map: Record<JobStatus, { label: string; color: string }> = {
    open: { label: 'Open for quotes', color: 'text-amber-700' },
    quoted: { label: 'Quotations received', color: 'text-[#2563EB]' },
    accepted: { label: 'Quotation accepted', color: 'text-emerald-700' },
    closed: { label: 'Closed', color: 'text-slate-500' },
  };
  const cfg = map[status];
  return <span className={`text-xs font-semibold ${cfg.color}`}>{cfg.label}</span>;
}

export function ComplaintStatusText({ status }: { status: ComplaintStatus }) {
  const map: Record<ComplaintStatus, { label: string; color: string }> = {
    submitted: { label: 'Submitted', color: 'text-amber-700' },
    'under-review': { label: 'Under review', color: 'text-[#2563EB]' },
    resolved: { label: 'Resolved', color: 'text-emerald-700' },
  };
  const cfg = map[status];
  return <span className={`text-xs font-semibold ${cfg.color}`}>{cfg.label}</span>;
}

export function SubpageHeader({
  title,
  subtitle,
  onBack,
  rightSlot,
}: {
  title: string;
  subtitle?: string;
  onBack: () => void;
  rightSlot?: ReactNode;
}) {
  return (
    <div className="sticky top-0 lg:top-16 z-20 flex items-center justify-between gap-3 border-b border-slate-200/80 bg-[#F8FAFC]/95 px-4 py-2.5 backdrop-blur-md lg:px-0 lg:py-4">
      <div className="flex min-w-0 items-center gap-2.5">
        <button
          type="button"
          onClick={onBack}
          aria-label="Go back"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 active:scale-95"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div className="min-w-0">
          <h1 className="truncate text-base font-bold text-[#0F172A] lg:text-lg">{title}</h1>
          {subtitle && <p className="truncate text-xs text-slate-500">{subtitle}</p>}
        </div>
      </div>
      {rightSlot && <div className="shrink-0">{rightSlot}</div>}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
        {icon}
      </div>
      <h3 className="text-sm font-bold text-[#0F172A]">{title}</h3>
      <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-500">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-4 min-h-[42px] rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
