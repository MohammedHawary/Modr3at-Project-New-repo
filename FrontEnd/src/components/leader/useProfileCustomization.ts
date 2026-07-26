import { useState, useCallback } from "react";

export interface ProfileCustomConfig {
  sectionBorderWidth: number;
  sectionBorderRadius: number;
  sectionBorderColor: string;
  sectionBgColor: string;
  sectionPadding: number;
  sectionGap: number;
  itemBorderRadius: number;
  itemBgColor: string;
  itemBorderColor: string;
  itemPadding: number;
  labelFontSize: number;
  valueFontSize: number;
  labelColor: string;
  valueColor: string;
  dataColumns: number;
  dataColumnsLg: number;
  recordsColumns: number;
  recordsLabelFontSize: number;
  recordsValueFontSize: number;
}

const DEFAULT_CONFIG: ProfileCustomConfig = {
  sectionBorderWidth: 2,
  sectionBorderRadius: 16,
  sectionBorderColor: "",
  sectionBgColor: "",
  sectionPadding: 16,
  sectionGap: 24,
  itemBorderRadius: 12,
  itemBgColor: "",
  itemBorderColor: "",
  itemPadding: 10,
  labelFontSize: 10,
  valueFontSize: 14,
  labelColor: "",
  valueColor: "",
  dataColumns: 3,
  dataColumnsLg: 5,
  recordsColumns: 2,
  recordsLabelFontSize: 11,
  recordsValueFontSize: 12,
};

export function useProfileCustomization() {
  const storageKey = "leader_profile_custom";

  const [config, setConfig] = useState<ProfileCustomConfig>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      return raw ? { ...DEFAULT_CONFIG, ...JSON.parse(raw) } : { ...DEFAULT_CONFIG };
    } catch { return { ...DEFAULT_CONFIG }; }
  });

  const update = useCallback((updates: Partial<ProfileCustomConfig>) => {
    const newCfg = { ...config, ...updates };
    setConfig(newCfg);
    localStorage.setItem(storageKey, JSON.stringify(newCfg));
  }, [config]);

  const resetAll = useCallback(() => {
    setConfig({ ...DEFAULT_CONFIG });
    localStorage.removeItem(storageKey);
  }, []);

  const getSectionStyle = useCallback((): React.CSSProperties => {
    const c = config;
    const style: React.CSSProperties = {};
    if (c.sectionBorderWidth != null) style.borderWidth = `${c.sectionBorderWidth}px`;
    if (c.sectionBorderRadius != null) style.borderRadius = `${c.sectionBorderRadius}px`;
    if (c.sectionBorderColor) style.borderColor = c.sectionBorderColor;
    if (c.sectionBgColor) style.backgroundColor = c.sectionBgColor;
    if (c.sectionPadding != null) style.padding = `${c.sectionPadding}px`;
    return style;
  }, [config]);

  const getItemStyle = useCallback((): React.CSSProperties => {
    const c = config;
    const style: React.CSSProperties = {};
    if (c.itemBorderRadius != null) style.borderRadius = `${c.itemBorderRadius}px`;
    if (c.itemBgColor) style.backgroundColor = c.itemBgColor;
    if (c.itemBorderColor) style.borderColor = c.itemBorderColor;
    if (c.itemPadding != null) style.padding = `${c.itemPadding}px`;
    return style;
  }, [config]);

  const getLabelStyle = useCallback((): React.CSSProperties => {
    const c = config;
    const style: React.CSSProperties = {};
    if (c.labelFontSize != null) style.fontSize = `${c.labelFontSize}px`;
    if (c.labelColor) style.color = c.labelColor;
    return style;
  }, [config]);

  const getValueStyle = useCallback((): React.CSSProperties => {
    const c = config;
    const style: React.CSSProperties = {};
    if (c.valueFontSize != null) style.fontSize = `${c.valueFontSize}px`;
    if (c.valueColor) style.color = c.valueColor;
    return style;
  }, [config]);

  const getDataGridStyle = useCallback((): React.CSSProperties => {
    return {
      gridTemplateColumns: `repeat(${config.dataColumns}, minmax(0, 1fr))`,
    };
  }, [config]);

  const getRecordsGridStyle = useCallback((): React.CSSProperties => {
    return {
      gridTemplateColumns: `repeat(${config.recordsColumns}, minmax(0, 1fr))`,
    };
  }, [config]);

  const getRecordLabelStyle = useCallback((): React.CSSProperties => {
    return { fontSize: `${config.recordsLabelFontSize}px` };
  }, [config]);

  const getRecordValueStyle = useCallback((): React.CSSProperties => {
    return { fontSize: `${config.recordsValueFontSize}px` };
  }, [config]);

  return { config, update, resetAll, getSectionStyle, getItemStyle, getLabelStyle, getValueStyle, getDataGridStyle, getRecordsGridStyle, getRecordLabelStyle, getRecordValueStyle };
}
