import React, { createContext, useContext, useState, ReactNode } from 'react';

export type Language = 'zh' | 'en';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

interface LanguageProviderProps {
  children: ReactNode;
}

export const LanguageProvider: React.FC<LanguageProviderProps> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('en');

  const translations = {
    zh: {
      // Header
      'header.title': 'LSB水印系统',
      'header.subtitle': '企业级图像隐写术解决方案',
      'header.status.online': '在线运行',
      'header.status.local': '本地处理',

      // Navigation
      'nav.embed': '水印嵌入',
      'nav.detect': '水印检测',

      // Watermark Embedder
      'embed.title': '水印嵌入',
      'embed.subtitle': '使用LSB算法将隐形水印嵌入图像',
      'embed.original.title': '原始图像',
      'embed.original.label': '选择图像文件',
      'embed.original.description': '建议使用PNG或BMP格式以获得最佳效果',
      'embed.watermark.title': '水印信息',
      'embed.watermark.label': '水印内容',
      'embed.watermark.placeholder': '输入要嵌入的水印信息...',
      'embed.watermark.characters': '字符',
      'embed.button.embed': '嵌入水印',
      'embed.button.processing': '处理中...',
      'embed.result.title': '处理结果',
      'embed.result.original': '原始图像',
      'embed.result.watermarked': '水印图像',
      'embed.result.download': '下载水印图像',
      'embed.quality.title': '图像质量分析',
      'embed.quality.psnr': '峰值信噪比',
      'embed.quality.ssim': '结构相似性',
      'embed.quality.mse': '均方误差',

      // Watermark Detector
      'detect.title': '水印检测',
      'detect.subtitle': '检测并提取图像中的隐形水印信息',
      'detect.image.title': '待检测图像',
      'detect.image.label': '选择图像文件',
      'detect.image.description': '上传可能包含水印的图像',
      'detect.control.title': '检测控制',
      'detect.control.info': '检测说明',
      'detect.control.info1': '• 系统将自动分析图像的LSB位',
      'detect.control.info2': '• 提取可能存在的隐藏信息',
      'detect.control.info3': '• 显示检测置信度和详细结果',
      'detect.button.detect': '开始检测',
      'detect.button.processing': '检测中...',
      'detect.result.title': '检测结果',
      'detect.result.image': '检测图像',
      'detect.result.found': '检测到水印',
      'detect.result.notfound': '未检测到水印',
      'detect.result.confidence': '置信度',
      'detect.result.size': '图像尺寸',
      'detect.result.time': '检测时间',
      'detect.result.content': '提取的水印内容',

      // Image Uploader
      'uploader.loaded': '图片已加载',
      'uploader.drag': '拖拽文件到此处或点击选择文件',

      // Footer
      'footer.description': '基于最低有效位(LSB)算法的专业图像隐写术解决方案，为企业提供安全可靠的数字水印服务。',
      'footer.features': '技术特性',
      'footer.feature1': '• 无损水印嵌入技术',
      'footer.feature2': '• 高精度检测算法',
      'footer.feature3': '• 本地化处理保护隐私',
      'footer.feature4': '• 企业级安全标准',
      'footer.formats': '支持格式',
      'footer.format1': '• PNG (推荐)',
      'footer.format2': '• BMP (无损)',
      'footer.format3': '• JPG (有损压缩)',
      'footer.format4': '• WebP (现代格式)',
      'footer.copyright': '© 2025 LSB水印系统. 保留所有权利.',
      'footer.slogan': '专业 • 安全 • 可靠',

      // Messages
      'message.selectImage': '请上传图片并输入水印信息',
      'message.selectTestImage': '请上传要检测的图片',
      'message.invalidImage': '请选择有效的图像文件',
      'message.loadFailed': '图像加载失败，请重试',
      'message.processFailed': '处理失败，请重试',
      'message.detectFailed': '检测失败，请重试'
    },
    en: {
      // Header
      'header.title': 'LSB Watermark System',
      'header.subtitle': 'Enterprise-grade Image Steganography Solution',
      'header.status.online': 'Online',
      'header.status.local': 'Local Processing',

      // Navigation
      'nav.embed': 'Embed Watermark',
      'nav.detect': 'Detect Watermark',

      // Watermark Embedder
      'embed.title': 'Watermark Embedding',
      'embed.subtitle': 'Embed invisible watermarks into images using LSB algorithm',
      'embed.original.title': 'Original Image',
      'embed.original.label': 'Select Image File',
      'embed.original.description': 'PNG or BMP format recommended for best results',
      'embed.watermark.title': 'Watermark Information',
      'embed.watermark.label': 'Watermark Content',
      'embed.watermark.placeholder': 'Enter watermark message to embed...',
      'embed.watermark.characters': 'characters',
      'embed.button.embed': 'Embed Watermark',
      'embed.button.processing': 'Processing...',
      'embed.result.title': 'Processing Results',
      'embed.result.original': 'Original Image',
      'embed.result.watermarked': 'Watermarked Image',
      'embed.result.download': 'Download Watermarked Image',
      'embed.quality.title': 'Image Quality Analysis',
      'embed.quality.psnr': 'Peak Signal-to-Noise Ratio',
      'embed.quality.ssim': 'Structural Similarity',
      'embed.quality.mse': 'Mean Squared Error',

      // Watermark Detector
      'detect.title': 'Watermark Detection',
      'detect.subtitle': 'Detect and extract hidden watermark information from images',
      'detect.image.title': 'Test Image',
      'detect.image.label': 'Select Image File',
      'detect.image.description': 'Upload image that may contain watermarks',
      'detect.control.title': 'Detection Control',
      'detect.control.info': 'Detection Information',
      'detect.control.info1': '• System will automatically analyze LSB bits',
      'detect.control.info2': '• Extract possible hidden information',
      'detect.control.info3': '• Display confidence level and detailed results',
      'detect.button.detect': 'Start Detection',
      'detect.button.processing': 'Detecting...',
      'detect.result.title': 'Detection Results',
      'detect.result.image': 'Test Image',
      'detect.result.found': 'Watermark Detected',
      'detect.result.notfound': 'No Watermark Found',
      'detect.result.confidence': 'Confidence',
      'detect.result.size': 'Image Size',
      'detect.result.time': 'Detection Time',
      'detect.result.content': 'Extracted Watermark Content',

      // Image Uploader
      'uploader.loaded': 'Image Loaded',
      'uploader.drag': 'Drag files here or click to select files',

      // Footer
      'footer.description': 'Professional image steganography solution based on Least Significant Bit (LSB) algorithm, providing secure and reliable digital watermarking services for enterprises.',
      'footer.features': 'Technical Features',
      'footer.feature1': '• Lossless watermark embedding',
      'footer.feature2': '• High-precision detection algorithm',
      'footer.feature3': '• Local processing for privacy protection',
      'footer.feature4': '• Enterprise-grade security standards',
      'footer.formats': 'Supported Formats',
      'footer.format1': '• PNG (Recommended)',
      'footer.format2': '• BMP (Lossless)',
      'footer.format3': '• JPG (Lossy compression)',
      'footer.format4': '• WebP (Modern format)',
      'footer.copyright': '© 2025 LSB Watermark System. All rights reserved.',
      'footer.slogan': 'Professional • Secure • Reliable',

      // Messages
      'message.selectImage': 'Please upload an image and enter watermark information',
      'message.selectTestImage': 'Please upload an image to detect',
      'message.invalidImage': 'Please select a valid image file',
      'message.loadFailed': 'Image loading failed, please try again',
      'message.processFailed': 'Processing failed, please try again',
      'message.detectFailed': 'Detection failed, please try again'
    }
  };

  const t = (key: string): string => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};