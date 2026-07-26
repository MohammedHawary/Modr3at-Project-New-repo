import { useState, useCallback } from "react";

export interface DetailCardsConfig {
  columns: number;
  labelFontSize: number;
  valueFontSize: number;
  labelColor: string;
  valueColor: string;
  cardBgColor: string;
  cardBorderColor: string;
  cardPadding: number;
  gap: number;
  borderRadius: number;
  fieldOrder: string[];
  hiddenFields: string[];
  highlightedFields: string[];
  highlightColor: string;
}

const DEFAULT_CONFIG: DetailCardsConfig = {
  columns: 3,
  labelFontSize: 16,
  valueFontSize: 16,
  labelColor: "#ef4444",
  valueColor: "",
  cardBgColor: "",
  cardBorderColor: "#ffffff",
  cardPadding: 20,
  gap: 12,
  borderRadius: 16,
  fieldOrder: [],
  hiddenFields: [],
  highlightedFields: [],
  highlightColor: "#fbbf24",
};

export const DEFAULT_FIELD_KEYS = [
  "name", "militaryNumber", "registryNumber",
  "qualification", "weapon", "unit",
  "subUnit", "barracks", "religion",
  "maritalStatus", "governorate", "specialization",
  "job", "transferUnit", "attendance",
  "securityStatus", "fitnessLevel", "higherCommittee",
  "externalClinic", "internalClinic", "emergency",
];

export function useDetailCardsCustomization(options?: {
  storageKey?: string;
  fieldKeys?: string[];
  defaultConfig?: Partial<DetailCardsConfig>;
}) {
  const storageKey = options?.storageKey || "leader_detail_cards_custom";
  const fieldKeys = options?.fieldKeys || DEFAULT_FIELD_KEYS;
  const baseConfig = { ...DEFAULT_CONFIG, ...options?.defaultConfig };

  const [config, setConfig] = useState<DetailCardsConfig>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      return raw ? { ...baseConfig, ...JSON.parse(raw) } : { ...baseConfig };
    } catch { return { ...baseConfig }; }
  });

  const update = useCallback((updates: Partial<DetailCardsConfig>) => {
    const newCfg = { ...config, ...updates };
    setConfig(newCfg);
    localStorage.setItem(storageKey, JSON.stringify(newCfg));
  }, [config]);

  const resetAll = useCallback(() => {
    setConfig({ ...baseConfig });
    localStorage.removeItem(storageKey);
  }, [baseConfig, storageKey]);

  const getFieldOrder = useCallback((): string[] => {
    return config.fieldOrder.length > 0 ? config.fieldOrder : fieldKeys;
  }, [config.fieldOrder, fieldKeys]);

  const moveField = useCallback((fromIndex: number, toIndex: number) => {
    const order = config.fieldOrder.length > 0 ? [...config.fieldOrder] : [...fieldKeys];
    const [moved] = order.splice(fromIndex, 1);
    order.splice(toIndex, 0, moved);
    update({ fieldOrder: order });
  }, [config.fieldOrder, fieldKeys, update]);

  const toggleFieldVisibility = useCallback((fieldKey: string) => {
    const current = config.hiddenFields || [];
    const next = current.includes(fieldKey)
      ? current.filter(k => k !== fieldKey)
      : [...current, fieldKey];
    update({ hiddenFields: next });
  }, [config.hiddenFields, update]);

  const isFieldVisible = useCallback((fieldKey: string): boolean => {
    return !(config.hiddenFields || []).includes(fieldKey);
  }, [config.hiddenFields]);

  const toggleHighlight = useCallback((fieldKey: string) => {
    const current = config.highlightedFields || [];
    const next = current.includes(fieldKey)
      ? current.filter(k => k !== fieldKey)
      : [...current, fieldKey];
    update({ highlightedFields: next });
  }, [config.highlightedFields, update]);

  const isHighlighted = useCallback((fieldKey: string): boolean => {
    return (config.highlightedFields || []).includes(fieldKey);
  }, [config.highlightedFields]);

  return { config, update, resetAll, getFieldOrder, moveField, toggleHighlight, isHighlighted, toggleFieldVisibility, isFieldVisible };
}
