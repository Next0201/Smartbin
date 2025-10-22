import { motion } from 'motion/react';
import { CheckCircle, Leaf, Sparkles, RotateCcw, Clock } from 'lucide-react';
import { WasteCategory } from '../types/waste';
import { useEffect, useState } from 'react';
import { sayThankYou } from '../utils/textToSpeech';

interface FeedbackScreenProps {
  category?: WasteCategory | null;
  recyclingValue?: string;
  onStartNewScan?: () => void;
}

export const FeedbackScreen = ({ category = 'general', recyclingValue = 'No value information', onStartNewScan }: FeedbackScreenProps) => {
  const [countdown, setCountdown] = useState(10);

  // 🔊 Play thank you message when component mounts
  useEffect(() => {
    // Delay slightly to avoid conflicts with previous speech
    const timeout = setTimeout(() => {
      sayThankYou();
    }, 500);

    return () => clearTimeout(timeout);
  }, []);

  // Auto return to start after 10 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          if (onStartNewScan) {
            onStartNewScan();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [onStartNewScan]);

  const handleStartNewScan = () => {
    if (onStartNewScan) {
      onStartNewScan();
    }
  };

  const bins = [
    { id: 'recyclable', label: 'Recyclable', emoji: '♻️', color: '#3B82F6', isActive: category === 'recyclable' },
    { id: 'food', label: 'Food Waste', emoji: '🍎', color: '#37FF8B', isActive: category === 'food' },
    { id: 'general', label: 'General Waste', emoji: '🗑️', color: '#F59E0B', isActive: category === 'general' },
    { id: 'hazardous', label: 'Hazardous', emoji: '☣️', color: '#EF4444', isActive: category === 'hazardous' },
  ];

  return (
    <div className="min-h-screen bg-[#101214] text-white p-4 flex flex-col relative overflow-hidden">
      {/* Ambient Glow Effect */}
      <motion.div
        className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(55, 255, 139, 0.15) 0%, transparent 70%)',
        }}
        animate={{
          scale: [1, 1.1, 1],
          opacity: [0.5, 0.8, 0.5],
        }}
        transition={{ duration: 3, repeat: Infinity }}
      />

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between mb-4">
        <div>
          <h1 className="text-white mb-1">SmartBin+ AI Sorting Assistant</h1>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-[#37FF8B] rounded-full animate-pulse" />
            <span className="text-xs text-gray-400">Powered by AI Vision</span>
          </div>
        </div>
      </div>

      {/* Success Animation */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-start pt-4">
        {/* Check Circle Animation */}
        <motion.div
          className="relative mb-4"
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ duration: 0.6, type: 'spring', bounce: 0.4 }}
        >
          <motion.div
            className="absolute inset-0 rounded-full"
            style={{ backgroundColor: '#37FF8B' }}
            animate={{
              scale: [1, 1.5, 2],
              opacity: [0.5, 0.2, 0],
            }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
          <CheckCircle className="w-24 h-24 text-[#37FF8B] relative z-10" strokeWidth={1.5} />
        </motion.div>

        {/* Success Message */}
        <motion.div
          className="text-center mb-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h2 className="text-3xl mb-2">Great! You sorted correctly.</h2>
          <p className="text-lg text-gray-400">Thank you for helping our planet 🌍</p>
        </motion.div>

        {/* Recycling Value Card */}
        <motion.div
          className="bg-gradient-to-r from-[#37FF8B]/20 to-green-500/20 border-2 border-[#37FF8B]/50 rounded-xl p-4 mb-6 max-w-2xl backdrop-blur-sm w-full"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 }}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#37FF8B]/20 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-[#37FF8B]" />
            </div>
            <div className="flex-1">
              <p className="text-xs text-gray-400 mb-1">Environmental Impact</p>
              <p className="text-lg text-white">{recyclingValue}</p>
            </div>
          </div>
        </motion.div>

        {/* Bin Icons with Active Glow */}
        <motion.div
          className="grid grid-cols-4 gap-4 mb-6 max-w-2xl w-full"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          {bins.map((bin, index) => (
            <motion.div
              key={index}
              className={`relative p-4 rounded-xl border-2 transition-all ${
                bin.isActive
                  ? 'bg-gray-800 border-[#F59E0B]'
                  : 'bg-gray-900 border-gray-700 opacity-40'
              }`}
              animate={
                bin.isActive
                  ? {
                      boxShadow: [
                        `0 0 30px ${bin.color}`,
                        `0 0 50px ${bin.color}`,
                        `0 0 30px ${bin.color}`,
                      ],
                    }
                  : {}
              }
              transition={{ duration: 2, repeat: Infinity }}
            >
              <div className="text-center">
                <div className="text-3xl mb-1">{bin.emoji}</div>
                <div className="text-xs text-gray-300">{bin.label}</div>
              </div>
              
              {/* Success Checkmark */}
              {bin.isActive && (
                <motion.div
                  className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-[#37FF8B] flex items-center justify-center"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.7, type: 'spring', bounce: 0.5 }}
                >
                  <CheckCircle className="w-4 h-4 text-[#101214]" />
                </motion.div>
              )}

              {/* Glowing Bottom Line */}
              {bin.isActive && (
                <motion.div
                  className="absolute -bottom-1 left-0 right-0 h-1 rounded-full"
                  style={{ backgroundColor: bin.color }}
                  animate={{
                    boxShadow: [
                      `0 0 10px ${bin.color}`,
                      `0 0 20px ${bin.color}`,
                      `0 0 10px ${bin.color}`,
                    ],
                  }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                />
              )}
            </motion.div>
          ))}
        </motion.div>

        {/* Start New Scan Button with Countdown */}
        <motion.div
          className="flex flex-col items-center gap-2 mb-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
        >
          <motion.button
            onClick={handleStartNewScan}
            className="bg-gradient-to-r from-[#37FF8B] to-green-400 hover:from-green-400 hover:to-[#37FF8B] text-[#101214] px-6 py-3 rounded-xl transition-all shadow-lg hover:shadow-xl flex items-center gap-2"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <RotateCcw className="w-4 h-4" />
            <span className="font-medium">Start New Scan</span>
          </motion.button>

          {/* Countdown Timer */}
          <motion.div
            className="flex items-center gap-2 text-gray-400 text-xs"
            animate={{ opacity: countdown <= 3 ? [1, 0.5, 1] : 1 }}
            transition={{ duration: 0.5, repeat: countdown <= 3 ? Infinity : 0 }}
          >
            <Clock className="w-3 h-3" />
            <span>Auto-returning in <span className={`font-medium ${countdown <= 3 ? 'text-[#37FF8B]' : 'text-gray-300'}`}>{countdown}</span> seconds</span>
          </motion.div>
        </motion.div>

        {/* Impact Stats */}
        <motion.div
          className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-xl p-4 border border-gray-700 max-w-2xl w-full"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.0 }}
        >
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-[#37FF8B]/10 flex items-center justify-center">
              <Leaf className="w-6 h-6 text-[#37FF8B]" />
            </div>
            <div>
              <p className="text-base mb-1">
                You helped reduce <span className="text-[#37FF8B]">10g</span> of recyclable waste today!
              </p>
              <p className="text-xs text-gray-400">Every small action counts towards a cleaner future</p>
            </div>
          </div>
        </motion.div>

        {/* Particle Effects */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {Array.from({ length: 15 }).map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-2 h-2 rounded-full bg-[#37FF8B]"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
              }}
              animate={{
                y: [0, -100, 0],
                opacity: [0, 1, 0],
                scale: [0, 1, 0],
              }}
              transition={{
                duration: 2 + Math.random() * 2,
                repeat: Infinity,
                delay: Math.random() * 2,
              }}
            />
          ))}
        </div>
      </div>

      {/* Next Item Prompt */}
      <motion.div
        className="relative z-10 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2 }}
      >
        <p className="text-sm text-gray-500">Ready for the next item...</p>
      </motion.div>
    </div>
  );
};
