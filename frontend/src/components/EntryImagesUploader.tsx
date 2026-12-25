'use client';

import React, { useEffect, useRef, useState } from 'react';
import { api } from '@/lib/api';

interface EntryImagesUploaderProps {
  images: string[];
  onChange: (nextImages: string[]) => void;
}

export default function EntryImagesUploader({
  images,
  onChange,
}: EntryImagesUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [error, setError] = useState('');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    api
      .getUploadStatus()
      .then((res) => setConfigured(res.configured))
      .catch(() => setConfigured(false));
  }, []);

  async function handleFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    setError('');
    setUploading(true);

    try {
      const uploadedUrls: string[] = [];
      for (const file of Array.from(fileList)) {
        const res = await api.uploadImage(file);
        uploadedUrls.push(res.url);
      }
      onChange([...images, ...uploadedUrls]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Gagal mengunggah gambar ke Cloudinary'
      );
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  function handleAddUrl() {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    if (!/^https?:\/\//i.test(trimmed)) {
      setError('URL gambar harus diawali http:// atau https://');
      return;
    }
    setError('');
    onChange([...images, trimmed]);
    setUrlInput('');
  }

  function handleRemove(index: number) {
    onChange(images.filter((_, i) => i !== index));
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-label text-label-md text-dark-on-surface">
          Screenshot Alasan Entry (Cloudinary)
        </span>
        {configured !== null && (
          <span
            className={`px-2 py-0.5 rounded-full font-label text-xs ${
              configured
                ? 'bg-dark-secondary-container text-dark-primary'
                : 'bg-dark-tertiary-container text-dark-on-tertiary-container'
            }`}
          >
            {configured
              ? 'Cloudinary Siap'
              : 'Cloudinary Belum Diisi (Bisa Pakai URL)'}
          </span>
        )}
      </div>

      {/* Dropzone Upload */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={`rounded-md border border-dashed p-5 flex flex-col items-center justify-center gap-2 text-center transition-colors ${
          dragging
            ? 'border-dark-primary bg-dark-secondary-container/20'
            : 'border-dark-outline-variant bg-dark-surface-container-low/60'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          multiple
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
        <span
          className="material-symbols-outlined text-headline-md text-dark-primary"
          aria-hidden="true"
        >
          cloud_upload
        </span>
        <p className="font-body text-body-sm text-dark-on-surface">
          {uploading
            ? 'Mengunggah ke Cloudinary...'
            : 'Tarik & lepas screenshot chart di sini, atau pilih file'}
        </p>
        <p className="font-body text-xs text-dark-on-surface-variant">
          JPG, PNG, WEBP, GIF · Maksimal 5 MB per gambar (bisa lebih dari 1)
        </p>
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="mt-1 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-dark-surface-container-lowest border border-dark-outline-variant text-dark-on-surface hover:bg-dark-surface-container font-label text-label-sm disabled:opacity-60"
        >
          <span className="material-symbols-outlined text-base" aria-hidden="true">
            add_photo_alternate
          </span>
          <span>{uploading ? 'Mengunggah...' : 'Pilih Gambar'}</span>
        </button>
      </div>

      {/* Fallback Paste URL */}
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="url"
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          placeholder="Atau tempel URL gambar chart (https://res.cloudinary.com/...)"
          className="flex-1 rounded border-dark-outline-variant bg-dark-surface-container-lowest text-dark-on-surface font-body text-body-sm focus:border-dark-primary focus:ring-dark-primary"
        />
        <button
          type="button"
          onClick={handleAddUrl}
          className="px-3.5 py-2 rounded bg-dark-surface-container text-dark-on-surface hover:bg-dark-surface-container-high font-label text-label-sm shrink-0"
        >
          Tambah URL
        </button>
      </div>

      {error && (
        <p className="rounded bg-dark-error-container text-dark-on-error-container px-3 py-2 font-body text-body-sm">
          {error}
        </p>
      )}

      {/* Gallery Preview */}
      {images.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 pt-1">
          {images.map((url, idx) => (
            <div
              key={`${url}-${idx}`}
              className="group relative rounded overflow-hidden border border-dark-surface-container-high bg-dark-surface-container-low aspect-video"
            >
              <button
                type="button"
                onClick={() => setPreviewUrl(url)}
                className="w-full h-full block"
                title="Klik untuk perbesar"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={url}
                  alt={`Screenshot alasan entry ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
              <button
                type="button"
                onClick={() => handleRemove(idx)}
                aria-label={`Hapus gambar ${idx + 1}`}
                className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-dark-surface-container-lowest/90 text-dark-error flex items-center justify-center opacity-90 hover:opacity-100"
              >
                <span className="material-symbols-outlined text-sm" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Lightbox Preview */}
      {previewUrl && (
        <div
          className="fixed inset-0 z-50 bg-dark-surface-container-lowest/90 flex items-center justify-center p-4"
          onClick={() => setPreviewUrl(null)}
        >
          <div
            className="relative max-w-5xl max-h-[90vh] w-full flex flex-col items-center gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setPreviewUrl(null)}
              aria-label="Tutup pratinjau"
              className="self-end w-9 h-9 rounded-full bg-dark-surface-container-high text-dark-on-surface flex items-center justify-center"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewUrl}
              alt="Pratinjau screenshot entry"
              className="max-h-[82vh] w-auto rounded-md border border-dark-surface-container-high object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
