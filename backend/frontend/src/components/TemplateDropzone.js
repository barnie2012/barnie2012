import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Box, Button, Stack, Typography } from "@mui/material";
import UploadFileIcon from "@mui/icons-material/UploadFile";
function TemplateDropzone({ onDrop }) {
    const handleDrop = useCallback((acceptedFiles) => {
        if (acceptedFiles.length > 0) {
            onDrop(acceptedFiles[0]);
        }
    }, [onDrop]);
    const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
        onDrop: handleDrop,
        multiple: false,
        accept: {
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"]
        }
    });
    return (_jsxs(Box, { ...getRootProps(), sx: {
            p: 3,
            border: "2px dashed",
            borderColor: isDragActive ? "primary.main" : "grey.400",
            borderRadius: 2,
            textAlign: "center",
            cursor: "pointer",
            backgroundColor: isDragActive ? "action.hover" : "background.paper"
        }, children: [_jsx("input", { ...getInputProps() }), _jsxs(Stack, { spacing: 1, alignItems: "center", children: [_jsx(UploadFileIcon, { fontSize: "large", color: isDragActive ? "primary" : "action" }), _jsx(Typography, { variant: "subtitle1", children: isDragActive ? "Отпустите файл здесь" : "Перетащите .docx файл или нажмите кнопку" }), _jsx(Typography, { variant: "body2", color: "text.secondary", children: "\u041F\u0440\u0438\u043D\u0438\u043C\u0430\u044E\u0442\u0441\u044F \u0442\u043E\u043B\u044C\u043A\u043E \u0444\u0430\u0439\u043B\u044B Microsoft Word (.docx)" }), _jsx(Button, { variant: "contained", onClick: open, startIcon: _jsx(UploadFileIcon, {}), children: "\u0412\u044B\u0431\u0440\u0430\u0442\u044C \u0444\u0430\u0439\u043B" })] })] }));
}
export default TemplateDropzone;
