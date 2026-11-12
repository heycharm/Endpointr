import { Box, Card, CardContent, Grid, Typography } from "@mui/material";

const stats = [
  { title: "Total API Requests", value: "128" },
  { title: "Tests Executed", value: "342" },
  { title: "Success Rate", value: "96.4%" },
  { title: "Issues Detected", value: "12" },
];

export default function Dashboard() {
  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4">Overview</Typography>

        <Typography color="text.secondary" sx={{ mt: 1 }}>
          Monitor your APIs, test executions and AI-powered insights.
        </Typography>
      </Box>

      <Grid container spacing={2}>
        {stats.map((stat) => (
          <Grid key={stat.title} size={{ xs: 12, sm: 6, lg: 3 }}>
            <Card>
              <CardContent>
                <Typography
                  color="text.secondary"
                  sx={{ fontSize: 13, fontWeight: 600 }}
                >
                  {stat.title}
                </Typography>

                <Typography variant="h4" sx={{ mt: 2 }}>
                  {stat.value}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={2} sx={{ mt: 1 }}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Card sx={{ minHeight: 280 }}>
            <CardContent>
              <Typography sx={{ fontSize: 12, fontWeight: 600 }}>
                API Activity
              </Typography>
              <Typography color="text.secondary" variant="body2" sx={{ mt: 2 }}>
                API activity analytics will appear here.
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Card sx={{ minHeight: 280 }}>
            <CardContent>
              <Typography sx={{ fontSize: 12, fontWeight: 600 }}>
                Recent AI Insights
              </Typography>
              <Typography color="text.secondary" variant="body2" sx={{ mt: 2 }}>
                AI-generated findings will appear here.
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
