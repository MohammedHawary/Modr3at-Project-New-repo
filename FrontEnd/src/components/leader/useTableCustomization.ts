import { useState, useCallback } from "react";

export interface ColumnOverride {
  label?: string;
  headerColor?: string;
  headerFontSize?: number;
  valueColor?: string;
  valueFontSize?: number;
  highlightStyle?: "none" | "circle" | "square";
  highlightColor?: string;
  highlightValues?: string[]; // values to highlight
}

export interface TableCustomConfig {
  columns: Record<string, ColumnOverride>;
  hoverColor?: string;
  separatorColor?: string;
  separatorSize?: number;
  globalFontSize?: number;
  globalHeaderFontSize?: number;
}

const DEFAULT_CONFIG: TableCustomConfig = {
  columns: {},
};

export function useTableCustomization(tabId: string) {
  const storageKey = `leader_table_custom_${tabId}`;

  const [config, setConfig] = useState<TableCustomConfig>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      return raw ? { ...DEFAULT_CONFIG, ...JSON.parse(raw) } : { ...DEFAULT_CONFIG };
    } catch { return { ...DEFAULT_CONFIG }; }
  });

  const save = useCallback((cfg: TableCustomConfig) => {
    setConfig(cfg);
    localStorage.setItem(storageKey, JSON.stringify(cfg));
  }, [storageKey]);

  const updateColumn = useCallback((colKey: string, override: Partial<ColumnOverride>) => {
    const newCfg = {
      ...config,
      columns: {
        ...config.columns,
        [colKey]: { ...config.columns[colKey], ...override },
      },
    };
    save(newCfg);
  }, [config, save]);

  const updateGlobal = useCallback((updates: Partial<Omit<TableCustomConfig, "columns">>) => {
    save({ ...config, ...updates });
  }, [config, save]);

  const resetAll = useCallback(() => {
    save({ ...DEFAULT_CONFIG });
  }, [save]);

  const getColumnStyle = useCallback((colKey: string, isHeader: boolean) => {
    const col = config.columns[colKey];
    const style: React.CSSProperties = {};
    if (isHeader) {
      if (col?.headerColor) style.color = col.headerColor;
      if (col?.headerFontSize) style.fontSize = `${col.headerFontSize}px`;
      else if (config.globalHeaderFontSize) style.fontSize = `${config.globalHeaderFontSize}px`;
    } else {
      if (col?.valueColor) style.color = col.valueColor;
      if (col?.valueFontSize) style.fontSize = `${col.valueFontSize}px`;
      else if (config.globalFontSize) style.fontSize = `${config.globalFontSize}px`;
    }
    return style;
  }, [config]);

  const getRowStyle = useCallback(() => {
    const style: React.CSSProperties = {};
    if (config.separatorColor) style.borderBottomColor = config.separatorColor;
    if (config.separatorSize) style.borderBottomWidth = `${config.separatorSize}px`;
    return style;
  }, [config]);

  const getHoverClass = useCallback(() => {
    if (config.hoverColor) return "";
    return "hover:bg-primary/5";
  }, [config]);

  const getHoverStyle = useCallback(() => {
    if (config.hoverColor) return { "--hover-bg": config.hoverColor } as React.CSSProperties;
    return {};
  }, [config]);

  const shouldHighlight = useCallback((colKey: string, value: string) => {
    const col = config.columns[colKey];
    if (!col?.highlightStyle || col.highlightStyle === "none") return null;
    if (col.highlightValues?.length && !col.highlightValues.includes(value)) return null;
    return {
      style: col.highlightStyle,
      color: col.highlightColor || "hsl(var(--primary))",
    };
  }, [config]);

  const getHeaderLabel = useCallback((colKey: string, defaultLabel: string) => {
    return config.columns[colKey]?.label || defaultLabel;
  }, [config]);

  return {
    config,
    updateColumn,
    updateGlobal,
    resetAll,
    getColumnStyle,
    getRowStyle,
    getHoverClass,
    getHoverStyle,
    shouldHighlight,
    getHeaderLabel,
  };
}
