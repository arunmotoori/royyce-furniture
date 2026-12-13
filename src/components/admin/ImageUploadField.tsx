import React, { useRef, useState } from 'react';
import { Loader2, Trash2, Upload } from 'lucide-react';
import { uploadShowroomImage } from '../../lib/mediaUpload';
import { SmartImage } from '../SmartImage';

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder?: string;
  required?: boolean;
  helperText?: string;
}

export function ImageUploadField({
  label,
  value,
  onChange,
  folder = 'products',
  required = false,
  helperText,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const url = await uploadShowroomImage(file, folder);
      onChange(url);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold uppercase tracking-wider text-[#151719]">
        {label} {required && <span className="text-red-700">*</span>}
      </label>

      <div className="flex flex-col sm:flex-row gap-3 items-start">
        <div className="w-28 h-20 bg-[#151719] border border-[#151719]/15 shrink-0 overflow-hidden">
          {value ? (
            <SmartImage src={value} alt={label} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[11px] text-[#F2EEE5]/50">
              No Image
            </div>
          )}
        </div>

        <div className="flex-1 w-full space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => void handleFile(e)}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-2 px-3.5 py-2 bg-[#151719] text-[#F2EEE5] text-xs font-semibold uppercase tracking-wider hover:bg-[#B89B54] hover:text-[#101113] transition-colors disabled:opacity-60 cursor-pointer"
            >
              {uploading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Upload className="w-3.5 h-3.5" />
              )}
              <span>{uploading ? 'Uploading...' : 'Upload Photo'}</span>
            </button>

            {value && (
              <button
                type="button"
                onClick={() => onChange('')}
                className="inline-flex items-center gap-1.5 px-3 py-2 border border-red-300 text-red-700 text-xs font-semibold uppercase tracking-wider hover:bg-red-50 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remove</span>
              </button>
            )}
          </div>

          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Or paste an image URL (/assets/... or https://...)"
            className="w-full px-3 py-2 text-xs bg-[#F2EEE5]/50 border border-[#151719]/15 text-[#151719] focus:outline-none focus:border-[#B89B54]"
          />

          {helperText && <p className="text-[11px] text-[#383A3D]/70">{helperText}</p>}
          {error && <p className="text-xs text-red-700">{error}</p>}
        </div>
      </div>
    </div>
  );
}
