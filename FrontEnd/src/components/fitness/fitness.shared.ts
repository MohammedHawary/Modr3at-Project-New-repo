export type FitnessTab = "soldiers" | "stats" | "settings";
export type FitnessTestedStatusFilter = "" | "tested" | "untested";

export const selectClass =
  "h-10 rounded-xl border border-input bg-background px-3 py-2 text-sm";

export const FITNESS_MAIN_UNITS = [
  { id: 1, name: "الاساس" },
  { id: 2, name: "المدرعات" },
  { id: 3, name: "المجنزرات" },
];

export const formatTime = (seconds: number) => {
  if (seconds <= 0) return "—";

  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
};
