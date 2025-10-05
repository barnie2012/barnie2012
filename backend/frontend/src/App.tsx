import { useCallback, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Container,
  Grid,
  LinearProgress,
  Paper,
  Snackbar,
  Stack,
  Tab,
  Tabs,
  Typography
} from "@mui/material";
import DownloadIcon from "@mui/icons-material/Download";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import RefreshIcon from "@mui/icons-material/Refresh";
import axios from "axios";

import { clearDebugLogs, fetchDebugLogs, type DebugLogEntry } from "./api";
import DebugDrawer from "./components/DebugDrawer";
import JsonEditor from "./components/JsonEditor";
import PreviewPane from "./components/PreviewPane";
import StatsPanel from "./components/StatsPanel";
import TemplateDropzone from "./components/TemplateDropzone";

type TabKey = "editor" | "preview" | "stats";

interface Stats {
  total: number;
  replaced: number;
  skipped: number;
}

interface PreviewResponse {
  htmlPreview: string;
  stats: Stats;
  unresolvedPlaceholders: string[];
}

type LogEntry = {
  timestamp?: string;
  source?: string;
  action?: string;
  detail?: Record<string, unknown>;
};

const API = axios.create({ baseURL: "/api" });

function App() {
  const [templateId, setTemplateId] = useState<string | null>(null);
  const [jsonText, setJsonText] = useState<string>("{}");
  const [jsonError, setJsonError] = useState<string | null>(null);
  const [previewData, setPreviewData] = useState<PreviewResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<TabKey>("editor");
  const [toast, setToast] = useState<string | null>(null);
  const [pdfAvailable, setPdfAvailable] = useState<boolean>(true);
  const [debugLogs, setDebugLogs] = useState<DebugLogEntry[]>([]);
  const [debugOpen, setDebugOpen] = useState<boolean>(false);

  const handleTemplateUpload = useCallback(async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    setLoading(true);
    try {
      const response = await API.post<{ templateFileId: string }>("/template", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      setTemplateId(response.data.templateFileId);
      setToast("Шаблон успешно загружен");
    } catch (error) {
      console.error(error);
      setToast("Не удалось загрузить шаблон");
    } finally {
      setLoading(false);
    }
  }, []);

  const handleJsonChange = useCallback((value: string) => {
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
      const response = await API.post<PreviewResponse>("/preview", {
        templateFileId: templateId,
        jsonText
      });
      setPreviewData(response.data);
      setActiveTab("preview");
      setToast("Превью обновлено");
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const detail = error.response?.data?.detail;
        if (detail && typeof detail === "object") {
          setJsonError((detail as { message?: string }).message ?? "Ошибка при обработке JSON");
        } else if (typeof detail === "string") {
          setJsonError(detail);
        } else {
          setJsonError("Ошибка при генерации превью");
        }
      } else {
        setJsonError("Ошибка при генерации превью");
      }
      setActiveTab("editor");
    } finally {
      setLoading(false);
    }
  }, [jsonText, templateId]);

  const handleDownload = useCallback(
    async (format: "docx" | "pdf") => {
      if (!templateId) {
        setToast("Сначала загрузите шаблон");
        return;
      }

      setLoading(true);
      try {
        const response = await API.post(
          `/export/${format}`,
          {
            templateFileId: templateId,
            jsonText
          },
          {
            responseType: "blob"
          }
        );

        const blob = new Blob([response.data as BlobPart], {
          type:
            format === "docx"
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
      } catch (error) {
        if (format === "pdf") {
          setPdfAvailable(false);
          setToast("PDF временно недоступен: проверьте docx2pdf");
        } else {
          setToast("Не удалось скачать файл");
        }
      } finally {
        setLoading(false);
      }
    },
    [jsonText, templateId]
  );

  const handleJsonUpload = useCallback((file: File) => {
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

  const previewContent = useMemo<string>(() => {
    if (!previewData) {
      return "";
    }
    return previewData.htmlPreview;
  }, [previewData]);

  const stats = previewData?.stats ?? null;

  const refreshDebugLogs = useCallback(async () => {
    try {
      const response = await fetchDebugLogs();
      const data = Array.isArray(response.data) ? (response.data as LogEntry[]) : [];
      setDebugLogs(data);
    } catch (error) {
      console.error("Failed to fetch debug logs", error);
    }
  }, []);

  const handleClearDebugLogs = useCallback(async () => {
    try {
      await clearDebugLogs();
      setDebugLogs([]);
      setToast("Логи очищены");
    } catch (error) {
      console.error("Failed to clear debug logs", error);
      setToast("Не удалось очистить логи");
    }
  }, []);

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Stack spacing={3}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography variant="h4">Resume Template Renderer</Typography>
          <Stack direction="row" spacing={1}>
            <Button
              variant="contained"
              color="primary"
              startIcon={<RefreshIcon />}
              onClick={handleGenerate}
              disabled={loading || !templateId}
            >
              Сформировать
            </Button>
            <Button
              variant="outlined"
              startIcon={<DownloadIcon />}
              onClick={() => handleDownload("docx")}
              disabled={loading || !templateId}
            >
              Скачать .docx
            </Button>
            <Button
              variant="outlined"
              startIcon={<PictureAsPdfIcon />}
              onClick={() => handleDownload("pdf")}
              disabled={loading || !templateId || !pdfAvailable}
            >
              Скачать .pdf
            </Button>
            <Button
              variant="outlined"
              onClick={() => {
                void refreshDebugLogs();
                setDebugOpen(true);
              }}
            >
              Логи
            </Button>
            <Button variant="outlined" color="warning" onClick={handleClearDebugLogs}>
              Очистить логи
            </Button>
          </Stack>
        </Stack>

        <TemplateDropzone onDrop={handleTemplateUpload} />

        {templateId && <Alert severity="success">Загружен шаблон: {templateId}</Alert>}

        <Paper variant="outlined">
          <Tabs
            value={activeTab}
            onChange={(_, value) => setActiveTab(value as TabKey)}
            indicatorColor="primary"
            textColor="primary"
          >
            <Tab value="editor" label="JSON" />
            <Tab value="preview" label="Превью" />
            <Tab value="stats" label="Статистика" />
          </Tabs>

          {activeTab === "editor" && (
            <Box sx={{ p: 2 }}>
              <JsonEditor
                value={jsonText}
                onChange={handleJsonChange}
                onUpload={handleJsonUpload}
                error={jsonError}
              />
            </Box>
          )}

          {activeTab === "preview" && (
            <PreviewPane html={previewContent} unresolved={previewData?.unresolvedPlaceholders ?? []} />
          )}

          {activeTab === "stats" && (
            <StatsPanel stats={stats} unresolved={previewData?.unresolvedPlaceholders ?? []} />
          )}
        </Paper>

        <Paper variant="outlined" sx={{ p: 2 }}>
          <Typography variant="h6" gutterBottom>
            Быстрый старт
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} md={4}>
              <Typography variant="subtitle1">1. Загрузите шаблон</Typography>
              <Typography variant="body2">
                Перетащите или выберите .docx-файл с плейсхолдерами Mustache.
              </Typography>
            </Grid>
            <Grid item xs={12} md={4}>
              <Typography variant="subtitle1">2. Вставьте JSON</Typography>
              <Typography variant="body2">
                Введите данные вручную или загрузите .json-файл, затем нажмите «Сформировать».
              </Typography>
            </Grid>
            <Grid item xs={12} md={4}>
              <Typography variant="subtitle1">3. Просмотрите и скачайте</Typography>
              <Typography variant="body2">
                Ознакомьтесь с HTML-превью, статистикой и скачайте результат в .docx или .pdf.
              </Typography>
            </Grid>
          </Grid>
        </Paper>
      </Stack>

      <Snackbar
        open={Boolean(toast)}
        autoHideDuration={4000}
        onClose={() => setToast(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert severity="info" onClose={() => setToast(null)}>
          {toast}
        </Alert>
      </Snackbar>

      {loading && <LinearProgress sx={{ position: "fixed", top: 0, left: 0, right: 0 }} />}

      <DebugDrawer open={debugOpen} onClose={() => setDebugOpen(false)} logs={debugLogs} />
    </Container>
  );
}

export default App;

