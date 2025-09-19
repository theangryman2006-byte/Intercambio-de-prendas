
import React, { useCallback, useRef } from 'react';
import { UploadIcon, PhotoIcon } from './Icons';

interface ImageUploaderProps {
  id: string;
  title: string;
  onImageUpload: (file: File, previewUrl: string) => void;
  imagePreview: string | null;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ id, title, onImageUpload, imagePreview }) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const previewUrl = URL.createObjectURL(file);
      onImageUpload(file, previewUrl);
    }
  }, [onImageUpload]);

  const handleDrop = useCallback((event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    event.stopPropagation();
    const file = event.dataTransfer.files?.[0];
    if (file) {
      const previewUrl = URL.createObjectURL(file);
      onImageUpload(file, previewUrl);
    }
  }, [onImageUpload]);

  const handleDragOver = useCallback((event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    event.stopPropagation();
  }, []);

  return (
    <div className="w-full">
      <h2 className="text-xl font-semibold mb-2 text-center">{title}</h2>
      <label
        htmlFor={id}
        className={`relative aspect-video w-full flex flex-col items-center justify-center bg-white/5 backdrop-blur-sm border-2 border-dashed border-white/20 rounded-xl cursor-pointer hover:border-purple-400 transition-colors duration-300 overflow-hidden group`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
      >
        {imagePreview ? (
          <img src={imagePreview} alt="Preview" className="w-full h-full object-contain" />
        ) : (
          <div className="text-center text-gray-400 p-4">
            <UploadIcon className="w-12 h-12 mx-auto mb-2 transition-transform duration-300 group-hover:scale-110" />
            <p className="font-semibold">Click to upload or drag & drop</p>
            <p className="text-sm">PNG, JPG, or WEBP</p>
          </div>
        )}
        <input
          ref={inputRef}
          id={id}
          type="file"
          accept="image/png, image/jpeg, image/webp"
          className="sr-only"
          onChange={handleFileChange}
        />
      </label>
    </div>
  );
};
