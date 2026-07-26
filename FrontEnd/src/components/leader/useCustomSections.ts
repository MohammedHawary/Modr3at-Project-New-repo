import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

// ─── Table/Column metadata ───
export interface TableMeta {
  id: string;
  label: string;
  columns: { id: string; label: string; type: "text" | "number" }[];
}

export const AVAILABLE_TABLES: TableMeta[] = [
  {
    id: "soldiers",
    label: "الجنود",
    columns: [
      { id: "name", label: "الاسم", type: "text" },
      { id: "military_number", label: "الرقم العسكري", type: "text" },
      { id: "weapon", label: "السلاح", type: "text" },
      { id: "specialization", label: "التخصص", type: "text" },
      { id: "religion", label: "الديانة", type: "text" },
      { id: "governorate", label: "المحافظة", type: "text" },
      { id: "marital_status", label: "الحالة الاجتماعية", type: "text" },
      { id: "attendance", label: "التمام", type: "text" },
      { id: "secondary_attendance", label: "التمام الثانوي", type: "text" },
      { id: "economic_status", label: "الحالة الاقتصادية", type: "text" },
    ],
  },
  {
    id: "medical_visits",
    label: "الزيارات الطبية",
    columns: [
      { id: "clinic", label: "العيادة", type: "text" },
      { id: "diagnosis", label: "التشخيص", type: "text" },
      { id: "treatment", label: "العلاج", type: "text" },
      { id: "date", label: "التاريخ", type: "text" },
    ],
  },
  {
    id: "fitness_tests",
    label: "اختبارات اللياقة",
    columns: [
      { id: "push_ups", label: "الضغط", type: "number" },
      { id: "sit_ups", label: "البطن", type: "number" },
      { id: "pull_ups", label: "العقلة", type: "number" },
      { id: "run_time_seconds", label: "زمن الجري (ثانية)", type: "number" },
      { id: "overall_percent", label: "النسبة الكلية", type: "number" },
      { id: "date", label: "التاريخ", type: "text" },
    ],
  },
  {
    id: "shooting_tests",
    label: "اختبارات الرماية",
    columns: [
      { id: "score", label: "الدرجة", type: "number" },
      { id: "date", label: "التاريخ", type: "text" },
    ],
  },
  {
    id: "punishment_records",
    label: "الجزاءات",
    columns: [
      { id: "punishment_type", label: "نوع الجزاء", type: "text" },
      { id: "reason", label: "السبب", type: "text" },
      { id: "date", label: "التاريخ", type: "text" },
    ],
  },
  {
    id: "security_records",
    label: "السجلات الأمنية",
    columns: [
      { id: "status", label: "الحالة", type: "text" },
      { id: "notes", label: "ملاحظات", type: "text" },
    ],
  },
  {
    id: "dismissal_records",
    label: "سجلات الرفت",
    columns: [
      { id: "reason", label: "السبب", type: "text" },
      { id: "result", label: "النتيجة", type: "text" },
      { id: "scheduled_date", label: "التاريخ المحدد", type: "text" },
    ],
  },
  {
    id: "barracks",
    label: "العنابر",
    columns: [
      { id: "capacity", label: "السعة", type: "number" },
      { id: "broken_beds", label: "أسرة معطلة", type: "number" },
      { id: "broken_lockers", label: "دواليب معطلة", type: "number" },
    ],
  },
  {
    id: "units",
    label: "الوحدات",
    columns: [
      { id: "name", label: "الاسم", type: "text" },
    ],
  },
  {
    id: "sub_units",
    label: "الوحدات الفرعية",
    columns: [
      { id: "name", label: "الاسم", type: "text" },
      { id: "type", label: "النوع", type: "text" },
    ],
  },
  {
    id: "supply_distributions",
    label: "توزيعات التموين",
    columns: [
      { id: "distributed", label: "تم التوزيع", type: "text" },
    ],
  },
  {
    id: "blood_donation_records",
    label: "سجلات التبرع بالدم",
    columns: [
      { id: "date", label: "التاريخ", type: "text" },
    ],
  },
  {
    id: "serum_records",
    label: "سجلات الأمصال",
    columns: [
      { id: "serum_type", label: "نوع المصل", type: "text" },
      { id: "date", label: "التاريخ", type: "text" },
    ],
  },
];

// ─── Card config types ───
export type AggregationType = "count" | "count_filtered" | "sum" | "avg" | "distinct_count";

export interface CustomCardConfig {
  id: string;
  label: string;
  table: string;
  aggregation: AggregationType;
  column?: string;        // for sum, avg, distinct_count
  filterColumn?: string;  // for count_filtered
  filterValue?: string;   // for count_filtered
}

export interface CustomSectionConfig {
  id: string;
  title: string;
  cards: CustomCardConfig[];
}

const CUSTOM_SECTIONS_KEY = "custom_stats_sections";

function loadCustomSections(): CustomSectionConfig[] {
  try {
    const raw = localStorage.getItem(CUSTOM_SECTIONS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveCustomSections(sections: CustomSectionConfig[]) {
  localStorage.setItem(CUSTOM_SECTIONS_KEY, JSON.stringify(sections));
}

// ─── Data fetching ───
async function fetchCardValue(card: CustomCardConfig): Promise<string | number> {
  try {
    const tableName = card.table as any;

    switch (card.aggregation) {
      case "count": {
        const { count, error } = await supabase
          .from(tableName)
          .select("*", { count: "exact", head: true });
        if (error) throw error;
        return count ?? 0;
      }

      case "count_filtered": {
        if (!card.filterColumn || !card.filterValue) return 0;
        const { count, error } = await supabase
          .from(tableName)
          .select("*", { count: "exact", head: true })
          .eq(card.filterColumn, card.filterValue);
        if (error) throw error;
        return count ?? 0;
      }

      case "sum": {
        if (!card.column) return 0;
        const { data, error } = await supabase
          .from(tableName)
          .select(card.column);
        if (error) throw error;
        const sum = (data || []).reduce((acc: number, row: any) => acc + (Number(row[card.column!]) || 0), 0);
        return sum;
      }

      case "avg": {
        if (!card.column) return 0;
        const { data, error } = await supabase
          .from(tableName)
          .select(card.column);
        if (error) throw error;
        if (!data || data.length === 0) return 0;
        const sum = data.reduce((acc: number, row: any) => acc + (Number(row[card.column!]) || 0), 0);
        return (sum / data.length).toFixed(1);
      }

      case "distinct_count": {
        if (!card.column) return 0;
        const { data, error } = await supabase
          .from(tableName)
          .select(card.column);
        if (error) throw error;
        const unique = new Set((data || []).map((row: any) => row[card.column!]).filter(Boolean));
        return unique.size;
      }

      default:
        return 0;
    }
  } catch (err) {
    console.error("Error fetching card data:", err);
    return "خطأ";
  }
}

// ─── Hook ───
export function useCustomSections() {
  const [sections, setSections] = useState<CustomSectionConfig[]>(() => loadCustomSections());
  const [values, setValues] = useState<Record<string, string | number>>({});
  const [loading, setLoading] = useState(false);

  const persist = useCallback((newSections: CustomSectionConfig[]) => {
    setSections(newSections);
    saveCustomSections(newSections);
  }, []);

  const addSection = useCallback((section: CustomSectionConfig) => {
    persist([...sections, section]);
  }, [sections, persist]);

  const updateSection = useCallback((id: string, updated: CustomSectionConfig) => {
    persist(sections.map(s => (s.id === id ? updated : s)));
  }, [sections, persist]);

  const removeSection = useCallback((id: string) => {
    persist(sections.filter(s => s.id !== id));
  }, [sections, persist]);

  const fetchAllValues = useCallback(async () => {
    const allCards = sections.flatMap(s => s.cards);
    if (allCards.length === 0) {
      setValues({});
      return;
    }
    setLoading(true);
    try {
      const results = await Promise.all(
        allCards.map(async (card) => ({
          id: card.id,
          value: await fetchCardValue(card),
        }))
      );
      const newValues: Record<string, string | number> = {};
      results.forEach(r => {
        newValues[r.id] = r.value;
      });
      setValues(newValues);
    } finally {
      setLoading(false);
    }
  }, [sections]);

  useEffect(() => {
    fetchAllValues();
  }, [fetchAllValues]);

  return {
    sections,
    values,
    loading,
    addSection,
    updateSection,
    removeSection,
    refetch: fetchAllValues,
    setSections: persist,
  };
}
