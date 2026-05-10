import { useState, useCallback } from "react";
import { useDropzone, type FileRejection } from "react-dropzone";
import { cn } from "@/lib/utils";
import { Upload, File, X, CheckCircle, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";

interface FilePreview {
  file: File;
  preview?: string;
  progress: number;
  uploaded: boolean;
  error?: string;
}

interface FileUploadProps {
  onFilesChange?: (files: File[]) => void;
  accept?: Record<string, string[]>;
  maxFiles?: number;
  maxSize?: number;
  multiple?: boolean;
  className?: string;
}

export function FileUpload({
  onFilesChange,
  accept,
  maxFiles = 5,
  maxSize = 5 * 1024 * 1024,
  multiple = true,
  className,
}: FileUploadProps) {
  const [files, setFiles] = useState<FilePreview[]>([]);

  const onDrop = useCallback(
    (acceptedFiles: File[], rejectedFiles: FileRejection[]) => {
      const newFiles = acceptedFiles.map((file) => ({
        file,
        preview: file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined,
        progress: 0,
        uploaded: false,
      }));

      const updated = [...files, ...newFiles].slice(0, maxFiles);
      setFiles(updated);
      onFilesChange?.(updated.map((f) => f.file));

      if (rejectedFiles.length > 0) {
        const errors = rejectedFiles.map((r) => ({
          file: r.file,
          progress: 0,
          uploaded: false,
          error: r.errors[0]?.message || "Arquivo inválido",
        }));
        setFiles((prev) => [...prev, ...errors].slice(0, maxFiles));
      }
    },
    [files, maxFiles, onFilesChange],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept,
    maxFiles,
    maxSize,
    multiple,
  });

  function removeFile(index: number) {
    const updated = files.filter((_, i) => i !== index);
    setFiles(updated);
    onFilesChange?.(updated.map((f) => f.file));
  }

  function formatSize(bytes: number) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  return (
    <div className={cn("w-full", className)}>
      <div
        {...getRootProps()}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 transition-colors",
          isDragActive
            ? "border-primary-500 bg-primary-50 dark:bg-primary-900/20"
            : "border-gray-300 bg-gray-50 hover:border-gray-400 dark:border-gray-600 dark:bg-gray-800 dark:hover:border-gray-500",
        )}
      >
        <input {...getInputProps()} />
        <Upload className={cn("mb-3 h-10 w-10", isDragActive ? "text-primary-500" : "text-gray-400")} />
        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
          {isDragActive ? "Solte os arquivos aqui" : "Arraste arquivos ou clique para selecionar"}
        </p>
        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
          Max {maxFiles} arquivo(s), até {formatSize(maxSize)} cada
        </p>
      </div>

      {files.length > 0 && (
        <ul className="mt-4 space-y-2">
          {files.map((fileObj, idx) => (
            <motion.li
              key={`${fileObj.file.name}-${idx}`}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-3 dark:border-gray-700 dark:bg-gray-800"
            >
              {fileObj.preview ? (
                <img src={fileObj.preview} alt="" className="h-10 w-10 rounded-lg object-cover" />
              ) : (
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-700">
                  <File className="h-5 w-5 text-gray-400" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-gray-900 dark:text-gray-100">
                  {fileObj.file.name}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {formatSize(fileObj.file.size)}
                  {fileObj.error && <span className="ml-2 text-red-500">{fileObj.error}</span>}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {fileObj.uploaded ? (
                  <CheckCircle className="h-5 w-5 text-green-500" />
                ) : fileObj.error ? (
                  <AlertCircle className="h-5 w-5 text-red-500" />
                ) : null}
                <button
                  onClick={() => removeFile(idx)}
                  className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700 dark:hover:text-gray-300"
                  aria-label={`Remover ${fileObj.file.name}`}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </motion.li>
          ))}
        </ul>
      )}
    </div>
  );
}
