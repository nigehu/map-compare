import { useState } from "react";
import { Box, Tabs, Tab } from "@mui/material";
import { EmissionsPanel } from "../emissions_panel/EmissionsPanel";
import { LayerTogglePanel } from "../layer_toggle_panel/LayerTogglePanel";
import type { MapType } from "../../types/types";

interface SidePanelProps {
  mapType: MapType;
  onMapTypeChange: (type: MapType) => void;
  showEmissions: boolean;
  onEmissionsToggle: (show: boolean) => void;
  showObservations: boolean;
  onObservationsToggle: (show: boolean) => void;
}

export function SidePanel({
  mapType,
  onMapTypeChange,
  showEmissions,
  onEmissionsToggle,
  showObservations,
  onObservationsToggle,
}: SidePanelProps) {
  const [tabValue, setTabValue] = useState(0);

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  return (
    <Box
      sx={{
        width: 300,
        height: "calc(100% - 2rem)",
        backgroundColor: "white",
        boxShadow: "2px 0 8px rgba(0, 0, 0, 0.1)",
        margin: 2,
        borderRadius: 2,
        display: "flex",
        flexDirection: "column",
        pointerEvents: "auto",
      }}
    >
      <Tabs
        value={tabValue}
        onChange={handleTabChange}
        sx={{ borderBottom: 1, borderColor: "divider" }}
      >
        <Tab label="Info" />
        <Tab label="List" />
      </Tabs>

      <Box sx={{ flexGrow: 1, overflowY: "auto" }}>
        {tabValue === 0 && (
          <LayerTogglePanel
            mapType={mapType}
            onMapTypeChange={onMapTypeChange}
            showEmissions={showEmissions}
            onEmissionsToggle={onEmissionsToggle}
            showObservations={showObservations}
            onObservationsToggle={onObservationsToggle}
          />
        )}
        {tabValue === 1 && <EmissionsPanel />}
      </Box>
    </Box>
  );
}
