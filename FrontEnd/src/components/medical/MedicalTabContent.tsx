import MedicalAllTab from "./MedicalAllTab";
import MedicalBloodTab from "./MedicalBloodTab";
import MedicalDismissalsTab from "./MedicalDismissalsTab";
import MedicalEmergencyTab from "./MedicalEmergencyTab";
import MedicalExternalTab from "./MedicalExternalTab";
import MedicalInternalTab from "./MedicalInternalTab";
import MedicalSerumTab from "./MedicalSerumTab";
import MedicalSettingsTab from "./MedicalSettingsTab";
import MedicalStatsTab from "./MedicalStatsTab";

const MedicalTabContent = (props: any) => {
  switch (props.activeClinic) {
    case "stats":
      return <MedicalStatsTab {...props} />;
    case "all":
      return <MedicalAllTab {...props} />;
    case "settings":
      return <MedicalSettingsTab {...props} />;
    case "serum":
      return <MedicalSerumTab {...props} />;
    case "blood":
      return <MedicalBloodTab {...props} />;
    case "داخلية":
      return <MedicalInternalTab {...props} />;
    case "خارجية":
      return <MedicalExternalTab {...props} />;
    case "طوارئ":
      return <MedicalEmergencyTab {...props} />;
    case "لجنة عليا":
      return <MedicalDismissalsTab {...props} />;
    default:
      return null;
  }
};

export default MedicalTabContent;
