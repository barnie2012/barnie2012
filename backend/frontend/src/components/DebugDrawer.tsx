import {
  Box,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Typography
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

type LogEntry = {
  timestamp?: string;
  source?: string;
  action?: string;
  detail?: Record<string, unknown>;
};

interface DebugDrawerProps {
  open: boolean;
  onClose: () => void;
  logs: LogEntry[];
}

const DebugDrawer = ({ open, onClose, logs }: DebugDrawerProps) => {
  return (
    <Drawer anchor="right" open={open} onClose={onClose} keepMounted>
      <Box sx={{ width: 360, display: "flex", flexDirection: "column", height: "100%" }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            p: 2
          }}
        >
          <Typography variant="h6">Debug Logs</Typography>
          <IconButton onClick={onClose} size="small">
            <CloseIcon />
          </IconButton>
        </Box>
        <Divider />
        <List sx={{ flexGrow: 1, overflowY: "auto" }}>
          {logs.length === 0 ? (
            <ListItem>
              <ListItemText primary="Логи пусты" />
            </ListItem>
          ) : (
            logs
              .slice()
              .reverse()
              .map((entry, index) => (
                <ListItem key={index} alignItems="flex-start">
                  <ListItemText
                    primary={`${entry.timestamp ?? ""} • ${entry.source ?? ""} • ${entry.action ?? ""}`}
                    secondary={JSON.stringify(entry.detail ?? {}, null, 2)}
                    primaryTypographyProps={{ variant: "subtitle2" }}
                    secondaryTypographyProps={{ component: "pre", fontSize: 12 }}
                  />
                </ListItem>
              ))
          )}
        </List>
      </Box>
    </Drawer>
  );
};

export default DebugDrawer;

