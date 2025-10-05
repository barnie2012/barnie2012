import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useCallback, useMemo } from "react";
import { Alert, Box, Button, Stack, TextField, Typography } from "@mui/material";
import UploadFileIcon from "@mui/icons-material/UploadFile";
function JsonEditor({ value, onChange, onUpload, error }) {
    const handleFileChange = useCallback((event) => {
        const file = event.target.files?.[0];
        if (file) {
            onUpload(file);
        }
    }, [onUpload]);
    const helperText = useMemo(() => {
        if (!error) {
            return "";
        }
        return error;
    }, [error]);
    return (_jsxs(Stack, { spacing: 2, children: [_jsxs(Stack, { direction: "row", spacing: 2, alignItems: "center", justifyContent: "space-between", children: [_jsx(Typography, { variant: "h6", children: "\u0414\u0430\u043D\u043D\u044B\u0435 \u0432 \u0444\u043E\u0440\u043C\u0430\u0442\u0435 JSON" }), _jsxs(Button, { component: "label", variant: "outlined", startIcon: _jsx(UploadFileIcon, {}), children: ["\u0417\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044C JSON", _jsx("input", { type: "file", hidden: true, accept: "application/json", onChange: handleFileChange })] })] }), _jsx(TextField, { minRows: 20, multiline: true, value: value, onChange: (event) => onChange(event.target.value), error: Boolean(error), helperText: helperText, placeholder: '{\n  "FullName": "Иван Иванов"\n}', fullWidth: true, InputProps: {
                    sx: {
                        fontFamily: "'Fira Code', monospace",
                        fontSize: 14
                    }
                } }), _jsx(Box, { children: _jsx(Typography, { variant: "body2", color: "text.secondary", children: "\u042D\u0442\u0438 \u0434\u0430\u043D\u043D\u044B\u0435 \u0431\u0443\u0434\u0443\u0442 \u043F\u043E\u0434\u0441\u0442\u0430\u0432\u043B\u0435\u043D\u044B \u0432 \u0448\u0430\u0431\u043B\u043E\u043D. \u0415\u0441\u043B\u0438 \u043A\u043B\u044E\u0447 \u043E\u0442\u0441\u0443\u0442\u0441\u0442\u0432\u0443\u0435\u0442 \u0438\u043B\u0438 \u0437\u043D\u0430\u0447\u0435\u043D\u0438\u0435 \u043F\u0443\u0441\u0442\u043E\u0435, \u0441\u043E\u0434\u0435\u0440\u0436\u0438\u043C\u043E\u0435 \u0432 \u0434\u043E\u043A\u0443\u043C\u0435\u043D\u0442\u0435 \u043E\u0441\u0442\u0430\u043D\u0435\u0442\u0441\u044F \u0431\u0435\u0437 \u0438\u0437\u043C\u0435\u043D\u0435\u043D\u0438\u0439." }) }), error && _jsx(Alert, { severity: "error", children: error })] }));
}
export default JsonEditor;
