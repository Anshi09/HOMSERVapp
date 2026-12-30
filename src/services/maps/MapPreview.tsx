import { MapPin, Navigation } from 'lucide-react';
import type { CityInfo, Professional } from '@/src/types';

interface MapPreviewProps {
  city: CityInfo;
  selectedArea: string;
  professionals: Professional[];
  onSelectArea?: (area: string) => void;
  compact?: boolean;
}

/**
 * Provider-agnostic Map Abstraction component.
 * Displays an interactive neighborhood grid & service radius preview so the UI
 * stays responsive in offline/sandboxed environments. Can be swapped with
 * Google Maps SDK or OpenStreetMap Leaflet without changing callers.
 */
export function MapPreview({
  city,
  selectedArea,
  professionals,
  onSelectArea,
  compact = false,
}: MapPreviewProps) {
  const pinPositions = [
    { top: '28%', left: '34%' },
    { top: '44%', left: '62%' },
    { top: '62%', left: '38%' },
    { top: '34%', left: '72%' },
    { top: '68%', left: '68%' },
  ];

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 ${
        compact ? 'h-44' : 'h-60'
      }`}
    >
      {/* Crisp architectural SVG city grid */}
      <svg
        className="h-full w-full"
        viewBox="0 0 400 220"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <rect width="400" height="220" fill="#EFF6FF" />
        {/* Parks */}
        <rect x="24" y="20" width="66" height="48" rx="12" fill="#CCFBF1" opacity="0.85" />
        <rect x="296" y="138" width="84" height="58" rx="14" fill="#CCFBF1" opacity="0.7" />
        {/* Roads */}
        <path
          d="M0 78 L400 78 M0 148 L400 148 M112 0 L112 220 M240 0 L240 220 M332 0 L332 220"
          stroke="#FFFFFF"
          strokeWidth="8"
        />
        <path
          d="M0 78 L400 78 M0 148 L400 148 M112 0 L112 220 M240 0 L240 220"
          stroke="#CBD5E1"
          strokeWidth="1"
          strokeDasharray="4 4"
        />
        <path d="M-20 198 L420 26" stroke="#FFFFFF" strokeWidth="10" />
        {/* Service radius circle */}
        <circle
          cx="200"
          cy="112"
          r="64"
          fill="#2563EB"
          fillOpacity="0.08"
          stroke="#2563EB"
          strokeOpacity="0.35"
          strokeWidth="1.5"
          strokeDasharray="5 4"
        />
      </svg>

      {/* Center Customer Pin */}
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
        aria-hidden="true"
      >
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#2563EB] text-white shadow-md ring-4 ring-blue-100">
          <Navigation className="h-4 w-4" />
        </div>
      </div>

      {/* Verified Pro Pins */}
      {professionals.slice(0, 5).map((pro, idx) => {
        const pos = pinPositions[idx] ?? pinPositions[0];
        return (
          <div
            key={pro.id}
            style={{ top: pos.top, left: pos.left }}
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
            title={`${pro.fullName} · ${pro.distanceKm} km`}
          >
            <div className="flex items-center gap-1 rounded-full bg-white px-2 py-1 text-[11px] font-semibold text-slate-800 shadow-sm ring-1 ring-slate-200">
              <MapPin className="h-3 w-3 text-[#0F766E]" />
              <span>{pro.distanceKm} km</span>
            </div>
          </div>
        );
      })}

      {/* Bottom Area Strip */}
      <div className="absolute right-2.5 bottom-2.5 left-2.5 flex items-center justify-between gap-2 rounded-xl bg-white/95 px-3 py-2 shadow-sm backdrop-blur-sm">
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold text-slate-900">
            {selectedArea}, {city.name}
          </p>
          <p className="text-[11px] text-slate-500">
            {professionals.length} verified pros nearby · Area map preview
          </p>
        </div>
        {onSelectArea && (
          <select
            aria-label="Change service locality"
            value={selectedArea}
            onChange={(e) => onSelectArea(e.target.value)}
            className="shrink-0 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-700"
          >
            {city.areas.map((area) => (
              <option key={area} value={area}>
                {area}
              </option>
            ))}
          </select>
        )}
      </div>
    </div>
  );
}
