import SocialOverview from "@/components/SocialOverview";

type SocialStatsTabProps = {
  unitFilterId?: string | null;
};

const SocialStatsTab = ({ unitFilterId }: SocialStatsTabProps) => {
  return <SocialOverview unitFilterId={unitFilterId} />;
};

export default SocialStatsTab;
