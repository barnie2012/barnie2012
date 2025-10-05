import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Box, Divider, List, ListItem, ListItemIcon, ListItemText, Typography } from "@mui/material";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
function PreviewPane({ html, unresolved = [] }) {
    return (_jsxs(Box, { sx: { p: 2 }, children: [_jsx(Typography, { variant: "h6", gutterBottom: true, children: "HTML-\u043F\u0440\u0435\u0432\u044C\u044E" }), _jsx(Box, { sx: {
                    border: "1px solid",
                    borderColor: "grey.300",
                    borderRadius: 2,
                    p: 2,
                    minHeight: 320,
                    backgroundColor: "background.paper",
                    overflow: "auto"
                }, dangerouslySetInnerHTML: { __html: html } }), _jsx(Divider, { sx: { my: 2 } }), _jsx(Typography, { variant: "subtitle1", gutterBottom: true, children: "\u041D\u0435\u0440\u0430\u0437\u0440\u0435\u0448\u0451\u043D\u043D\u044B\u0435 \u043F\u043B\u0435\u0439\u0441\u0445\u043E\u043B\u0434\u0435\u0440\u044B" }), unresolved.length === 0 ? (_jsx(Typography, { variant: "body2", color: "text.secondary", children: "\u0412\u0441\u0435 \u043F\u043B\u0435\u0439\u0441\u0445\u043E\u043B\u0434\u0435\u0440\u044B \u0443\u0441\u043F\u0435\u0448\u043D\u043E \u043E\u0431\u0440\u0430\u0431\u043E\u0442\u0430\u043D\u044B." })) : (_jsx(List, { dense: true, children: unresolved.map((item) => (_jsxs(ListItem, { children: [_jsx(ListItemIcon, { children: _jsx(ErrorOutlineIcon, { color: "warning" }) }), _jsx(ListItemText, { primary: item })] }, item))) }))] }));
}
export default PreviewPane;
