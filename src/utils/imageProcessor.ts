/**
 * 压缩图片到指定大小
 * @param base64Image - Base64 编码的图片
 * @param maxWidth - 最大宽度
 * @param maxHeight - 最大高度
 * @param quality - 图片质量 (0-1)
 */
export const compressImage = (
  base64Image: string,
  maxWidth: number = 800,
  maxHeight: number = 600,
  quality: number = 0.8
): Promise<string> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let width = img.width;
      let height = img.height;

      // 计算缩放比例
      if (width > height) {
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width = Math.round((width * maxHeight) / height);
          height = maxHeight;
        }
      }

      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('无法获取 Canvas 上下文'));
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      
      // 转换为 JPEG 格式以减小大小
      const compressedBase64 = canvas.toDataURL('image/jpeg', quality);
      resolve(compressedBase64);
    };

    img.onerror = () => {
      reject(new Error('图片加载失败'));
    };

    img.src = base64Image;
  });
};

/**
 * 提取 Base64 图片数据（移除前缀）
 */
export const extractBase64Data = (base64String: string): string => {
  if (base64String.includes(',')) {
    return base64String.split(',')[1];
  }
  return base64String;
};

/**
 * 获取图片的 MIME 类型
 */
export const getImageMimeType = (base64String: string): string => {
  const matches = base64String.match(/data:([^;]+);base64/);
  return matches ? matches[1] : 'image/jpeg';
};
