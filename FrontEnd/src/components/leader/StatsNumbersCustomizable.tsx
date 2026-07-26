import React, { useState, useCallback } from "react";
import {
  Eye, EyeOff, ChevronUp, ChevronDown, ChevronLeft, ChevronRight, RotateCcw, X, Columns, Database
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { useCustomSections } from "./useCustomSections";
import CustomSectionsManager from "./CustomSectionBuilder";

// ─── Types ───
export interface StatCardData {
  label: string;
  value: string | number;
  color?: string;
}

export interface StatSectionData {
  id: string;
  title: string;
  icon: React.ElementType;
  cards: StatCardData[];
  customContent?: React.ReactNode;
}

interface CardOverride {
  labelColor?: string;
  valueColor?: string;
  valueFontSize?: number;
  labelFontSize?: number;
  bgColor?: string;
  borderColor?: string;
}

interface SectionOverride {
  titleColor?: string;
  titleFontSize?: number;
  bgColor?: string;
  columns?: number;
}

interface StatsPageConfig {
  sectionOrder: string[];
  hiddenSections: string[];
  hiddenCards: string[];
  sectionOverrides: Record<string, SectionOverride>;
  cardOverrides: Record<string, CardOverride>;
  cardOrder: Record<string, string[]>;
  cardGap?: number;      // gap between cards (px)
  sectionGap?: number;   // gap between sections (px)
}

const STORAGE_KEY = "stats_numbers_config";

function loadConfig(): StatsPageConfig | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

function saveConfig(cfg: StatsPageConfig) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
}

const defaultConfig: StatsPageConfig = {
  sectionOrder: [],
  hiddenSections: [],
  hiddenCards: [],
  sectionOverrides: {},
  cardOverrides: {},
  cardOrder: {},
};

// ─── Color Picker Input ───
const ColorInput = ({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) => (
  <div className="flex items-center gap-2">
    <Label className="text-xs min-w-[60px]">{label}</Label>
    <div className="relative">
      <input
        type="color"
        value={value || "#ffffff"}
        onChange={e => onChange(e.target.value)}
        className="w-8 h-8 rounded border border-border cursor-pointer"
      />
    </div>
    <Input
      value={value || ""}
      onChange={e => onChange(e.target.value)}
      placeholder="تلقائي"
      className="h-7 text-xs w-20"
    />
    {value && (
      <button onClick={() => onChange("")} className="text-muted-foreground hover:text-destructive">
        <X className="w-3 h-3" />
      </button>
    )}
  </div>
);

// ─── Card Editor Popover ───
const CardEditorPopover = ({
  cardKey,
  override,
  onChange,
  children,
}: {
  cardKey: string;
  override: CardOverride;
  onChange: (key: string, val: CardOverride) => void;
  children: React.ReactNode;
}) => {
  const update = (field: keyof CardOverride, val: any) => {
    onChange(cardKey, { ...override, [field]: val });
  };

  return (
    <Popover>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent className="w-72 space-y-3" side="top" align="center">
        <p className="text-xs font-bold text-foreground">تخصيص الكارد</p>
        <ColorInput label="لون العنوان" value={override.labelColor || ""} onChange={v => update("labelColor", v)} />
        <ColorInput label="لون الرقم" value={override.valueColor || ""} onChange={v => update("valueColor", v)} />
        <ColorInput label="لون الخلفية" value={override.bgColor || ""} onChange={v => update("bgColor", v)} />
        <ColorInput label="لون الحدود" value={override.borderColor || ""} onChange={v => update("borderColor", v)} />
        <div className="flex items-center gap-2">
          <Label className="text-xs min-w-[60px]">حجم الرقم</Label>
          <Slider
            value={[override.valueFontSize || 30]}
            onValueChange={([v]) => update("valueFontSize", v)}
            min={14}
            max={60}
            step={2}
            className="flex-1"
          />
          <span className="text-xs text-muted-foreground w-8">{override.valueFontSize || 30}px</span>
        </div>
        <div className="flex items-center gap-2">
          <Label className="text-xs min-w-[60px]">حجم النص</Label>
          <Slider
            value={[override.labelFontSize || 14]}
            onValueChange={([v]) => update("labelFontSize", v)}
            min={10}
            max={30}
            step={1}
            className="flex-1"
          />
          <span className="text-xs text-muted-foreground w-8">{override.labelFontSize || 14}px</span>
        </div>
      </PopoverContent>
    </Popover>
  );
};

// ─── Section Editor Popover ───
const SectionEditorPopover = ({
  sov,
  onChange,
  children,
}: {
  sov: SectionOverride;
  onChange: (val: SectionOverride) => void;
  children: React.ReactNode;
}) => (
  <Popover>
    <PopoverTrigger asChild>{children}</PopoverTrigger>
    <PopoverContent className="w-56 space-y-2" side="top">
      <p className="text-xs font-bold">تخصيص القسم</p>
      <ColorInput label="لون العنوان" value={sov.titleColor || ""} onChange={v => onChange({ ...sov, titleColor: v })} />
      <ColorInput label="لون الخلفية" value={sov.bgColor || ""} onChange={v => onChange({ ...sov, bgColor: v })} />
      <div className="flex items-center gap-2">
        <Label className="text-xs min-w-[60px]">حجم العنوان</Label>
        <Slider
          value={[sov.titleFontSize || 14]}
          onValueChange={([v]) => onChange({ ...sov, titleFontSize: v })}
          min={10}
          max={30}
          step={1}
          className="flex-1"
        />
        <span className="text-xs text-muted-foreground w-8">{sov.titleFontSize || 14}px</span>
      </div>
    </PopoverContent>
  </Popover>
);

// ─── Main Component ───
export default function StatsNumbersCustomizable({
  sections,
  editMode,
}: {
  sections: StatSectionData[];
  editMode: boolean;
}) {
  const [config, setConfig] = useState<StatsPageConfig>(() => {
    const loaded = loadConfig();
    return loaded ? { ...defaultConfig, ...loaded, hiddenCards: loaded.hiddenCards || [] } : { ...defaultConfig };
  });
  const { sections: customSections, values: customValues, loading: customLoading, addSection: addCustomSection, updateSection: updateCustomSection, removeSection: removeCustomSection } = useCustomSections();
  const orderedSections = React.useMemo(() => {
    const allIds = sections.map(s => s.id);
    const order = config.sectionOrder.filter(id => allIds.includes(id));
    const missing = allIds.filter(id => !order.includes(id));
    return [...order, ...missing];
  }, [sections, config.sectionOrder]);

  const persist = useCallback((cfg: StatsPageConfig) => {
    setConfig(cfg);
    saveConfig(cfg);
  }, []);

  const toggleHidden = (id: string) => {
    const hidden = config.hiddenSections.includes(id)
      ? config.hiddenSections.filter(h => h !== id)
      : [...config.hiddenSections, id];
    persist({ ...config, hiddenSections: hidden });
  };

  const toggleHiddenCard = (cardKey: string) => {
    const hidden = config.hiddenCards.includes(cardKey)
      ? config.hiddenCards.filter(h => h !== cardKey)
      : [...config.hiddenCards, cardKey];
    persist({ ...config, hiddenCards: hidden });
  };

  // Get ordered cards for a section
  const getOrderedCards = useCallback((section: StatSectionData): StatCardData[] => {
    const savedOrder = config.cardOrder[section.id];
    let result: StatCardData[];
    if (!savedOrder || savedOrder.length === 0) {
      result = section.cards;
    } else {
      const cardMap = new Map(section.cards.map(c => [c.label, c]));
      const ordered: StatCardData[] = [];
      for (const label of savedOrder) {
        const card = cardMap.get(label);
        if (card) {
          ordered.push(card);
          cardMap.delete(label);
        }
      }
      cardMap.forEach(c => ordered.push(c));
      result = ordered;
    }
    if (!editMode) {
      result = result.filter(c => !config.hiddenCards.includes(`${section.id}__${c.label}`));
    }
    return result;
  }, [config.cardOrder, config.hiddenCards, editMode]);

  const moveCard = (sectionId: string, cardLabel: string, dir: -1 | 1) => {
    const section = sections.find(s => s.id === sectionId);
    if (!section) return;
    const cards = getOrderedCards(section);
    const labels = cards.map(c => c.label);
    const idx = labels.indexOf(cardLabel);
    if (idx < 0) return;
    const newIdx = idx + dir;
    if (newIdx < 0 || newIdx >= labels.length) return;
    const newLabels = [...labels];
    [newLabels[idx], newLabels[newIdx]] = [newLabels[newIdx], newLabels[idx]];
    persist({ ...config, cardOrder: { ...config.cardOrder, [sectionId]: newLabels } });
  };

  const setColumns = (sectionId: string, cols: number) => {
    const sov = config.sectionOverrides[sectionId] || {};
    persist({ ...config, sectionOverrides: { ...config.sectionOverrides, [sectionId]: { ...sov, columns: cols } } });
  };

  const visibleCardCount = useCallback((section: StatSectionData) => {
    return section.cards.filter(c => !config.hiddenCards.includes(`${section.id}__${c.label}`)).length;
  }, [config.hiddenCards]);

  // Compute grouped structure for movement logic
  const getVisibleGroups = useCallback(() => {
    const visible = orderedSections.filter(id => !config.hiddenSections.includes(id));
    const groups: string[][] = [];
    let i = 0;
    while (i < visible.length) {
      const cur = visible[i];
      if (cur === "attendance" || cur === "govs") {
        groups.push([cur]);
        i++;
        continue;
      }
      const sectionMap = new Map(sections.map(s => [s.id, s]));
      const curSection = sectionMap.get(cur);
      const next = i + 1 < visible.length ? visible[i + 1] : null;
      const nextSection = next ? sectionMap.get(next) : null;
      if (next && next !== "attendance" && next !== "govs" && curSection && nextSection && visibleCardCount(curSection) + visibleCardCount(nextSection) <= 6) {
        groups.push([cur, next]);
        i += 2;
      } else {
        groups.push([cur]);
        i++;
      }
    }
    return groups;
  }, [orderedSections, config.hiddenSections, sections, visibleCardCount]);

  const moveSection = (id: string, dir: -1 | 1) => {
    const arr = [...orderedSections];
    const groups = getVisibleGroups();
    
    const groupIdx = groups.findIndex(g => g.includes(id));
    if (groupIdx < 0) return;
    
    const targetGroupIdx = groupIdx + dir;
    if (targetGroupIdx < 0 || targetGroupIdx >= groups.length) return;
    
    const currentGroup = groups[groupIdx];
    const targetGroup = groups[targetGroupIdx];
    
    const currentPositions = currentGroup.map(sid => arr.indexOf(sid));
    const targetPositions = targetGroup.map(sid => arr.indexOf(sid));
    
    const allPositions = [...currentPositions, ...targetPositions].sort((a, b) => a - b);
    const newOrder = dir < 0 
      ? [...currentGroup, ...targetGroup]
      : [...targetGroup, ...currentGroup];
    
    allPositions.forEach((pos, i) => {
      arr[pos] = newOrder[i];
    });
    
    persist({ ...config, sectionOrder: arr });
  };

  const updateCardOverride = (key: string, val: CardOverride) => {
    persist({ ...config, cardOverrides: { ...config.cardOverrides, [key]: val } });
  };

  const updateSectionOverride = (id: string, val: SectionOverride) => {
    persist({ ...config, sectionOverrides: { ...config.sectionOverrides, [id]: val } });
  };

  const resetAll = () => {
    localStorage.removeItem(STORAGE_KEY);
    setConfig({ ...defaultConfig });
    toast.success("تم إعادة التعيين");
  };

  const sectionMap = new Map(sections.map(s => [s.id, s]));

  const visibleSections = orderedSections
    .filter(id => !config.hiddenSections.includes(id))
    .map(id => sectionMap.get(id)!)
    .filter(Boolean);

  const renderCard = (sectionId: string, card: StatCardData, showMoveButtons: boolean) => {
    const cardKey = `${sectionId}__${card.label}`;
    const ov = config.cardOverrides[cardKey] || {};
    const isHidden = config.hiddenCards.includes(cardKey);

    const cardStyle: React.CSSProperties = {
      backgroundColor: ov.bgColor || undefined,
      borderColor: ov.borderColor || undefined,
      opacity: isHidden ? 0.4 : undefined,
    };

    const labelStyle: React.CSSProperties = {
      color: ov.labelColor || undefined,
      fontSize: ov.labelFontSize ? `${ov.labelFontSize}px` : undefined,
    };

    const valueStyle: React.CSSProperties = {
      color: ov.valueColor || undefined,
      fontSize: ov.valueFontSize ? `${ov.valueFontSize}px` : "1.875rem",
    };

    const inner = (
      <div
        className={`bg-card border border-border rounded-xl p-3 flex items-center justify-between relative ${editMode ? "ring-2 ring-primary/20 cursor-pointer hover:ring-primary/50" : ""}`}
        style={cardStyle}
      >
        {editMode && showMoveButtons && (
          <div className="absolute -top-2 left-1/2 -translate-x-1/2 flex gap-0.5 z-10">
            <button
              onClick={(e) => { e.stopPropagation(); moveCard(sectionId, card.label, -1); }}
              className="p-0.5 rounded bg-muted hover:bg-primary/20 border border-border"
            >
              <ChevronRight className="w-3 h-3" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); moveCard(sectionId, card.label, 1); }}
              className="p-0.5 rounded bg-muted hover:bg-primary/20 border border-border"
            >
              <ChevronLeft className="w-3 h-3" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); toggleHiddenCard(cardKey); }}
              className={`p-0.5 rounded bg-muted border border-border ${isHidden ? "hover:bg-primary/20 text-primary" : "hover:bg-destructive/20 text-destructive"}`}
              title={isHidden ? "إظهار الكارد" : "إخفاء الكارد"}
            >
              {isHidden ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
            </button>
          </div>
        )}
        <p className="text-sm font-bold text-muted-foreground" style={labelStyle}>{card.label}</p>
        <p
          className={`font-extrabold ${card.color || "text-foreground"}`}
          style={valueStyle}
        >
          {card.value}
        </p>
      </div>
    );

    if (editMode) {
      return (
        <CardEditorPopover key={cardKey} cardKey={cardKey} override={ov} onChange={updateCardOverride}>
          {inner}
        </CardEditorPopover>
      );
    }

    return <React.Fragment key={cardKey}>{inner}</React.Fragment>;
  };

  const getGridStyle = (section: StatSectionData): React.CSSProperties => {
    const sov = config.sectionOverrides[section.id] || {};
    const customCols = sov.columns;
    
    if (customCols) {
      return { gridTemplateColumns: `repeat(${customCols}, 1fr)` };
    }
    
    // Default logic
    if (section.id === "govs") {
      return { gridTemplateColumns: `repeat(auto-fill, minmax(150px, 1fr))` };
    }
    const visCount = visibleCardCount(section) || section.cards.length;
    const colCount = Math.min(visCount, 3);
    return visCount <= 6
      ? { gridTemplateColumns: `repeat(${colCount}, 1fr)` }
      : { gridTemplateColumns: `repeat(auto-fill, minmax(150px, 1fr))` };
  };

  const renderColumnsSelector = (section: StatSectionData) => {
    const sov = config.sectionOverrides[section.id] || {};
    const currentCols = sov.columns || 0;
    const cardCount = section.cards.length;
    // Offer column options: 2, 3, 4, 5, 6 and "auto"
    const options = [2, 3, 4, 5, 6].filter(n => n <= cardCount);

    return (
      <Select
        value={currentCols ? String(currentCols) : "auto"}
        onValueChange={(v) => setColumns(section.id, v === "auto" ? 0 : Number(v))}
      >
        <SelectTrigger className="h-6 w-20 text-xs">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="auto">تلقائي</SelectItem>
          {options.map(n => (
            <SelectItem key={n} value={String(n)}>{n} أعمدة</SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  };

  const renderSectionHeader = (section: StatSectionData) => {
    const Icon = section.icon;
    const sov = config.sectionOverrides[section.id] || {};

    return (
      <div className="flex items-center gap-2">
        {editMode && (
          <div className="flex items-center gap-1">
            <button onClick={() => moveSection(section.id, -1)} className="p-1 rounded hover:bg-muted">
              <ChevronUp className="w-3 h-3" />
            </button>
            <button onClick={() => moveSection(section.id, 1)} className="p-1 rounded hover:bg-muted">
              <ChevronDown className="w-3 h-3" />
            </button>
            <button onClick={() => toggleHidden(section.id)} className="p-1 rounded hover:bg-muted text-destructive">
              <EyeOff className="w-3 h-3" />
            </button>
          </div>
        )}
        <Icon className="w-4 h-4 text-primary" />
        {editMode ? (
          <SectionEditorPopover sov={sov} onChange={v => updateSectionOverride(section.id, v)}>
            <h3
              className="font-heading font-bold cursor-pointer hover:text-primary transition-colors"
              style={{ color: sov.titleColor || undefined, fontSize: sov.titleFontSize ? `${sov.titleFontSize}px` : undefined }}
            >
              {section.title}
            </h3>
          </SectionEditorPopover>
        ) : (
          <h3 className="font-heading text-sm font-bold text-foreground" style={{ color: sov.titleColor || undefined, fontSize: sov.titleFontSize ? `${sov.titleFontSize}px` : undefined }}>
            {section.title}
          </h3>
        )}
        {editMode && (
          <div className="flex items-center gap-1 mr-auto">
            <Columns className="w-3 h-3 text-muted-foreground" />
            {renderColumnsSelector(section)}
          </div>
        )}
      </div>
    );
  };

  const renderSection = (section: StatSectionData) => {
    const sov = config.sectionOverrides[section.id] || {};
    const gridStyle = getGridStyle(section);
    const orderedCards = getOrderedCards(section);

    const sectionStyle: React.CSSProperties = {
      backgroundColor: sov.bgColor || undefined,
    };

    return (
      <div key={section.id} className="space-y-3 rounded-xl p-3" style={sectionStyle}>
        {renderSectionHeader(section)}
        {orderedCards.length > 0 && (
          <div className="grid" style={{ ...gridStyle, gap: `${config.cardGap ?? 8}px` }}>
            {orderedCards.map(card => renderCard(section.id, card, editMode))}
          </div>
        )}
        {section.customContent}
      </div>
    );
  };

  function renderSectionInner(section: StatSectionData) {
    const sov = config.sectionOverrides[section.id] || {};
    const gridStyle = getGridStyle(section);
    const orderedCards = getOrderedCards(section);

    const sectionStyle: React.CSSProperties = {
      backgroundColor: sov.bgColor || undefined,
    };

    return (
      <div style={sectionStyle} className="rounded-lg p-4 h-full space-y-3">
        {renderSectionHeader(section)}
        {orderedCards.length > 0 && (
          <div className="grid" style={{ ...gridStyle, gap: `${config.cardGap ?? 8}px` }}>
            {orderedCards.map(card => renderCard(section.id, card, editMode))}
          </div>
        )}
        {section.customContent}
      </div>
    );
  }

  // Layout logic
  const attendanceSection = visibleSections.find(s => s.id === "attendance");
  const govsSection = visibleSections.find(s => s.id === "govs");
  const middleSections = visibleSections.filter(s => s.id !== "attendance" && s.id !== "govs");

  const middleGrouped: React.ReactNode[] = [];
  let mi = 0;
  while (mi < middleSections.length) {
    const current = middleSections[mi];
    const next = mi + 1 < middleSections.length ? middleSections[mi + 1] : null;

    if (next && !current.customContent && !next.customContent && visibleCardCount(current) + visibleCardCount(next) <= 6) {
      middleGrouped.push(
        <div key={`group-${mi}`} className="flex gap-0 border border-border rounded-xl overflow-hidden">
          <div className="flex-1">
            {renderSectionInner(current)}
          </div>
          <div className="w-px bg-border shrink-0" />
          <div className="flex-1">
            {renderSectionInner(next)}
          </div>
        </div>
      );
      mi += 2;
    } else {
      middleGrouped.push(
        <React.Fragment key={`wrap-${mi}`}>
          {renderSection(current)}
        </React.Fragment>
      );
      mi++;
    }
  }

  const hiddenList = config.hiddenSections
    .map(id => sectionMap.get(id))
    .filter(Boolean) as StatSectionData[];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: `${config.sectionGap ?? 16}px` }}>
      {/* Reset & spacing controls in edit mode */}
      {editMode && (
        <div className="flex items-center justify-between flex-wrap gap-3 bg-muted/30 rounded-lg p-2">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <Label className="text-xs whitespace-nowrap">مسافة الكاردات</Label>
              <Slider
                value={[config.cardGap ?? 8]}
                onValueChange={([v]) => persist({ ...config, cardGap: v })}
                min={0} max={24} step={2}
                className="w-24"
              />
              <span className="text-xs text-muted-foreground w-6">{config.cardGap ?? 8}px</span>
            </div>
            <div className="flex items-center gap-2">
              <Label className="text-xs whitespace-nowrap">مسافة الأقسام</Label>
              <Slider
                value={[config.sectionGap ?? 16]}
                onValueChange={([v]) => persist({ ...config, sectionGap: v })}
                min={0} max={40} step={4}
                className="w-24"
              />
              <span className="text-xs text-muted-foreground w-6">{config.sectionGap ?? 16}px</span>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={resetAll} className="text-destructive">
            <RotateCcw className="w-4 h-4 ml-1" />
            إعادة تعيين
          </Button>
        </div>
      )}

      {/* Custom sections manager in edit mode */}
      {editMode && (
        <CustomSectionsManager
          sections={customSections}
          onAdd={addCustomSection}
          onUpdate={updateCustomSection}
          onRemove={removeCustomSection}
        />
      )}

      {/* Hidden sections (restore) */}
      {editMode && hiddenList.length > 0 && (
        <div className="flex flex-wrap gap-2 p-3 bg-muted/50 rounded-xl border border-dashed border-border">
          <span className="text-xs text-muted-foreground self-center">أقسام مخفية:</span>
          {hiddenList.map(s => (
            <Button key={s.id} variant="outline" size="sm" onClick={() => toggleHidden(s.id)} className="h-7 text-xs">
              <Eye className="w-3 h-3 ml-1" />
              {s.title}
            </Button>
          ))}
        </div>
      )}

      {/* Attendance section */}
      {attendanceSection && renderSection(attendanceSection)}

      {/* Middle sections */}
      {middleGrouped}

      {/* Governorates */}
      {govsSection && renderSection(govsSection)}

      {/* Custom sections from database */}
      {customSections.map(cs => {
        const csData: StatSectionData = {
          id: `custom_${cs.id}`,
          title: cs.title,
          icon: Database,
          cards: cs.cards.map(card => ({
            label: card.label,
            value: customLoading ? "..." : (customValues[card.id] ?? "—"),
          })),
        };
        return <React.Fragment key={cs.id}>{renderSection(csData)}</React.Fragment>;
      })}
    </div>
  );
}
