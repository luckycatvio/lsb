/**
 * LSB (Least Significant Bit) 算法实现
 * 用于图像隐写术中的水印嵌入和提取
 */

export class LSBWatermark {
  private static readonly DELIMITER = '###END###';
  private static readonly HEADER_LENGTH = 32; // 用于存储消息长度的位数

  /**
   * 将文本消息嵌入到图像中
   */
  static embedMessage(imageData: ImageData, message: string): ImageData {
    const data = imageData.data;
    const messageWithDelimiter = message + this.DELIMITER;
    const messageBinary = this.stringToBinary(messageWithDelimiter);
    const messageLength = messageBinary.length;

    // 检查图像是否有足够空间存储消息
    const availableSpace = (data.length / 4) * 3; // RGB通道，跳过Alpha
    if (messageLength + this.HEADER_LENGTH > availableSpace) {
      throw new Error('图像空间不足，无法嵌入完整消息');
    }

    // 首先嵌入消息长度信息
    const lengthBinary = messageLength.toString(2).padStart(this.HEADER_LENGTH, '0');
    let bitIndex = 0;

    // 嵌入长度信息
    for (let i = 0; i < this.HEADER_LENGTH; i++) {
      const pixelIndex = Math.floor(bitIndex / 3) * 4 + (bitIndex % 3);
      const bit = parseInt(lengthBinary[i]);
      data[pixelIndex] = (data[pixelIndex] & 0xFE) | bit;
      bitIndex++;
    }

    // 嵌入实际消息
    for (let i = 0; i < messageLength; i++) {
      const pixelIndex = Math.floor(bitIndex / 3) * 4 + (bitIndex % 3);
      const bit = parseInt(messageBinary[i]);
      data[pixelIndex] = (data[pixelIndex] & 0xFE) | bit;
      bitIndex++;
    }

    return imageData;
  }

  /**
   * 从图像中提取隐藏的消息
   */
  static extractMessage(imageData: ImageData): string {
    const data = imageData.data;
    let bitIndex = 0;

    // 首先提取消息长度
    let lengthBinary = '';
    for (let i = 0; i < this.HEADER_LENGTH; i++) {
      const pixelIndex = Math.floor(bitIndex / 3) * 4 + (bitIndex % 3);
      lengthBinary += (data[pixelIndex] & 1).toString();
      bitIndex++;
    }

    const messageLength = parseInt(lengthBinary, 2);
    if (messageLength <= 0 || messageLength > data.length) {
      throw new Error('未检测到有效的水印信息');
    }

    // 提取实际消息
    let messageBinary = '';
    for (let i = 0; i < messageLength; i++) {
      const pixelIndex = Math.floor(bitIndex / 3) * 4 + (bitIndex % 3);
      messageBinary += (data[pixelIndex] & 1).toString();
      bitIndex++;
    }

    const extractedMessage = this.binaryToString(messageBinary);
    
    // 检查分隔符
    if (!extractedMessage.includes(this.DELIMITER)) {
      throw new Error('消息格式无效或图像未包含水印');
    }

    return extractedMessage.replace(this.DELIMITER, '');
  }

  /**
   * 计算嵌入水印后的图像质量指标
   */
  static calculateQualityMetrics(originalData: ImageData, watermarkedData: ImageData): {
    mse: number;
    psnr: number;
    ssim: number;
  } {
    const mse = this.calculateMSE(originalData, watermarkedData);
    const psnr = this.calculatePSNR(mse);
    const ssim = this.calculateSSIM(originalData, watermarkedData);

    return { mse, psnr, ssim };
  }

  /**
   * 将字符串转换为二进制字符串
   */
  private static stringToBinary(str: string): string {
    return str
      .split('')
      .map(char => char.charCodeAt(0).toString(2).padStart(8, '0'))
      .join('');
  }

  /**
   * 将二进制字符串转换为字符串
   */
  private static binaryToString(binary: string): string {
    const result = [];
    for (let i = 0; i < binary.length; i += 8) {
      const byte = binary.slice(i, i + 8);
      if (byte.length === 8) {
        result.push(String.fromCharCode(parseInt(byte, 2)));
      }
    }
    return result.join('');
  }

  /**
   * 计算均方误差 (MSE)
   */
  private static calculateMSE(original: ImageData, watermarked: ImageData): number {
    const data1 = original.data;
    const data2 = watermarked.data;
    let sum = 0;
    let count = 0;

    for (let i = 0; i < data1.length; i += 4) {
      // 只比较RGB通道
      for (let j = 0; j < 3; j++) {
        const diff = data1[i + j] - data2[i + j];
        sum += diff * diff;
        count++;
      }
    }

    return sum / count;
  }

  /**
   * 计算峰值信噪比 (PSNR)
   */
  private static calculatePSNR(mse: number): number {
    if (mse === 0) return Infinity;
    const maxPixelValue = 255;
    return 20 * Math.log10(maxPixelValue / Math.sqrt(mse));
  }

  /**
   * 简化的结构相似性指数 (SSIM) 计算
   */
  private static calculateSSIM(original: ImageData, watermarked: ImageData): number {
    // 这是一个简化版的SSIM计算
    // 在实际应用中，可能需要更复杂的实现
    const data1 = original.data;
    const data2 = watermarked.data;
    
    let sum1 = 0, sum2 = 0, sum1Sq = 0, sum2Sq = 0, sumProduct = 0;
    let count = 0;

    for (let i = 0; i < data1.length; i += 4) {
      for (let j = 0; j < 3; j++) {
        const pixel1 = data1[i + j];
        const pixel2 = data2[i + j];
        
        sum1 += pixel1;
        sum2 += pixel2;
        sum1Sq += pixel1 * pixel1;
        sum2Sq += pixel2 * pixel2;
        sumProduct += pixel1 * pixel2;
        count++;
      }
    }

    const mean1 = sum1 / count;
    const mean2 = sum2 / count;
    const variance1 = (sum1Sq / count) - (mean1 * mean1);
    const variance2 = (sum2Sq / count) - (mean2 * mean2);
    const covariance = (sumProduct / count) - (mean1 * mean2);

    const c1 = 6.5025; // (0.01 * 255)^2
    const c2 = 58.5225; // (0.03 * 255)^2

    const numerator = (2 * mean1 * mean2 + c1) * (2 * covariance + c2);
    const denominator = (mean1 * mean1 + mean2 * mean2 + c1) * (variance1 + variance2 + c2);

    return numerator / denominator;
  }
}