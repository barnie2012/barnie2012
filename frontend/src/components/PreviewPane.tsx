import { Box, Divider, List, ListItem, ListItemIcon, ListItemText, Typography } from "@mui/material";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";

interface PreviewPaneProps {
  html: string;
  unresolved?: string[];
}

function PreviewPane({ html, unresolved = [] }: PreviewPaneProps) {
  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h6" gutterBottom>
        HTML-превью
      </Typography>
      <Box
        sx={{
          border: "1px solid",
          borderColor: "grey.300",
          borderRadius: 2,
          p: 2,
          minHeight: 320,
          backgroundColor: "background.paper",
          overflow: "auto"
        }}
        dangerouslySetInnerHTML={{ __html: html }}
      />

      <Divider sx={{ my: 2 }} />

      <Typography variant="subtitle1" gutterBottom>
        Неразрешённые плейсхолдеры
      </Typography>
      {unresolved.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          Все плейсхолдеры успешно обработаны.
        </Typography>
      ) : (
        <List dense>
          {unresolved.map((item) => (
            <ListItem key={item}>
              <ListItemIcon>
                <ErrorOutlineIcon color="warning" />
              </ListItemIcon>
              <ListItemText primary={item} />
            </ListItem>
          ))}
        </List>
      )}
    </Box>
  );
}

export default PreviewPane;


