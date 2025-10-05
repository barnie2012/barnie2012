import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Box, Divider, Drawer, IconButton, List, ListItem, ListItemText, Typography } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
const DebugDrawer = ({ open, onClose, logs }) => {
    return (_jsx(Drawer, { anchor: "right", open: open, onClose: onClose, keepMounted: true, children: _jsxs(Box, { sx: { width: 360, display: "flex", flexDirection: "column", height: "100%" }, children: [_jsxs(Box, { sx: {
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        p: 2
                    }, children: [_jsx(Typography, { variant: "h6", children: "Debug Logs" }), _jsx(IconButton, { onClick: onClose, size: "small", children: _jsx(CloseIcon, {}) })] }), _jsx(Divider, {}), _jsx(List, { sx: { flexGrow: 1, overflowY: "auto" }, children: logs.length === 0 ? (_jsx(ListItem, { children: _jsx(ListItemText, { primary: "\u041B\u043E\u0433\u0438 \u043F\u0443\u0441\u0442\u044B" }) })) : (logs
                        .slice()
                        .reverse()
                        .map((entry, index) => (_jsx(ListItem, { alignItems: "flex-start", children: _jsx(ListItemText, { primary: `${entry.timestamp ?? ""} • ${entry.source ?? ""} • ${entry.action ?? ""}`, secondary: JSON.stringify(entry.detail ?? {}, null, 2), primaryTypographyProps: { variant: "subtitle2" }, secondaryTypographyProps: { component: "pre", fontSize: 12 } }) }, index)))) })] }) }));
};
export default DebugDrawer;
