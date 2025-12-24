import {
  Box,
  Typography,
  ToggleButtonGroup,
  ToggleButton,
  Stack,
} from "@mui/material";
import type { MapType } from "../../types/types";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";

interface LayerTogglePanelProps {
  mapType: MapType;
  onMapTypeChange: (mapType: MapType) => void;
  showEmissions: boolean;
  onEmissionsToggle: (show: boolean) => void;
  showObservations: boolean;
  onObservationsToggle: (show: boolean) => void;
}

const mapTypes: MapType[] = ["MapLibre", "OpenLayers", "Deck.gl"];

export function LayerTogglePanel({
  mapType,
  onMapTypeChange,
  showEmissions,
  onEmissionsToggle,
  showObservations,
  onObservationsToggle,
}: LayerTogglePanelProps) {
  const handleChange = (
    _event: React.MouseEvent<HTMLElement>,
    newMapType: MapType | null
  ) => {
    if (newMapType !== null) {
      onMapTypeChange(newMapType);
    }
  };

  const handleEmissionsToggle = () => {
    onEmissionsToggle(!showEmissions);
  };
  const handleObservationsToggle = () => {
    onObservationsToggle(!showObservations);
  };

  return (
    <Box sx={{ padding: 2 }}>
      <Typography variant="h6" sx={{ marginBottom: 2 }}>
        Map Library
      </Typography>

      <ToggleButtonGroup
        value={mapType}
        exclusive
        onChange={handleChange}
        orientation="vertical"
        fullWidth
        sx={{ marginBottom: 2 }}
      >
        {mapTypes.map((type) => (
          <ToggleButton key={type} value={type} sx={{ textTransform: "none" }}>
            {type}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>

      <Typography variant="body2" color="text.secondary">
        Select a map library to compare performance and features
      </Typography>

      <Stack spacing={1} sx={{ marginTop: 3, marginBottom: 1 }}>
        <Typography variant="h6" sx={{ marginTop: 3, marginBottom: 2 }}>
          Layers
        </Typography>
        <ToggleButton
          value="check"
          selected={showEmissions}
          onChange={handleEmissionsToggle}
        >
          {showEmissions ? <VisibilityIcon /> : <VisibilityOffIcon />}{" "}
          <Typography variant="body2" sx={{ marginLeft: 1 }}>
            Emissions
          </Typography>
        </ToggleButton>
        <ToggleButton
          value="check"
          selected={showObservations}
          onChange={handleObservationsToggle}
        >
          {showObservations ? <VisibilityIcon /> : <VisibilityOffIcon />}{" "}
          <Typography variant="body2" sx={{ marginLeft: 1 }}>
            Observations
          </Typography>
        </ToggleButton>
      </Stack>
    </Box>
  );
}
