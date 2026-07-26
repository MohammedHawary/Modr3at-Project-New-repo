import { useState, useCallback } from "react";

export interface MedDialogCustomConfig {
  columns: number;
  labelFontSize: number;
  valueFontSize: number;
  clinicFontSize: number;
}

const DEFAULT: MedDialogCustomConfig = {
  columns: 2,
  labelFontSize: 12,
  valueFontSize: 12,
  clinicFontSize: 11,
};

const KEY = "leader_med_dialog_custom";

export function useMedDialogCustomization() {
  const [config, setConfig] = useState<MedDialogCustomConfig>(() => {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? { ...DEFAULT, ...JSON.parse(raw) } : { ...DEFAULT };
    } catch { return { ...DEFAULT }; }
  });

  const update = useCallback((u: Partial<MedDialogCustomConfig>) => {
    setConfig(prev => {
      const next = { ...prev, ...u };
      localStorage.setItem(KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const reset = useCallback(() => {
    setConfig({ ...DEFAULT });
    localStorage.removeItem(KEY);
  }, []);

  const getGridStyle = useCallback((): React.CSSProperties => ({
    gridTemplateColumns: `repeat(${config.columns}, minmax(0, 1fr))`,
  }), [config]);

  const getLabelStyle = useCallback((): React.CSSProperties => ({
    fontSize: `${config.labelFontSize}px`,
  }), [config]);

  const getValueStyle = useCallback((): React.CSSProperties => ({
    fontSize: `${config.valueFontSize}px`,
  }), [config]);

  const getClinicStyle = useCallback((): React.CSSProperties => ({
    fontSize: `${config.clinicFontSize}px`,
  }), [config]);

  return { config, update, reset, getGridStyle, getLabelStyle, getValueStyle, getClinicStyle };
}
