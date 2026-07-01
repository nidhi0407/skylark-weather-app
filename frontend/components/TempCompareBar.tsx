"use client";

const SCALE_MIN = -10;
const SCALE_MAX = 40;

function toPercent(tempC: number) {
  const clamped = Math.min(SCALE_MAX, Math.max(SCALE_MIN, tempC));
  return ((clamped - SCALE_MIN) / (SCALE_MAX - SCALE_MIN)) * 100;
}

export default function TempCompareBar({
  homeLabel,
  homeTempC,
  destLabel,
  destTempC,
}: {
  homeLabel: string;
  homeTempC: number;
  destLabel: string;
  destTempC: number;
}) {
  const homePct = toPercent(homeTempC);
  const destPct = toPercent(destTempC);

  return (
    <div className="pt-2">
      <div className="relative h-2 rounded-full bg-base-panelAlt">
        <div className="absolute inset-0 rounded-full bg-teal-lavender opacity-30" />

        <div
          className="absolute -top-1.5 h-5 w-5 -translate-x-1/2 rounded-full border-2 border-white bg-teal shadow"
          style={{ left: `${homePct}%` }}
          title={`${homeLabel}: ${homeTempC}°C`}
        />
        <div
          className="absolute -top-1.5 h-5 w-5 -translate-x-1/2 rounded-full border-2 border-white bg-lavender shadow"
          style={{ left: `${destPct}%` }}
          title={`${destLabel}: ${destTempC}°C`}
        />
      </div>

      <div className="mt-4 flex justify-between text-sm">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-teal" />
          <span className="text-text-muted">{homeLabel}</span>
          <span className="font-mono font-semibold">{homeTempC}°</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-mono font-semibold">{destTempC}°</span>
          <span className="text-text-muted">{destLabel}</span>
          <span className="h-2.5 w-2.5 rounded-full bg-lavender" />
        </div>
      </div>
    </div>
  );
}
