import type { EconomicStatus } from "@/contexts/SoldiersContext";

export const selectClass =
  "w-full h-10 rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export const ECONOMIC_STATUSES: EconomicStatus[] = ["مرتفع", "متوسط", "منخفض"];

export const economicStatusToApi = (status?: string): string | undefined => {
  switch (status) {
    case "مرتفع":
      return "HIGH";
    case "متوسط":
      return "MEDIUM";
    case "منخفض":
      return "LOW";
    default:
      return status || undefined;
  }
};
