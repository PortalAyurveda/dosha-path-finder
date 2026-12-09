import { cn } from "@/lib/utils";

const PIE_COLORS: Record<string, string> = {
  Vata: '#6B8AFF',
  Pitta: '#FF7676',
  Kapha: '#9ED88B',
};

export const VATA_LEVELS = [
  { label: 'Fixado', range: '50+', min: 50, max: 999 },
  { label: 'Adoecido', range: '36-49', min: 36, max: 49 },
  { label: 'Acúmulo', range: '25-35', min: 25, max: 35 },
  { label: 'Normal', range: '17-24', min: 17, max: 24 },
  { label: 'Pouco', range: '0-16', min: 0, max: 16 },
];

const PITTA_LEVELS = [
  { label: 'Fixado', range: '50+', min: 50, max: 999 },
  { label: 'Adoecido', range: '41-49', min: 41, max: 49 },
  { label: 'Acúmulo', range: '31-40', min: 31, max: 40 },
  { label: 'Normal', range: '20-30', min: 20, max: 30 },
  { label: 'Pouco', range: '0-19', min: 0, max: 19 },
];

const KAPHA_LEVELS = [
  { label: 'Fixado', range: '60+', min: 60, max: 999 },
  { label: 'Adoecido', range: '51-59', min: 51, max: 59 },
  { label: 'Acúmulo', range: '36-50', min: 36, max: 50 },
  { label: 'Normal', range: '15-35', min: 15, max: 35 },
  { label: 'Pouco', range: '0-14', min: 0, max: 14 },
];

export const DOSHA_LEVELS: Record<string, typeof VATA_LEVELS> = {
  Vata: VATA_LEVELS,
  Pitta: PITTA_LEVELS,
  Kapha: KAPHA_LEVELS,
};

export const DOSHA_COLOR_SCALE: Record<string, string[]> = {
  Vata: ['#D6E0FF', '#A3C1FF', '#709AFF', '#6B8AFF', '#2A4BCC'],
  Pitta: ['#FFE0E0', '#FFB3B3', '#FF8585', '#FF7676', '#CC3333'],
  Kapha: ['#D1F4E0', '#9AE6B8', '#5ED58F', '#9ED88B', '#15803D'],
};

export function getLevelIndex(score: number, levels: typeof VATA_LEVELS): number {
  for (let i = 0; i < levels.length; i++) {
    if (score >= levels[i].min && score <= levels[i].max) return levels.length - i;
  }
  return 1;
}

export function getLevel(score: number, levels: typeof VATA_LEVELS) {
  for (const l of levels) {
    if (score >= l.min && score <= l.max) return l.label;
  }
  return 'Normal';
}

const LEVEL_LABELS = ['Fixado', 'Adoecido', 'Acúmulo', 'Normal', 'Pouco'];

export const ClinicalThermometer = ({ doshaScores, variant = "default" }: { doshaScores: { name: string; score: number }[]; variant?: "default" | "compact" | "home" }) => {
  const doshaData = doshaScores.map(d => {
    const levels = DOSHA_LEVELS[d.name] || VATA_LEVELS;
    const currentLevel = getLevelIndex(d.score, levels);
    const colors = DOSHA_COLOR_SCALE[d.name];
    return { ...d, currentLevel, colors, levels };
  });

  const home = variant === "home";
  const compact = variant === "compact" || home;
  const rowH = compact ? "h-5" : "h-14";
  const yLabelH = compact ? "h-5" : "h-14";
  const rowText = home ? "text-[10px]" : compact ? "text-[9px]" : "text-[11px]";
  const yLabelText = compact ? "text-[10px]" : "text-xs";

  return (
    <div>
      {!compact && (
        <>
          <h2 className="font-serif font-bold text-foreground text-base mb-3 text-center">Quadro Clínico</h2>
          {/* Score summary */}
          <div className="flex justify-center gap-6 mb-4">
            {doshaData.map(d => (
              <div key={d.name} className="text-center">
                <p className="text-sm font-bold text-foreground">{d.name}</p>
                <p className="text-2xl font-bold" style={{ color: PIE_COLORS[d.name] }}>{d.score}</p>
                <p className="text-xs text-muted-foreground">{getLevel(d.score, d.levels)}</p>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Thermometer grid: [Y-axis] [Vata] [Pitta] [Kapha] */}
      <div className={cn("grid grid-cols-[auto_1fr_1fr_1fr] gap-x-1.5", compact ? "gap-y-[2px]" : "gap-y-[3px]")}>
        {LEVEL_LABELS.map((label, rowIdx) => {
          const levelNum = 5 - rowIdx; // 5=Fixado, 1=Pouco

          return (
            <div key={label} className="contents">
              {/* Y-axis label */}
              <div className={cn("flex flex-col justify-center items-end pr-2", yLabelH)}>
                <span className={cn(home ? "font-bold" : "font-semibold", "text-muted-foreground leading-none", yLabelText)}>{label}</span>
              </div>

              {/* 3 dosha columns — each with its own range inside */}
              {doshaData.map(d => {
                const isFilled = levelNum <= d.currentLevel;
                const isActiveLevel = levelNum === d.currentLevel;
                const bgColor = isFilled ? d.colors[levelNum - 1] : undefined;
                const doshaLevelData = d.levels[rowIdx]; // range for this specific dosha at this row

                return (
                  <div
                    key={d.name}
                    className={cn(
                      "rounded-sm transition-all flex items-center justify-center",
                      rowH,
                      isFilled ? "shadow-sm" : "bg-muted/20",
                      isActiveLevel && "ring-2 ring-offset-1 ring-foreground/20"
                    )}
                    style={isFilled ? { backgroundColor: bgColor } : undefined}
                  >
                    <span className={cn(
                      home ? "font-bold" : "font-semibold",
                      rowText,
                      isFilled ? "text-foreground/80" : "text-muted-foreground/40"
                    )}>
                      {doshaLevelData.range}
                    </span>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* Column headers below */}
      <div className={cn("grid grid-cols-[auto_1fr_1fr_1fr] gap-x-1.5", compact ? "mt-1" : "mt-1.5")}>
        <div />
        {doshaData.map(d => (
          <p key={d.name} className={cn("font-bold text-center", compact ? "text-[10px]" : "text-xs")} style={{ color: PIE_COLORS[d.name] }}>
            {d.name}
          </p>
        ))}
      </div>
    </div>
  );
};


