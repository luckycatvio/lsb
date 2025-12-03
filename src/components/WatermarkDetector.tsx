import React, { useState, useCallback, useRef } from 'react';
import { Search, Eye, AlertTriangle, CheckCircle } from 'lucide-react';
import { ImageUploader } from './ImageUploader';
import { LSBWatermark } from '../utils/lsb';
import { useLanguage } from '../contexts/LanguageContext';
import type { DetectionResult } from '../types';

export const WatermarkDetector: React.FC = () => {
  const { t } = useLanguage();
  const [testImage, setTestImage] = useState<string>('');
  const [isDetecting, setIsDetecting] = useState(false);
  const [result, setResult] = useState<DetectionResult | null>(null);
  
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleImageLoad = useCallback((file: File, imageUrl: string) => {
    setTestImage(imageUrl);
    setResult(null);
  }, []);

  const handleClearTest = useCallback(() => {
    setTestImage('');
    setResult(null);
  }, []);

  const detectWatermark = useCallback(async () => {
    if (!testImage) {
      alert(t('message.selectTestImage'));
      return;
    }

    setIsDetecting(true);
    const startTime = Date.now();

    try {
      const canvas = canvasRef.current!;
      const ctx = canvas.getContext('2d')!;
      
      const img = new Image();
      img.onload = () => {
        // 设置画布尺寸
        canvas.width = img.width;
        canvas.height = img.height;
        
        // 绘制图像
        ctx.drawImage(img, 0, 0);
        
        // 获取图像数据
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        
        try {
          // 提取水印
          const extractedMessage = LSBWatermark.extractMessage(imageData);
          const processingTime = Date.now() - startTime;
          
          // 计算置信度（简化版）
          const confidence = extractedMessage.length > 0 ? 0.95 : 0.0;
          
          const detectionResult: DetectionResult = {
            success: true,
            extractedMessage,
            confidence,
            timestamp: new Date(),
            imageInfo: {
              width: canvas.width,
              height: canvas.height,
              fileSize: Math.round(testImage.length * 0.75) // 估算文件大小
            }
          };
          
          setResult(detectionResult);
          
        } catch (error) {
          console.error('水印检测失败:', error);
          
          const detectionResult: DetectionResult = {
            success: false,
            extractedMessage: '',
            confidence: 0,
            timestamp: new Date(),
            imageInfo: {
              width: canvas.width,
              height: canvas.height,
              fileSize: Math.round(testImage.length * 0.75)
            }
          };
          
          setResult(detectionResult);
        }
      };
      
      img.onerror = () => {
        alert(t('message.loadFailed'));
      };
      
      img.src = testImage;
      
    } catch (error) {
      console.error('检测过程中发生错误:', error);
      alert(t('message.detectFailed'));
    } finally {
      setIsDetecting(false);
    }
  }, [testImage]);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
            <Search className="w-6 h-6 text-green-600" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-800">{t('detect.title')}</h2>
            <p className="text-sm text-gray-600">{t('detect.subtitle')}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-700 mb-3">{t('detect.image.title')}</h3>
            <ImageUploader
              onImageLoad={handleImageLoad}
              onClear={handleClearTest}
              currentImage={testImage}
              label={t('detect.image.label')}
              description={t('detect.image.description')}
            />
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-700 mb-3">{t('detect.control.title')}</h3>
            <div className="space-y-4">
              <div className="bg-blue-50 rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <Eye className="w-5 h-5 text-blue-600" />
                  <span className="font-medium text-blue-800">{t('detect.control.info')}</span>
                </div>
                <ul className="text-sm text-blue-700 space-y-1">
                  <li>{t('detect.control.info1')}</li>
                  <li>{t('detect.control.info2')}</li>
                  <li>{t('detect.control.info3')}</li>
                </ul>
              </div>

              <button
                onClick={detectWatermark}
                disabled={!testImage || isDetecting}
                className="w-full bg-green-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center space-x-2"
              >
                {isDetecting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>{t('detect.button.processing')}</span>
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4" />
                    <span>{t('detect.button.detect')}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {result && (
          <div className="mt-8 pt-6 border-t border-gray-200">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">{t('detect.result.title')}</h3>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <h4 className="text-md font-medium text-gray-700 mb-2">{t('detect.result.image')}</h4>
                <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden">
                  <img 
                    src={testImage} 
                    alt="Test Image" 
                    className="w-full h-full object-contain"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className={`p-4 rounded-lg border-2 ${
                  result.success 
                    ? 'border-green-200 bg-green-50' 
                    : 'border-red-200 bg-red-50'
                }`}>
                  <div className="flex items-center space-x-2 mb-2">
                    {result.success ? (
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    ) : (
                      <AlertTriangle className="w-5 h-5 text-red-600" />
                    )}
                    <span className={`font-medium ${
                      result.success ? 'text-green-800' : 'text-red-800'
                    }`}>
                      {result.success ? t('detect.result.found') : t('detect.result.notfound')}
                    </span>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">{t('detect.result.confidence')}:</span>
                      <span className={`text-sm font-medium ${
                        result.confidence > 0.8 ? 'text-green-600' : 
                        result.confidence > 0.5 ? 'text-yellow-600' : 'text-red-600'
                      }`}>
                        {(result.confidence * 100).toFixed(1)}%
                      </span>
                    </div>
                    
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">{t('detect.result.size')}:</span>
                      <span className="text-sm font-medium text-gray-800">
                        {result.imageInfo.width} × {result.imageInfo.height}
                      </span>
                    </div>
                    
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">{t('detect.result.time')}:</span>
                      <span className="text-sm font-medium text-gray-800">
                        {result.timestamp.toLocaleTimeString()}
                      </span>
                    </div>
                  </div>
                </div>

                {result.success && result.extractedMessage && (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h5 className="font-medium text-gray-700 mb-2">{t('detect.result.content')}:</h5>
                    <div className="bg-white p-3 rounded border border-gray-200">
                      <pre className="text-sm text-gray-800 whitespace-pre-wrap break-words">
                        {result.extractedMessage}
                      </pre>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 隐藏的画布用于图像处理 */}
      <canvas ref={canvasRef} style={{ display: 'none' }} />
    </div>
  );
};