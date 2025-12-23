import { Box } from '@mui/material'
import { SidePanel } from './components/side_panel/SidePanel'
import { Map } from './components/map/Map'
import './App.css'
import type { MapType } from './types/types'
import { useState } from 'react'

function App() {
  const [mapType, setMapType] = useState<MapType>('MapLibre')

  return (
    <Box sx={{ width: '100vw', height: '100vh', overflow: 'hidden', position: 'relative' }}>
      {/* Background */}
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backgroundColor: 'orange',
          zIndex: 0,
        }}
      >
        <Map mapType={mapType} />
      </Box>

      {/* Foreground */}
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          zIndex: 1,
          display: 'flex',
          pointerEvents: 'none',
        }}
      >
        <SidePanel mapType={mapType} onMapTypeChange={setMapType} />
      </Box>
    </Box>
  )
}

export default App
