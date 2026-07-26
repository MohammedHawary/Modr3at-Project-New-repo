import { useSoldiers } from "@/contexts/SoldiersContext";

export const usePhaseSoldiers = () => {
  const { soldiers } = useSoldiers();
  return soldiers;
};
