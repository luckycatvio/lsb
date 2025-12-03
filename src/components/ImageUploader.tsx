import React, { useCallback, useState } from 'react';
import { Upload, X, Image as ImageIcon, FileCheck } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface ImageUploaderProps {
  onImageLoad: (file: File, imageUrl: string) => void;
  accept?: string;
  label?: string;
  description?: string;
  currentImage?: string;
  onClear?: () => void;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  onImageLoad,
  accept = "image/*",
  label,
  description,
  currentImage,
  onClear
}) => {
  const { t } = useLanguage();
  const [isDragOver, setIsDragOver] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleFileSelect = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert(t('message.invalidImage'));
      return;
    }

    setIsLoading(true);
    try {
      const imageUrl = URL.createObjectURL(file);
      onImageLoad(file, imageUrl);
    } catch (error) {
      console.error('图像加载失败:', error);
      alert(t('message.loadFailed'));
    } finally {
      setIsLoading(false);
    }
  }, [onImageLoad]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  }, [handleFileSelect]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleFileInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileSelect(files[0]);
    }
  }, [handleFileSelect]);

  const handleClear = useCallback(() => {
    if (onClear) {
      onClear();
    }
  }, [onClear]);

  if (currentImage) {
    return (
      <div className="relative bg-white rounded-lg border-2 border-gray-200 p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <FileCheck className="w-5 h-5 text-green-600" />
            <span className="text-sm font-medium text-gray-700">{t('uploader.loaded')}</span>
          </div>
          <button
            onClick={handleClear}
            className="p-1 text-gray-400 hover:text-red-500 transition-colors rounded-full hover:bg-red-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="aspect-video bg-gray-50 rounded-lg overflow-hidden">
          <img 
            src={currentImage} 
            alt="Uploaded" 
            className="w-full h-full object-contain"
          />
        </div>
      </div>
    );
  }

  return (
    <div
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      className={`
        relative border-2 border-dashed rounded-lg p-8 text-center transition-all duration-200
        ${isDragOver 
          ? 'border-blue-400 bg-blue-50' 
          : 'border-gray-300 hover:border-gray-400 bg-gray-50 hover:bg-gray-100'
        }
        ${isLoading ? 'opacity-50 pointer-events-none' : ''}
      `}
    >
      <input
        type="file"
        accept={accept}
        onChange={handleFileInputChange}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        disabled={isLoading}
      />
      
      <div className="flex flex-col items-center space-y-4">
        <div className={`
          w-16 h-16 rounded-full flex items-center justify-center transition-colors
          ${isDragOver ? 'bg-blue-100' : 'bg-gray-200'}
        `}>
          {isLoading ? (
            <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          ) : (
            <Upload className={`w-8 h-8 ${isDragOver ? 'text-blue-600' : 'text-gray-500'}`} />
          )}
        </div>
        
        <div>
          <h3 className="text-lg font-semibold text-gray-700 mb-1">{label || t('embed.original.label')}</h3>
          <p className="text-sm text-gray-500">{description || t('embed.original.description')}</p>
          <p className="text-xs text-gray-400 mt-2">
            {t('uploader.drag')}
          </p>
        </div>
      </div>
    </div>
  );
};