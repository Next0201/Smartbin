import { useEffect, useRef, useState } from 'react';

type CameraError = 
  | 'permission-denied'
  | 'not-found'
  | 'not-readable'
  | 'overconstrained'
  | 'security'
  | 'unknown';

export const useCamera = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isActive, setIsActive] = useState(false);
  const [error, setError] = useState<CameraError | null>(null);
  const [permissionStatus, setPermissionStatus] = useState<'prompt' | 'granted' | 'denied'>('prompt');
  const streamRef = useRef<MediaStream | null>(null);

  // 检查摄像头权限状态
  const checkPermission = async () => {
    try {
      if ('permissions' in navigator) {
        const result = await navigator.permissions.query({ name: 'camera' as PermissionName });
        setPermissionStatus(result.state as 'prompt' | 'granted' | 'denied');
        
        result.addEventListener('change', () => {
          setPermissionStatus(result.state as 'prompt' | 'granted' | 'denied');
        });
      }
    } catch (err) {
      console.log('无法查询权限状态:', err);
    }
  };

  const startCamera = async () => {
    try {
      setError(null);
      
      // 检查浏览器是否支持媒体设备
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setError('security');
        return;
      }

      // 请求摄像头权限
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user', // 'user' 为前置摄像头, 'environment' 为后置摄像头
        },
        audio: false,
      });

      streamRef.current = stream;

      // 将视频流连接到 video 元素
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      setIsActive(true);
      setPermissionStatus('granted');
      setError(null);
    } catch (err: any) {
      console.error('摄像头访问错误:', err);
      
      // 根据错误类型设置错误状态
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setError('permission-denied');
        setPermissionStatus('denied');
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        setError('not-found');
      } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
        setError('not-readable');
      } else if (err.name === 'OverconstrainedError' || err.name === 'ConstraintNotSatisfiedError') {
        setError('overconstrained');
      } else if (err.name === 'SecurityError') {
        setError('security');
      } else {
        setError('unknown');
      }
      
      setIsActive(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsActive(false);
  };

  // 捕获当前帧作为图片
  const captureFrame = (): string | null => {
    if (!videoRef.current) return null;

    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext('2d');
    
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0);
      return canvas.toDataURL('image/jpeg');
    }
    
    return null;
  };

  // 组件加载时检查权限
  useEffect(() => {
    checkPermission();
    
    return () => {
      stopCamera();
    };
  }, []);

  const getErrorMessage = (): string => {
    switch (error) {
      case 'permission-denied':
        return 'Camera permission denied';
      case 'not-found':
        return 'Camera device not found';
      case 'not-readable':
        return 'Camera is being used by another application';
      case 'overconstrained':
        return 'Camera does not support the requested configuration';
      case 'security':
        return 'Camera access only supported via HTTPS or localhost';
      case 'unknown':
        return 'Unknown error, please retry';
      default:
        return '';
    }
  };

  const getErrorSolution = (): string => {
    switch (error) {
      case 'permission-denied':
        return 'Please allow camera permission in browser settings, then refresh the page';
      case 'not-found':
        return 'Please ensure your device has a connected camera';
      case 'not-readable':
        return 'Please close other applications using the camera';
      case 'security':
        return 'Please access via HTTPS or run on localhost';
      default:
        return 'Please refresh the page and retry';
    }
  };

  return {
    videoRef,
    isActive,
    error,
    permissionStatus,
    startCamera,
    stopCamera,
    captureFrame,
    getErrorMessage,
    getErrorSolution,
  };
};
