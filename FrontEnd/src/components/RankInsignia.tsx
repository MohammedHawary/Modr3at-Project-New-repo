import { EGYPTIAN_RANKS } from "@/contexts/SiteContentContext";
import eagleSaladin from "@/assets/eagle-saladin.png";
import starSaladin from "@/assets/star-saladin.png";
import swordsSaladin from "@/assets/swords-saladin.png";

/** Always-gold tone for all Egyptian rank insignia (eagle/swords/stars). */
const GOLD_CLASS = "text-[#d4a017]";

/** Golden 5-point star — official Egyptian military rank insignia (image asset). */
const SharpStar = ({ className = "w-4 h-4" }: { className?: string }) => (
  <img
    src={starSaladin}
    alt="نجمة"
    loading="lazy"
    width={64}
    height={64}
    className={`${className} object-contain drop-shadow-sm`}
    draggable={false}
  />
);

/**
 * Egyptian Eagle of Saladin — official heraldic emblem (golden image asset).
 */
export const EagleIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <img
    src={eagleSaladin}
    alt="نسر صلاح الدين"
    loading="lazy"
    width={64}
    height={64}
    className={`${className} object-contain drop-shadow-sm`}
    draggable={false}
  />
);

/**
 * Crossed Swords — golden heraldic insignia for general-officer ranks (image asset).
 */
export const CrossedSwordsIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <img
    src={swordsSaladin}
    alt="السيوف المتقاطعة"
    loading="lazy"
    width={64}
    height={64}
    className={`${className} object-contain drop-shadow-sm`}
    draggable={false}
  />
);

interface RankBadgeProps {
  rank?: string;
  className?: string;
  iconSize?: string;
  /** @deprecated use iconSize — kept for backwards compatibility */
  starSize?: string;
}

/**
 * Egyptian Military Rank Badge — golden insignia (eagle of Saladin + crossed swords + stars)
 * matching the official Egyptian Armed Forces shoulder boards.
 */
export const RankBadge = ({ rank, className = "", iconSize, starSize }: RankBadgeProps) => {
  const size = iconSize || starSize || "w-4 h-4";
  const rankInfo = EGYPTIAN_RANKS.find((r) => r.value === rank);
  if (!rankInfo) {
    return <div className={`inline-flex items-center gap-1.5 rounded-full font-heading font-bold ${className}`}>{rank}</div>;
  }

  return (
    <div className={`inline-flex items-center gap-1.5 rounded-full font-heading font-bold ${className}`}>
      {rankInfo.swords && <CrossedSwordsIcon className={size} />}
      {rankInfo.eagle && <EagleIcon className={size} />}
      {rankInfo.stars > 0 && Array.from({ length: rankInfo.stars }).map((_, i) => (
        <SharpStar key={i} className={size} />
      ))}
      <span className="mr-1">{rankInfo.label}</span>
    </div>
  );
};

/** Compact insignia-only display (no label) — golden, no surrounding text. */
export const RankInsignia = ({ rank, iconSize = "w-3.5 h-3.5" }: { rank?: string; iconSize?: string }) => {
  const rankInfo = EGYPTIAN_RANKS.find((r) => r.value === rank);
  if (!rankInfo) return null;
  return (
    <span className="inline-flex items-center gap-1">
      {rankInfo.swords && <CrossedSwordsIcon className={iconSize} />}
      {rankInfo.eagle && <EagleIcon className={iconSize} />}
      {rankInfo.stars > 0 && Array.from({ length: rankInfo.stars }).map((_, i) => (
        <SharpStar key={i} className={iconSize} />
      ))}
    </span>
  );
};
