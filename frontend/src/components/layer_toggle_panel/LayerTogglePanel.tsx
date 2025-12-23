import { Box, Typography, ToggleButtonGroup, ToggleButton } from '@mui/material'
import type { MapType } from '../../types/types'

interface LayerTogglePanelProps {
  mapType: MapType
  onMapTypeChange: (mapType: MapType) => void
}

const mapTypes: MapType[] = ['MapLibre', 'OpenLayers', 'Deck.gl']

export function LayerTogglePanel({ mapType, onMapTypeChange }: LayerTogglePanelProps) {
  const handleChange = (_event: React.MouseEvent<HTMLElement>, newMapType: MapType | null) => {
    if (newMapType !== null) {
      onMapTypeChange(newMapType)
    }
  }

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
          <ToggleButton key={type} value={type} sx={{ textTransform: 'none' }}>
            {type}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>

      <Typography variant="body2" color="text.secondary">
        Select a map library to compare performance and features
      </Typography>
    </Box>
  )
}
