import { FAST_PRESETS } from "@/lib/fasting";

type GoalPresetsProps = {
  selectedGoalHours: number;
  disabled: boolean;
  onSelect: (hours: number) => void;
};

export function GoalPresets({ selectedGoalHours, disabled, onSelect }: GoalPresetsProps) {
  return (
    <section aria-label="Fasting goal presets" className="grid grid-cols-2 gap-3">
      {FAST_PRESETS.map((preset) => {
        const isSelected = selectedGoalHours === preset.hours;

        return (
          <button
            className={`min-h-20 rounded-lg border p-4 text-left transition ${
              isSelected
                ? "border-mint bg-mint/15 shadow-glow"
                : "border-white/10 bg-white/[0.035] hover:border-white/20"
            } ${disabled ? "opacity-80" : ""}`}
            disabled={disabled}
            key={preset.label}
            onClick={() => onSelect(preset.hours)}
            type="button"
          >
            <span className="block text-lg font-semibold text-fog">{preset.label}</span>
            <span className="mt-1 block text-xs text-fog/55">{preset.description}</span>
          </button>
        );
      })}
    </section>
  );
}
