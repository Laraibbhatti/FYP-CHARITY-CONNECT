import { Typography, Box } from "@mui/material";

export default function OriginalStory({ story }) {
  if (!story) {
    return (
      <Box>
        <Typography>Loading story...</Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h6" fontWeight={700}>
        {story.title}
      </Typography>

      <Typography sx={{ mt: 2 }}>
        {story.description}
      </Typography>
    </Box>
  );
}
