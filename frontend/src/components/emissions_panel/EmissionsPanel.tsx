import {
  Box,
  List,
  ListItem,
  ListItemText,
  Typography
} from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { fetchEmissions } from "../../api/api";

export function EmissionsPanel() {

  const { data, isLoading, error } = useQuery({
    queryKey: ["emissions"],
    queryFn: fetchEmissions,
  });

  const emissions = data?.features || [];

  if (isLoading) {
    return (
      <Box
        sx={{
          width: 300,
          height: "calc(100% - 2rem)",
          backgroundColor: "white",
          boxShadow: "2px 0 8px rgba(0, 0, 0, 0.1)",
          padding: 2,
          margin: 2,
          borderRadius: 2,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Typography>Loading emissions...</Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Box
        sx={{
          width: 300,
          height: "calc(100% - 2rem)",
          backgroundColor: "white",
          boxShadow: "2px 0 8px rgba(0, 0, 0, 0.1)",
          padding: 2,
          margin: 2,
          borderRadius: 2,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Typography color="error">Error: {error.message}</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ flexGrow: 1, overflowY: "auto", padding: 2 }}>
      <Typography variant="h6" sx={{ marginBottom: 2 }}>
        Emissions Data
      </Typography>

      {emissions.length === 0 ? (
        <Typography>No emissions found</Typography>
      ) : (
        <List sx={{ padding: 0 }}>
          {emissions.slice(0, 10).map((emission) => (
            <ListItem
              key={emission.properties.id}
              sx={{
                padding: 1.5,
                marginBottom: 1,
                backgroundColor: "#f5f5f5",
                borderRadius: 1,
                "&:hover": {
                  backgroundColor: "#e8e8e8",
                  cursor: "pointer",
                },
              }}
            >
              <ListItemText
                primary={
                  <Typography sx={{ fontWeight: "bold", fontSize: "0.875rem" }}>
                    {emission.properties.name}
                  </Typography>
                }
                secondary={
                  <Typography sx={{ fontSize: "0.75rem" }}>
                    ID: {emission.properties.id}
                    <br />
                    Coords: [{emission.geometry.coordinates[0].toFixed(4)},{" "}
                    {emission.geometry.coordinates[1].toFixed(4)}]
                  </Typography>
                }
              />
            </ListItem>
          ))}
        </List>
      )}
    </Box>
  );
}
