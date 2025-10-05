import { ChangeEvent, useCallback, useMemo } from "react";
import {
  Alert,
  Box,
  Button,
  Stack,
  TextField,
  Typography
} from "@mui/material";
import UploadFileIcon from "@mui/icons-material/UploadFile";

interface JsonEditorProps {
  value: string;
  onChange: (value: string) => void;
  onUpload: (file: File) => void;
  error?: string | null;
}

function JsonEditor({ value, onChange, onUpload, error }: JsonEditorProps) {
  const handleFileChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (file) {
        onUpload(file);
      }
    },
    [onUpload]
  );

  const helperText = useMemo(() => {
    if (!error) {
      return "";
    }
    return error;
  }, [error]);

  return (
    <Stack spacing={2}>
      <Stack direction="row" spacing={2} alignItems="center" justifyContent="space-between">
        <Typography variant="h6">Данные в формате JSON</Typography>
        <Button component="label" variant="outlined" startIcon={<UploadFileIcon />}>
          Загрузить JSON
          <input type="file" hidden accept="application/json" onChange={handleFileChange} />
        </Button>
      </Stack>

      <TextField
        minRows={20}
        multiline
        value={value}
        onChange={(event) => onChange(event.target.value)}
        error={Boolean(error)}
        helperText={helperText}
        placeholder="{\n  \"FullName\": \"Иван Иванов\"\n}"
        fullWidth
        InputProps={{
          sx: {
            fontFamily: "'Fira Code', monospace",
            fontSize: 14
          }
        }}
      />

      <Box>
        <Typography variant="body2" color="text.secondary">
          Эти данные будут подставлены в шаблон. Если ключ отсутствует или значение пустое, содержимое в документе останется без изменений.
        </Typography>
      </Box>

      {error && <Alert severity="error">{error}</Alert>}
    </Stack>
  );
}

export default JsonEditor;


