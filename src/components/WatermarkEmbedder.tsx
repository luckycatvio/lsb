import React, { useState, useCallback, useRef } from 'react';
import { Shield, Download, Zap, BarChart3 } from 'lucide-react';
import { ImageUploader } from './ImageUploader';
import { LSBWatermark } from '../utils/lsb';
import { useLanguage } from '../contexts/LanguageContext';
import type { ImageData as CustomImageData, WatermarkResult } from '../types';

export const WatermarkEmbedder: React.FC = () => {
  const { t } = useLanguage();
  const [originalImage, setOriginalImage] = useState<string>('');
  const [watermarkedImage, setWatermarkedImage] = useState<string>('');
  const [message, setMessage] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<WatermarkResult | null>(null);
  const [qualityMetrics, setQualityMetrics] = useState<{
    mse: number;
    psnr: number;
    ssim: number;
  } | null>(null);
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const originalCanvasRef = useRef<HTMLCanvasElement>(null);

  const handleImageLoad = useCallback((file: File, imageUrl: string) => {
    setOriginalImage(imageUrl);
    setWatermarkedImage('');
    setResult(null);
    setQualityMetrics(null);
  }, []);

  const handleClearOriginal = useCallback(() => {
    setOriginalImage('');
    setWatermarkedImage('');
    setResult(null);
    setQualityMetrics(null);
  }, []);

  const embedWatermark = useCallback(async () => {
    if (!originalImage || !message.trim()) {
      alert(t('message.selectImage'));
      return;
    }

    setIsProcessing(true);
    const startTime = Date.now();

    try {
      const canvas = canvasRef.current!;
      const originalCanvas = originalCanvasRef.current!;
      const ctx = canvas.getContext('2d')!;
      const originalCtx = originalCanvas.getContext('2d')!;
      
      const img = new Image();
      img.onload = () => {
        // 设置画布尺寸
        canvas.width = img.width;
        canvas.height = img.height;
        originalCanvas.width = img.width;
        originalCanvas.height = img.height;
        
        // 绘制原始图像
        ctx.drawImage(img, 0, 0);
        originalCtx.drawImage(img, 0, 0);
        
        // 获取图像数据
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const originalImageData = originalCtx.getImageData(0, 0, originalCanvas.width, originalCanvas.height);
        
        try {
          // 嵌入水印
          const watermarkedData = LSBWatermark.embedMessage(imageData, message.trim());
          
          // 更新画布
          ctx.putImageData(watermarkedData, 0, 0);
          
          // 生成结果图像URL
          const watermarkedUrl = canvas.toDataURL('image/png');
          setWatermarkedImage(watermarkedUrl);
          
          // 计算质量指标
          const metrics = LSBWatermark.calculateQualityMetrics(originalImageData, watermarkedData);
          setQualityMetrics(metrics);
          
          // 保存结果
          const processingTime = Date.now() - startTime;
          const newResult: WatermarkResult = {
            originalImage,
            watermarkedImage: watermarkedUrl,
            message: message.trim(),
            timestamp: new Date(),
            fileSize: Math.round(watermarkedUrl.length * 0.75), // 估算文件大小
            dimensions: {
              width: canvas.width,
              height: canvas.height
            }
          };
          setResult(newResult);
          
        } catch (error) {
          console.error('水印嵌入失败:', error);
          alert(error instanceof Error ? error.message : t('message.processFailed'));
        }
      };
      
      img.onerror = () => {
        alert(t('message.loadFailed'));
      };
      
      img.src = originalImage;
      
    } catch (error) {
      console.error('处理过程中发生错误:', error);
      alert(t('message.processFailed'));
    } finally {
      setIsProcessing(false);
    }
  }, [originalImage, message]);

  const downloadWatermarkedImage = useCallback(() => {
    if (!watermarkedImage) return;
    
    const link = document.createElement('a');
    link.href = watermarkedImage;
    link.download = `watermarked_${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [watermarkedImage]);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
            <Shield className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-800">{t('embed.title')}</h2>
            <p className="text-sm text-gray-600">{t('embed.subtitle')}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-700 mb-3">{t('embed.original.title')}</h3>
            <ImageUploader
              onImageLoad={handleImageLoad}
              onClear={handleClearOriginal}
              currentImage={originalImage}
              label={t('embed.original.label')}
              description={t('embed.original.description')}
            />
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-700 mb-3">{t('embed.watermark.title')}</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('embed.watermark.label')}
                </label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={t('embed.watermark.placeholder')}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  rows={4}
                  maxLength={1000}
                />
                <div className="text-xs text-gray-500 mt-1">
                  {message.length}/1000 {t('embed.watermark.characters')}
                </div>
              </div>

              <button
                onClick={embedWatermark}
                disabled={!originalImage || !message.trim() || isProcessing}
                className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center space-x-2"
              >
                {isProcessing ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>{t('embed.button.processing')}</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4" />
                    <span>{t('embed.button.embed')}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {watermarkedImage && (
          <div className="mt-8 pt-6 border-t border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-700">{t('embed.result.title')}</h3>
              <button
                onClick={downloadWatermarkedImage}
                className="bg-green-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-700 transition-colors flex items-center space-x-2"
              >
                <Download className="w-4 h-4" />
                <span>{t('embed.result.download')}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <h4 className="text-md font-medium text-gray-700 mb-2">{t('embed.result.original')}</h4>
                <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden">
                  <img 
                    src={originalImage} 
                    alt="Original" 
                    className="w-full h-full object-contain"
                  />
                </div>
              </div>

              <div>
                <h4 className="text-md font-medium text-gray-700 mb-2">{t('embed.result.watermarked')}</h4>
                <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden">
                  <img 
                    src={watermarkedImage} 
                    alt="Watermarked" 
                    className="w-full h-full object-contain"
                  />
                </div>
              </div>
            </div>

            {qualityMetrics && (
              <div className="mt-6 bg-gray-50 rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-3">
                  <BarChart3 className="w-5 h-5 text-gray-600" />
                  <h4 className="text-md font-medium text-gray-700">{t('embed.quality.title')}</h4>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">
                      {qualityMetrics.psnr === Infinity ? '∞' : qualityMetrics.psnr.toFixed(2)}
                    </div>
                    <div className="text-sm text-gray-600">PSNR (dB)</div>
                    <div className="text-xs text-gray-500">{t('embed.quality.psnr')}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">
                      {qualityMetrics.ssim.toFixed(4)}
                    </div>
                    <div className="text-sm text-gray-600">SSIM</div>
                    <div className="text-xs text-gray-500">{t('embed.quality.ssim')}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600">
                      {qualityMetrics.mse.toFixed(2)}
                    </div>
                    <div className="text-sm text-gray-600">MSE</div>
                    <div className="text-xs text-gray-500">{t('embed.quality.mse')}</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 隐藏的画布用于图像处理 */}
      <canvas ref={canvasRef} style={{ display: 'none' }} />
      <canvas ref={originalCanvasRef} style={{ display: 'none' }} />
    </div>
  );
};