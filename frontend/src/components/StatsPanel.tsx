import { Box, Card, CardContent, Chip, Grid2, Typography } from "@mui/material";

interface StatsPanelProps {
  stats?: {
    total: number;
    replaced: number;
    skipped: number;
  } | null;
  unresolved: string[];
}

function StatsPanel({ stats, unresolved }: StatsPanelProps) {
  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h6" gutterBottom>
        Статистика подстановки
      </Typography>
      <Grid2 container spacing={2}>
        <Grid2 size={{ xs: 12, md: 4 }}>
          <Card variant="outlined">
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Всего плейсхолдеров
              </Typography>
              <Typography variant="h4">{stats?.total ?? 0}</Typography>
            </CardContent>
          </Card>
        </Grid2>
        <Grid2 size={{ xs: 12, md: 4 }}>
          <Card variant="outlined">
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Заменено
              </Typography>
              <Typography variant="h4" color="success.main">
                {stats?.replaced ?? 0}
              </Typography>
            </CardContent>
          </Card>
        </Grid2>
        <Grid2 size={{ xs: 12, md: 4 }}>
          <Card variant="outlined">
            <CardContent>
              <Typography color="text.secondary" gutterBottom>
                Пропущено
              </Typography>
              <Typography variant="h4" color="warning.main">
                {stats?.skipped ?? 0}
              </Typography>
            </CardContent>
          </Card>
        </Grid2>
      </Grid2>

      <Box sx={{ mt: 3 }}>
        <Typography variant="subtitle1" gutterBottom>
          Неразрешённые плейсхолдеры
        </Typography>
        {unresolved.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            Все плейсхолдеры обработаны.
          </Typography>
        ) : (
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
            {unresolved.map((item) => (
              <Chip key={item} label={item} color="warning" variant="outlined" />
            ))}
          </Box>
        )}
      </Box>
    </Box>
  );
}

export default StatsPanel;


