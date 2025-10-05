import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useCallback, useMemo, useState } from "react";
import { Alert, Box, Button, Container, Grid, LinearProgress, Paper, Snackbar, Stack, Tab, Tabs, Typography } from "@mui/material";
import DownloadIcon from "@mui/icons-material/Download";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import RefreshIcon from "@mui/icons-material/Refresh";
import axios from "axios";
import { clearDebugLogs, fetchDebugLogs } from "./api";
import DebugDrawer from "./components/DebugDrawer";
import JsonEditor from "./components/JsonEditor";
import PreviewPane from "./components/PreviewPane";
import StatsPanel from "./components/StatsPanel";
import TemplateDropzone from "./components/TemplateDropzone";
const API = axios.create({ baseURL: "/api" });
function App() {
    const [templateId, setTemplateId] = useState(null);
    const [jsonText, setJsonText] = useState("{}");
    const [jsonError, setJsonError] = useState(null);
    const [previewData, setPreviewData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState("editor");
    const [toast, setToast] = useState(null);
    const [pdfAvailable, setPdfAvailable] = useState(true);
    const [debugLogs, setDebugLogs] = useState([]);
    const [debugOpen, setDebugOpen] = useState(false);
    const handleTemplateUpload = useCallback(async (file) => {
        const formData = new FormData();
        formData.append("file", file);
        setLoading(true);
        try {
            const response = await API.post("/template", formData, {
                headers: { "Content-Type": "multipart/form-data" }
            });
            setTemplateId(response.data.templateFileId);
            setToast("Шаблон успешно загружен");
        }
        catch (error) {
            console.error(error);
            setToast("Не удалось загрузить шаблон");
        }
        finally {
            setLoading(false);
        }
    }, []);
    const handleJsonChange = useCallback((value) => {
        setJsonText(value);
        setJsonError(null);
    }, []);
    const handleGenerate = useCallback(async () => {
        if (!templateId) {
            setToast("Сначала загрузите шаблон");
            return;
        }
        setLoading(true);
        try {
            const response = await API.post("/preview", {
                templateFileId: templateId,
                jsonText
            });
            setPreviewData(response.data);
            setActiveTab("preview");
            setToast("Превью обновлено");
        }
        catch (error) {
            if (axios.isAxiosError(error)) {
                const detail = error.response?.data?.detail;
                if (detail && typeof detail === "object") {
                    setJsonError(detail.message ?? "Ошибка при обработке JSON");
                }
                else if (typeof detail === "string") {
                    setJsonError(detail);
                }
                else {
                    setJsonError("Ошибка при генерации превью");
                }
            }
            else {
                setJsonError("Ошибка при генерации превью");
            }
            setActiveTab("editor");
        }
        finally {
            setLoading(false);
        }
    }, [jsonText, templateId]);
    const handleDownload = useCallback(async (format) => {
        if (!templateId) {
            setToast("Сначала загрузите шаблон");
            return;
        }
        setLoading(true);
        try {
            const response = await API.post(`/export/${format}`, {
                templateFileId: templateId,
                jsonText
            }, {
                responseType: "blob"
            });
            const blob = new Blob([response.data], {
                type: format === "docx"
                    ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    : "application/pdf"
            });
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = `resume.${format}`;
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
            setToast(`Файл ${format.toUpperCase()} сохранён`);
        }
        catch (error) {
            if (format === "pdf") {
                setPdfAvailable(false);
                setToast("PDF временно недоступен: проверьте docx2pdf");
            }
            else {
                setToast("Не удалось скачать файл");
            }
        }
        finally {
            setLoading(false);
        }
    }, [jsonText, templateId]);
    const handleJsonUpload = useCallback((file) => {
        setLoading(true);
        const reader = new FileReader();
        reader.onload = () => {
            setLoading(false);
            setJsonText(reader.result?.toString() ?? "{}");
        };
        reader.onerror = () => {
            setLoading(false);
            setToast("Не удалось прочитать JSON-файл");
        };
        reader.readAsText(file);
    }, []);
    const previewContent = useMemo(() => {
        if (!previewData) {
            return "";
        }
        return previewData.htmlPreview;
    }, [previewData]);
    const stats = previewData?.stats ?? null;
    const refreshDebugLogs = useCallback(async () => {
        try {
            const response = await fetchDebugLogs();
            const data = Array.isArray(response.data) ? response.data : [];
            setDebugLogs(data);
        }
        catch (error) {
            console.error("Failed to fetch debug logs", error);
        }
    }, []);
    const handleClearDebugLogs = useCallback(async () => {
        try {
            await clearDebugLogs();
            setDebugLogs([]);
            setToast("Логи очищены");
        }
        catch (error) {
            console.error("Failed to clear debug logs", error);
            setToast("Не удалось очистить логи");
        }
    }, []);
    return (_jsxs(Container, { maxWidth: "lg", sx: { py: 4 }, children: [_jsxs(Stack, { spacing: 3, children: [_jsxs(Stack, { direction: "row", justifyContent: "space-between", alignItems: "center", children: [_jsx(Typography, { variant: "h4", children: "Resume Template Renderer" }), _jsxs(Stack, { direction: "row", spacing: 1, children: [_jsx(Button, { variant: "contained", color: "primary", startIcon: _jsx(RefreshIcon, {}), onClick: handleGenerate, disabled: loading || !templateId, children: "\u0421\u0444\u043E\u0440\u043C\u0438\u0440\u043E\u0432\u0430\u0442\u044C" }), _jsx(Button, { variant: "outlined", startIcon: _jsx(DownloadIcon, {}), onClick: () => handleDownload("docx"), disabled: loading || !templateId, children: "\u0421\u043A\u0430\u0447\u0430\u0442\u044C .docx" }), _jsx(Button, { variant: "outlined", startIcon: _jsx(PictureAsPdfIcon, {}), onClick: () => handleDownload("pdf"), disabled: loading || !templateId || !pdfAvailable, children: "\u0421\u043A\u0430\u0447\u0430\u0442\u044C .pdf" }), _jsx(Button, { variant: "outlined", onClick: () => {
                                            void refreshDebugLogs();
                                            setDebugOpen(true);
                                        }, children: "\u041B\u043E\u0433\u0438" }), _jsx(Button, { variant: "outlined", color: "warning", onClick: handleClearDebugLogs, children: "\u041E\u0447\u0438\u0441\u0442\u0438\u0442\u044C \u043B\u043E\u0433\u0438" })] })] }), _jsx(TemplateDropzone, { onDrop: handleTemplateUpload }), templateId && _jsxs(Alert, { severity: "success", children: ["\u0417\u0430\u0433\u0440\u0443\u0436\u0435\u043D \u0448\u0430\u0431\u043B\u043E\u043D: ", templateId] }), _jsxs(Paper, { variant: "outlined", children: [_jsxs(Tabs, { value: activeTab, onChange: (_, value) => setActiveTab(value), indicatorColor: "primary", textColor: "primary", children: [_jsx(Tab, { value: "editor", label: "JSON" }), _jsx(Tab, { value: "preview", label: "\u041F\u0440\u0435\u0432\u044C\u044E" }), _jsx(Tab, { value: "stats", label: "\u0421\u0442\u0430\u0442\u0438\u0441\u0442\u0438\u043A\u0430" })] }), activeTab === "editor" && (_jsx(Box, { sx: { p: 2 }, children: _jsx(JsonEditor, { value: jsonText, onChange: handleJsonChange, onUpload: handleJsonUpload, error: jsonError }) })), activeTab === "preview" && (_jsx(PreviewPane, { html: previewContent, unresolved: previewData?.unresolvedPlaceholders ?? [] })), activeTab === "stats" && (_jsx(StatsPanel, { stats: stats, unresolved: previewData?.unresolvedPlaceholders ?? [] }))] }), _jsxs(Paper, { variant: "outlined", sx: { p: 2 }, children: [_jsx(Typography, { variant: "h6", gutterBottom: true, children: "\u0411\u044B\u0441\u0442\u0440\u044B\u0439 \u0441\u0442\u0430\u0440\u0442" }), _jsxs(Grid, { container: true, spacing: 2, children: [_jsxs(Grid, { item: true, xs: 12, md: 4, children: [_jsx(Typography, { variant: "subtitle1", children: "1. \u0417\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u0435 \u0448\u0430\u0431\u043B\u043E\u043D" }), _jsx(Typography, { variant: "body2", children: "\u041F\u0435\u0440\u0435\u0442\u0430\u0449\u0438\u0442\u0435 \u0438\u043B\u0438 \u0432\u044B\u0431\u0435\u0440\u0438\u0442\u0435 .docx-\u0444\u0430\u0439\u043B \u0441 \u043F\u043B\u0435\u0439\u0441\u0445\u043E\u043B\u0434\u0435\u0440\u0430\u043C\u0438 Mustache." })] }), _jsxs(Grid, { item: true, xs: 12, md: 4, children: [_jsx(Typography, { variant: "subtitle1", children: "2. \u0412\u0441\u0442\u0430\u0432\u044C\u0442\u0435 JSON" }), _jsx(Typography, { variant: "body2", children: "\u0412\u0432\u0435\u0434\u0438\u0442\u0435 \u0434\u0430\u043D\u043D\u044B\u0435 \u0432\u0440\u0443\u0447\u043D\u0443\u044E \u0438\u043B\u0438 \u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u0435 .json-\u0444\u0430\u0439\u043B, \u0437\u0430\u0442\u0435\u043C \u043D\u0430\u0436\u043C\u0438\u0442\u0435 \u00AB\u0421\u0444\u043E\u0440\u043C\u0438\u0440\u043E\u0432\u0430\u0442\u044C\u00BB." })] }), _jsxs(Grid, { item: true, xs: 12, md: 4, children: [_jsx(Typography, { variant: "subtitle1", children: "3. \u041F\u0440\u043E\u0441\u043C\u043E\u0442\u0440\u0438\u0442\u0435 \u0438 \u0441\u043A\u0430\u0447\u0430\u0439\u0442\u0435" }), _jsx(Typography, { variant: "body2", children: "\u041E\u0437\u043D\u0430\u043A\u043E\u043C\u044C\u0442\u0435\u0441\u044C \u0441 HTML-\u043F\u0440\u0435\u0432\u044C\u044E, \u0441\u0442\u0430\u0442\u0438\u0441\u0442\u0438\u043A\u043E\u0439 \u0438 \u0441\u043A\u0430\u0447\u0430\u0439\u0442\u0435 \u0440\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442 \u0432 .docx \u0438\u043B\u0438 .pdf." })] })] })] })] }), _jsx(Snackbar, { open: Boolean(toast), autoHideDuration: 4000, onClose: () => setToast(null), anchorOrigin: { vertical: "bottom", horizontal: "right" }, children: _jsx(Alert, { severity: "info", onClose: () => setToast(null), children: toast }) }), loading && _jsx(LinearProgress, { sx: { position: "fixed", top: 0, left: 0, right: 0 } }), _jsx(DebugDrawer, { open: debugOpen, onClose: () => setDebugOpen(false), logs: debugLogs })] }));
}
export default App;
