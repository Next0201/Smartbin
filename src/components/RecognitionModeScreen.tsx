import { motion, AnimatePresence } from 'motion/react';
import { Camera, Mic, Video, VideoOff, AlertCircle, RefreshCw, Settings, Loader2, Sparkles } from 'lucide-react';
import { Progress } from './ui/progress';
import { useCamera } from './hooks/useCamera';
import { useState, useEffect } from 'react';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { analyzeWasteImage } from '../services/vlmService';
import { compressImage } from '../utils/imageProcessor';
import { WasteBin, WasteAnalysisResult, WasteCategory } from '../types/waste';
import { toast } from 'sonner@2.0.3';
import { announceWasteCategory } from '../utils/textToSpeech';

interface RecognitionModeScreenProps {
  embedded?: boolean;
  onNavigateToVoice?: () => void;
  onNavigateToFeedback?: (category: WasteCategory, recyclingValue: string) => void;
}

export const RecognitionModeScreen = ({ embedded = false, onNavigateToVoice, onNavigateToFeedback }: RecognitionModeScreenProps) => {
  const { 
    videoRef, 
    isActive, 
    error, 
    permissionStatus,
    startCamera, 
    stopCamera, 
    captureFrame,
    getErrorMessage,
    getErrorSolution 
  } = useCamera();
  
  // 初始化垃圾桶状态 - 使用 React state
  const [bins, setBins] = useState<WasteBin[]>([
    { id: 'recyclable', label: 'Recyclable', emoji: '♻️', color: '#3B82F6', isActive: false },
    { id: 'food', label: 'Food Waste', emoji: '🍎', color: '#37FF8B', isActive: false },
    { id: 'general', label: 'General Waste', emoji: '🗑️', color: '#F59E0B', isActive: false },
    { id: 'hazardous', label: 'Hazardous', emoji: '☣️', color: '#EF4444', isActive: false },
  ]);
  
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<WasteAnalysisResult | null>(null);
  const [confidence, setConfidence] = useState(0);
  const [lastAnalysisTime, setLastAnalysisTime] = useState<number>(0);

  // 分析图片
  const handleAnalyzeImage = async () => {
    if (!isActive) {
      toast.error('Please start camera first');
      return;
    }

    // 防止重复调用（限流）
    const now = Date.now();
    if (now - lastAnalysisTime < 2000) {
      return; // 2秒内不重复分析
    }

    try {
      setIsAnalyzing(true);
      setLastAnalysisTime(now);
      
      // 立即清空所有垃圾桶的灯和置信度
      console.log('🔄 Starting analysis, clearing all bin lights');
      setBins([
        { id: 'recyclable', label: 'Recyclable', emoji: '♻️', color: '#3B82F6', isActive: false },
        { id: 'food', label: 'Food Waste', emoji: '🍎', color: '#37FF8B', isActive: false },
        { id: 'general', label: 'General Waste', emoji: '🗑️', color: '#F59E0B', isActive: false },
        { id: 'hazardous', label: 'Hazardous', emoji: '☣️', color: '#EF4444', isActive: false },
      ]);
      setConfidence(0);
      setAnalysisResult(null);
      
      // 捕获当前帧
      const frame = captureFrame();
      if (!frame) {
        toast.error('Unable to capture image');
        setIsAnalyzing(false);
        return;
      }

      toast.info('Analyzing image...', { duration: 2000 });

      // 压缩图片以减少 API 传输时间
      const compressedImage = await compressImage(frame, 800, 600, 0.8);

      // 调用 VLM API
      const result = await analyzeWasteImage(compressedImage);
      
      console.log('🎯 Detection result:', {
        category: result.category,
        itemName: result.itemName,
        confidence: result.confidence
      });
      
      // 收到结果后再更新状态
      setAnalysisResult(result);
      setConfidence(result.confidence);

      // 更新垃圾桶状态 - 确保只有一个垃圾桶亮起
      setBins([
        { id: 'recyclable', label: 'Recyclable', emoji: '♻️', color: '#3B82F6', isActive: result.category === 'recyclable' },
        { id: 'food', label: 'Food Waste', emoji: '🍎', color: '#37FF8B', isActive: result.category === 'food' },
        { id: 'general', label: 'General Waste', emoji: '🗑️', color: '#F59E0B', isActive: result.category === 'general' },
        { id: 'hazardous', label: 'Hazardous', emoji: '☣️', color: '#EF4444', isActive: result.category === 'hazardous' },
      ]);

      console.log('✅ Only one bin should light up:', result.category);

      toast.success(`Detection successful: ${result.itemName}`, { duration: 3000 });
      
      // 🔊 播放语音反馈
      announceWasteCategory(result.category, result.itemName);
    } catch (error) {
      console.error('❌ Analysis failed:', error);
      toast.error('Analysis failed, please retry');
      // 错误时重置状态 - 所有垃圾桶熄灭
      setBins([
        { id: 'recyclable', label: 'Recyclable', emoji: '♻️', color: '#3B82F6', isActive: false },
        { id: 'food', label: 'Food Waste', emoji: '🍎', color: '#37FF8B', isActive: false },
        { id: 'general', label: 'General Waste', emoji: '🗑️', color: '#F59E0B', isActive: false },
        { id: 'hazardous', label: 'Hazardous', emoji: '☣️', color: '#EF4444', isActive: false },
      ]);
      setConfidence(0);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // 自动分析（每8秒一次，给用户更多时间准备）
  useEffect(() => {
    if (!isActive || isAnalyzing) return;

    const interval = setInterval(() => {
      handleAnalyzeImage();
    }, 8000); // 从3秒改为8秒

    return () => clearInterval(interval);
  }, [isActive, isAnalyzing]);

  // 摄像头启动时重置所有状态
  useEffect(() => {
    if (isActive) {
      console.log('📹 Camera started, resetting all states');
      // 重置所有分析状态
      setAnalysisResult(null);
      setConfidence(0);
      setBins([
        { id: 'recyclable', label: 'Recyclable', emoji: '♻️', color: '#3B82F6', isActive: false },
        { id: 'food', label: 'Food Waste', emoji: '🍎', color: '#37FF8B', isActive: false },
        { id: 'general', label: 'General Waste', emoji: '🗑️', color: '#F59E0B', isActive: false },
        { id: 'hazardous', label: 'Hazardous', emoji: '☣️', color: '#EF4444', isActive: false },
      ]);
      setLastAnalysisTime(0);
    }
  }, [isActive]);

  // 组件卸载时清理摄像头
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  return (
    <div className={`bg-[#101214] ${embedded ? 'rounded-xl' : 'min-h-screen'} text-white p-6 flex flex-col`}>
      {/* Header */}
      {!embedded && (
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-white mb-1">SmartBin+ AI Sorting Assistant</h1>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-[#37FF8B] rounded-full animate-pulse" />
              <span className="text-xs text-gray-400">Powered by AI Vision</span>
            </div>
          </div>
        </div>
      )}

      {/* Instruction Text */}
      <div className="text-center mb-4">
        <p className="text-lg text-gray-300">Hold your item in front of the camera</p>
        <p className="text-xs text-gray-500 mt-1">
          {isActive ? 'Auto-scan every 8s | Click "AI Scan" for manual detection' : 'Please start camera first'}
        </p>
      </div>

      {/* Error Alert */}
      {error && (
        <Alert className="mb-4 bg-red-950 border-red-800">
          <AlertCircle className="h-4 w-4 text-red-400" />
          <AlertTitle className="text-red-400">{getErrorMessage()}</AlertTitle>
          <AlertDescription className="text-red-300 text-sm mt-2">
            {getErrorSolution()}
            {error === 'permission-denied' && (
              <div className="mt-3 space-y-2">
                <p className="font-medium">How to enable camera permission:</p>
                <ul className="list-disc list-inside space-y-1 text-xs">
                  <li>Chrome: Click lock icon in address bar → Camera → Allow</li>
                  <li>Firefox: Click icon in address bar → Permissions → Camera → Allow</li>
                  <li>Safari: Preferences → Websites → Camera → Allow</li>
                </ul>
                <button
                  onClick={() => window.location.reload()}
                  className="mt-3 flex items-center gap-2 bg-red-800 hover:bg-red-700 px-4 py-2 rounded text-sm transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                  Refresh Page and Retry
                </button>
              </div>
            )}
          </AlertDescription>
        </Alert>
      )}

      {/* Camera Preview Window */}
      <div className="relative bg-gray-900 rounded-2xl overflow-hidden mb-4 border-2 border-gray-700" style={{ aspectRatio: '21/9' }}>
        {/* 真实摄像头视频流 */}
        <video
          ref={videoRef}
          className="absolute inset-0 w-full h-full object-cover"
          autoPlay
          playsInline
          muted
        />
        
        {/* 如果摄像头未激活，显示占位符 */}
        {!isActive && (
          <div className="absolute inset-0 bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center">
            <div className="text-center max-w-2xl px-6">
              <VideoOff className="w-12 h-12 text-gray-600 mx-auto mb-3" />
              <p className="text-gray-400 mb-2 text-sm">Camera Not Active</p>
              
              {error ? (
                <div className="bg-red-950 border border-red-800 rounded-lg p-6 mb-4">
                  <AlertCircle className="w-8 h-8 text-red-400 mx-auto mb-3" />
                  <p className="text-red-400 mb-3">{getErrorMessage()}</p>
                  <p className="text-red-300 text-sm mb-4">{getErrorSolution()}</p>
                  
                  {error === 'permission-denied' && (
                    <div className="bg-red-900/50 rounded-lg p-4 text-left">
                      <p className="text-red-200 text-sm mb-3">🔧 如何重置 Chrome 摄像头权限：</p>
                      <ol className="list-decimal list-inside space-y-2 text-red-300 text-xs">
                        <li>点击浏览器地址栏左侧的 <strong>🔒 锁图标</strong> 或 <strong>ⓘ 信息图标</strong></li>
                        <li>找到 <strong>"��像头"</strong> 选项</li>
                        <li>将权限从"阻止"改为 <strong>"允许"</strong></li>
                        <li>点击下方的"刷新页面"按钮</li>
                      </ol>
                      
                      <div className="mt-4 pt-4 border-t border-red-800">
                        <button
                          onClick={() => window.location.reload()}
                          className="w-full bg-red-800 hover:bg-red-700 px-4 py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
                        >
                          <RefreshCw className="w-4 h-4" />
                          刷新页面并重试
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="mb-3">
                  <p className="text-gray-500 text-xs mb-2">
                    Click the button below to start camera for item detection
                  </p>
                  <div className="bg-blue-950/30 border border-blue-800 rounded-lg p-3 text-xs text-blue-300">
                    💡 Chrome will ask for permission, please click "Allow"
                  </div>
                </div>
              )}
              
              <button
                onClick={startCamera}
                className="bg-[#37FF8B] text-[#101214] px-6 py-3 rounded-lg hover:bg-[#2ee67a] transition-colors flex items-center gap-2 mx-auto shadow-lg hover:shadow-xl"
              >
                <Video className="w-5 h-5" />
                <span>Start Camera</span>
              </button>
            </div>
          </div>
        )}

        {/* Scanning Grid Effect - 半透明覆盖在摄像头上 */}
        {isActive && (
          <div className="absolute inset-0 opacity-10 pointer-events-none">
            <div className="grid grid-cols-8 grid-rows-6 h-full w-full">
              {Array.from({ length: 48 }).map((_, i) => (
                <div key={i} className="border border-[#37FF8B]" />
              ))}
            </div>
          </div>
        )}

        {/* Object Detection Box - 覆盖在摄像头上 */}
        {isActive && (
          <motion.div
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 border-2 rounded-lg pointer-events-none"
            style={{ borderColor: '#37FF8B' }}
            animate={{
              boxShadow: [
                '0 0 10px #37FF8B',
                '0 0 30px #37FF8B',
                '0 0 10px #37FF8B',
              ],
            }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            {/* Corner Brackets */}
            <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-[#37FF8B]" />
            <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-[#37FF8B]" />
            <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-[#37FF8B]" />
            <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-[#37FF8B]" />
            
            {/* Detected Object Label */}
            {analysisResult && (
              <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 bg-[#37FF8B] text-[#101214] px-4 py-1 rounded text-sm whitespace-nowrap">
                {analysisResult.itemName}
              </div>
            )}
          </motion.div>
        )}

        {/* Camera Status Icon */}
        <div className="absolute top-4 left-4 flex items-center gap-2 bg-black/40 px-3 py-2 rounded-lg backdrop-blur">
          {isActive ? (
            <>
              <Video className="w-4 h-4 text-[#37FF8B]" />
              <span className="text-xs text-gray-300">Camera Active</span>
            </>
          ) : (
            <>
              <VideoOff className="w-4 h-4 text-gray-400" />
              <span className="text-xs text-gray-400">Camera Inactive</span>
            </>
          )}
        </div>

        {/* Camera Controls */}
        {isActive && (
          <div className="absolute top-4 right-4 flex gap-2">
            <button
              onClick={handleAnalyzeImage}
              disabled={isAnalyzing}
              className="bg-[#37FF8B]/90 hover:bg-[#37FF8B] px-4 py-2 rounded-lg backdrop-blur transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-4 h-4 text-[#101214] animate-spin" />
                  <span className="text-sm text-[#101214]">Analyzing...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-[#101214]" />
                  <span className="text-sm text-[#101214]">AI Scan</span>
                </>
              )}
            </button>
          </div>
        )}
        
        {/* Analysis Indicator */}
        {isAnalyzing && (
          <div className="absolute inset-0 pointer-events-none">
            <motion.div
              className="absolute inset-0 border-4 border-[#37FF8B] rounded-2xl"
              animate={{
                opacity: [0.5, 1, 0.5],
              }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
          </div>
        )}

        {/* Scanning Line Animation */}
        {isActive && (
          <motion.div
            className="absolute left-0 right-0 h-0.5 bg-[#37FF8B] shadow-[0_0_10px_#37FF8B] pointer-events-none"
            animate={{ top: ['0%', '100%'] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
          />
        )}
      </div>

      {/* AI Analysis Area */}
      <div className="bg-gray-900 rounded-xl p-4 mb-3 border border-gray-800">
        {/* AI Message */}
        <div className="flex items-start gap-3 mb-3">
          <div className="w-8 h-8 rounded-full bg-[#37FF8B] flex items-center justify-center flex-shrink-0">
            <span>🤖</span>
          </div>
          <div className="flex-1">
            <AnimatePresence mode="wait">
              {isAnalyzing ? (
                <motion.div
                  key="analyzing"
                  className="bg-gray-800 rounded-2xl rounded-tl-none px-3 py-2"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                >
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 text-[#37FF8B] animate-spin" />
                    <p className="text-xs text-gray-300">Analyzing image...</p>
                  </div>
                </motion.div>
              ) : analysisResult ? (
                <motion.div
                  key="result"
                  className="bg-gray-800 rounded-2xl rounded-tl-none px-3 py-2"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                >
                  <p className="text-xs text-white mb-1">
                    Detected: <span className="text-[#37FF8B]">{analysisResult.itemName}</span>
                  </p>
                  <p className="text-xs text-gray-400">
                    {analysisResult.reasoning}
                  </p>
                  {analysisResult.suggestions && (
                    <p className="text-xs text-blue-400 bg-blue-950/30 px-2 py-1 rounded mt-1">
                      💡 {analysisResult.suggestions}
                    </p>
                  )}
                </motion.div>
              ) : (
                <motion.div
                  key="waiting"
                  className="bg-gray-800 rounded-2xl rounded-tl-none px-3 py-2"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                >
                  <p className="text-xs text-gray-300">
                    Waiting for detection... Hold item in front of camera, click "AI Scan" button
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Confidence Bar */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-gray-400">
            <span>Confidence</span>
            <span>{Math.round(confidence * 100)}%</span>
          </div>
          <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-[#37FF8B] to-green-400 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${confidence * 100}%` }}
              transition={{ duration: 1, ease: 'easeOut' }}
            />
          </div>
        </div>
      </div>

      {/* Bin Icons with Selection */}
      <div className="grid grid-cols-4 gap-3 mb-3">
        {bins.map((bin) => (
          <motion.div
            key={`${bin.id}-${bin.isActive}`}
            className={`relative p-3 rounded-xl border-2 ${
              bin.isActive
                ? 'bg-gradient-to-br from-gray-700 to-gray-800'
                : 'bg-gray-900'
            }`}
            style={{
              borderColor: bin.isActive ? bin.color : '#374151',
            }}
            initial={{
              scale: 1,
              boxShadow: 'none',
            }}
            animate={
              bin.isActive
                ? {
                    boxShadow: [
                      `0 0 30px ${bin.color}, 0 0 60px ${bin.color}, inset 0 0 20px ${bin.color}33`,
                      `0 0 50px ${bin.color}, 0 0 80px ${bin.color}, inset 0 0 30px ${bin.color}66`,
                      `0 0 30px ${bin.color}, 0 0 60px ${bin.color}, inset 0 0 20px ${bin.color}33`,
                    ],
                    scale: [1, 1.05, 1],
                  }
                : {
                    boxShadow: 'none',
                    scale: 1,
                  }
            }
            transition={{ 
              duration: bin.isActive ? 1.2 : 0.3,
              repeat: bin.isActive ? Infinity : 0,
              ease: "easeInOut" 
            }}
          >
            {/* 发光背景层 */}
            <AnimatePresence>
              {bin.isActive && (
                <motion.div
                  key="glow-bg"
                  className="absolute inset-0 rounded-xl pointer-events-none"
                  style={{ backgroundColor: bin.color }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0.2, 0.4, 0.2] }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1.2, repeat: Infinity }}
                />
              )}
            </AnimatePresence>
            
            <div className="text-center relative z-10">
              <motion.div 
                className="text-2xl mb-1"
                initial={{ scale: 1 }}
                animate={bin.isActive ? { scale: [1, 1.15, 1] } : { scale: 1 }}
                transition={{ 
                  duration: bin.isActive ? 1.2 : 0.3,
                  repeat: bin.isActive ? Infinity : 0 
                }}
              >
                {bin.emoji}
              </motion.div>
              <div className={`text-xs ${bin.isActive ? 'text-white' : 'text-gray-300'}`}>
                {bin.label}
              </div>
            </div>
            
            {/* Active Indicator - 更明显的底部光条 */}
            <AnimatePresence>
              {bin.isActive && (
                <>
                  <motion.div
                    key="bottom-glow-blur"
                    className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-20 h-2 rounded-full blur-sm"
                    style={{ backgroundColor: bin.color }}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ 
                      scale: [1, 1.3, 1],
                      opacity: [0.8, 1, 0.8]
                    }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ duration: 1, repeat: Infinity }}
                  />
                  <motion.div
                    key="bottom-glow-solid"
                    className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-16 h-1.5 rounded-full"
                    style={{ backgroundColor: bin.color }}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ scale: [1, 1.2, 1] }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ duration: 1, repeat: Infinity }}
                  />
                </>
              )}
            </AnimatePresence>
            
            {/* 激活时的外圈光晕 */}
            <AnimatePresence>
              {bin.isActive && (
                <motion.div
                  key="outer-ring"
                  className="absolute -inset-2 rounded-xl border-2 pointer-events-none"
                  style={{ borderColor: bin.color }}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{
                    scale: [1, 1.1, 1],
                    opacity: [0.5, 0.8, 0.5],
                  }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                />
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </div>

      {/* Action Buttons */}
      <div className="space-y-2">
        {/* Stop Camera & Submit Button - Large and prominent when camera is active */}
        {isActive && analysisResult && (
          <button 
            onClick={() => {
              stopCamera();
              if (onNavigateToFeedback && analysisResult) {
                onNavigateToFeedback(
                  analysisResult.category, 
                  analysisResult.recyclingValue || 'No value information'
                );
              }
            }}
            className="w-full flex items-center justify-center gap-3 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 transition-all rounded-xl p-4 border-2 border-red-400 shadow-lg hover:shadow-xl"
          >
            <VideoOff className="w-6 h-6 text-white" />
            <span className="text-white">Stop Camera & Submit</span>
          </button>
        )}

        {/* Voice Help Button */}
        <button 
          onClick={onNavigateToVoice}
          className="w-full flex items-center justify-center gap-2 bg-gray-800 hover:bg-gray-700 transition-colors rounded-xl p-3 border border-gray-700"
        >
          <Mic className="w-4 h-4 text-[#37FF8B]" />
          <span className="text-xs text-gray-300">Need help? Describe your item</span>
        </button>
      </div>
    </div>
  );
};
