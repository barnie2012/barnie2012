import { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Box, Button, Stack, Typography } from "@mui/material";
import UploadFileIcon from "@mui/icons-material/UploadFile";

interface TemplateDropzoneProps {
  onDrop: (file: File) => void;
}

function TemplateDropzone({ onDrop }: TemplateDropzoneProps) {
  const handleDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        onDrop(acceptedFiles[0]);
      }
    },
    [onDrop]
  );

  const {
    getRootProps,
    getInputProps,
    isDragActive,
    open: openFileDialog
  } = useDropzone({
    onDrop: handleDrop,
    multiple: false,
    accept: { "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"] }
  });

  return (
    <Box
      {...getRootProps()}
      sx={{
        p: 3,
        border: "2px dashed",
        borderColor: isDragActive ? "primary.main" : "grey.400",
        borderRadius: 2,
        textAlign: "center",
        cursor: "pointer",
        backgroundColor: isDragActive ? "action.hover" : "background.paper"
      }}
    >
      <input {...getInputProps()} />
      <Stack spacing={1} alignItems="center">
        <UploadFileIcon fontSize="large" color={isDragActive ? "primary" : "action"} />
        <Typography variant="subtitle1">
          {isDragActive ? "Отпустите файл здесь" : "Перетащите .docx файл или нажмите кнопку"}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Принимаются только файлы Microsoft Word (.docx)
        </Typography>
        <Button variant="contained" onClick={openFileDialog} startIcon={<UploadFileIcon />}>
          Выбрать файл
        </Button>
      </Stack>
    </Box>
  );
}

export default TemplateDropzone;

