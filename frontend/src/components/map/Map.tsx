import { useEffect, useRef } from "react";
import { Box } from "@mui/material";
import "maplibre-gl/dist/maplibre-gl.css";
import { useQuery } from "@tanstack/react-query";
import { fetchEmissions, fetchObservations } from "../../api/api";
import { MapLibreAdaptor } from "../../utils/map_libre";
import type { MapAdaptor } from "../../utils/map_adaptor";
import type { MapType } from "../../types/types";
import { OpenLayersAdaptor } from "../../utils/open_layers";
import { DeckGLMap } from "../../utils/deck_gl";

interface LocalProps {
  mapType: MapType;
  showEmissions: boolean;
  showObservations: boolean;
}

export function Map({ mapType, showEmissions, showObservations }: LocalProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<MapAdaptor | null>(null);

  const { data: emissionsData } = useQuery({
    queryKey: ["emissions"],
    queryFn: fetchEmissions,
  });

  const { data: observationsData } = useQuery({
    queryKey: ["observations"],
    queryFn: fetchObservations,
  });

  useEffect(() => {
    if (map.current || !mapContainer.current) return;

    console.log("Initializing map...");

    if (mapType === "MapLibre") {
      map.current = new MapLibreAdaptor(mapContainer.current);
      map.current.initialize();
    } else if (mapType === "OpenLayers") {
      map.current = new OpenLayersAdaptor(mapContainer.current);
      map.current.initialize();
    } else if (mapType === "Deck.gl") {
      map.current = new DeckGLMap(mapContainer.current);
      map.current.initialize();
    } else {
      console.error(`Unsupported map type: ${mapType}`);
    }

    return () => {
      console.log("Cleaning up map...");
      map.current?.remove();
      map.current = null;
    };
  }, [mapType]);

  useEffect(() => {
    if (!map.current || !emissionsData) return;
    if (!showEmissions) {
      console.log("Removing emissions layer from map...");
      map.current.removeEmissionsLayer();
    } else {
      console.log("Updating emissions layer on map...");
      map.current.addEmissionsLayer(emissionsData);
    }
  }, [showEmissions, emissionsData, mapType]);

  useEffect(() => {
    if (!map.current || !observationsData) return;
    if (!showObservations) {
      console.log("Removing observations layer from map...");
      map.current.removeObservationsLayer();
    } else {
      console.log("Updating observations layer on map...");
      map.current.addObservationsLayer(observationsData);
    }
  }, [showObservations, observationsData, mapType]);

  return (
    <Box
      ref={mapContainer}
      sx={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
      }}
    />
  );
}
