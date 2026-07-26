import { useState, useCallback } from "react";

export interface PageElementOverride {
  borderWidth?: number;
  borderRadius?: number;
  borderColor?: string;
  fontSize?: number;
  valueFontSize?: number;
  labelFontSize?: number;
  bgColor?: string;
  padding?: number;
}

export interface PageCustomConfig {
  cards: PageElementOverride;
  filters: PageElementOverride;
}

const DEFAULT_CONFIG: PageCustomConfig = {
  cards: {},
  filters: {},
};

export function usePageCustomization(tabId: string) {
  const storageKey = `leader_page_custom_${tabId}`;

  const [config, setConfig] = useState<PageCustomConfig>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      return raw ? { ...DEFAULT_CONFIG, ...JSON.parse(raw) } : { ...DEFAULT_CONFIG };
    } catch { return { ...DEFAULT_CONFIG }; }
  });

  const save = useCallback((cfg: PageCustomConfig) => {
    setConfig(cfg);
    localStorage.setItem(storageKey, JSON.stringify(cfg));
  }, [storageKey]);

  const updateCards = useCallback((updates: Partial<PageElementOverride>) => {
    save({ ...config, cards: { ...config.cards, ...updates } });
  }, [config, save]);

  const updateFilters = useCallback((updates: Partial<PageElementOverride>) => {
    save({ ...config, filters: { ...config.filters, ...updates } });
  }, [config, save]);

  const resetAll = useCallback(() => {
    save({ ...DEFAULT_CONFIG });
  }, [save]);

  const getCardStyle = useCallback((): React.CSSProperties => {
    const c = config.cards;
    const style: React.CSSProperties = {};
    if (c.borderWidth != null) style.borderWidth = `${c.borderWidth}px`;
    if (c.borderRadius != null) style.borderRadius = `${c.borderRadius}px`;
    if (c.borderColor) style.borderColor = c.borderColor;
    if (c.bgColor) style.backgroundColor = c.bgColor;
    if (c.padding != null) style.padding = `${c.padding}px`;
    return style;
  }, [config]);

  const getCardValueStyle = useCallback((): React.CSSProperties => {
    const c = config.cards;
    const style: React.CSSProperties = {};
    if (c.valueFontSize != null) style.fontSize = `${c.valueFontSize}px`;
    return style;
  }, [config]);

  const getCardLabelStyle = useCallback((): React.CSSProperties => {
    const c = config.cards;
    const style: React.CSSProperties = {};
    if (c.labelFontSize != null) style.fontSize = `${c.labelFontSize}px`;
    return style;
  }, [config]);

  const getFilterStyle = useCallback((): React.CSSProperties => {
    const f = config.filters;
    const style: React.CSSProperties = {};
    if (f.borderWidth != null) style.borderWidth = `${f.borderWidth}px`;
    if (f.borderRadius != null) style.borderRadius = `${f.borderRadius}px`;
    if (f.borderColor) style.borderColor = f.borderColor;
    if (f.bgColor) style.backgroundColor = f.bgColor;
    if (f.padding != null) style.padding = `${f.padding}px`;
    if (f.fontSize != null) style.fontSize = `${f.fontSize}px`;
    return style;
  }, [config]);

  return {
    config,
    updateCards,
    updateFilters,
    resetAll,
    getCardStyle,
    getCardValueStyle,
    getCardLabelStyle,
    getFilterStyle,
  };
}
