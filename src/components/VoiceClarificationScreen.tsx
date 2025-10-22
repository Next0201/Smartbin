import { motion } from 'motion/react';
import { Mic } from 'lucide-react';

export const VoiceClarificationScreen = () => {
  const bins = [
    { label: 'Recyclable', emoji: '♻️', color: '#3B82F6', isActive: false },
    { label: 'Food Waste', emoji: '🍎', color: '#37FF8B', isActive: false },
    { label: 'General Waste', emoji: '🗑️', color: '#F59E0B', isActive: true },
    { label: 'Hazardous', emoji: '☣️', color: '#EF4444', isActive: false },
  ];

  return (
    <div className="min-h-screen bg-[#101214] text-white p-8 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-white mb-1">SmartBin+ AI Sorting Assistant</h1>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-[#37FF8B] rounded-full animate-pulse" />
            <span className="text-xs text-gray-400">Powered by AI Vision</span>
          </div>
        </div>
      </div>

      {/* Microphone Icon - Glowing */}
      <div className="flex justify-center mb-8">
        <motion.div
          className="relative"
          animate={{
            scale: [1, 1.05, 1],
          }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <motion.div
            className="absolute inset-0 rounded-full"
            style={{ backgroundColor: '#37FF8B' }}
            animate={{
              scale: [1, 1.5, 1],
              opacity: [0.5, 0, 0.5],
            }}
            transition={{ duration: 2, repeat: Infinity }}
          />
          <div className="relative w-24 h-24 rounded-full bg-[#37FF8B] flex items-center justify-center">
            <Mic className="w-12 h-12 text-[#101214]" />
          </div>
        </motion.div>
      </div>

      {/* Instruction Text */}
      <div className="text-center mb-8">
        <p className="text-2xl text-white mb-2">Please tell me what this item is</p>
        <p className="text-sm text-gray-400">Speak clearly into the microphone</p>
      </div>

      {/* Conversation Bubbles */}
      <div className="flex-1 max-w-3xl mx-auto w-full space-y-6 mb-8">
        {/* User Message */}
        <motion.div
          className="flex items-start gap-3 justify-end"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
        >
          <div className="max-w-md">
            <div className="bg-[#37FF8B] text-[#101214] rounded-2xl rounded-tr-none px-5 py-3">
              <p className="text-sm">It's a milk tea cup with a plastic lid.</p>
            </div>
            <div className="text-xs text-gray-500 mt-1 text-right">You • Just now</div>
          </div>
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center flex-shrink-0">
            <span className="text-lg">👤</span>
          </div>
        </motion.div>

        {/* AI Typing Indicator */}
        <motion.div
          className="flex items-start gap-3"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 1 }}
        >
          <div className="w-10 h-10 rounded-full bg-[#37FF8B] flex items-center justify-center flex-shrink-0">
            <span className="text-lg">🤖</span>
          </div>
          <div className="bg-gray-800 rounded-2xl rounded-tl-none px-5 py-3">
            <div className="flex gap-2">
              <motion.div
                className="w-2 h-2 rounded-full bg-gray-500"
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 0.6, repeat: Infinity, delay: 0 }}
              />
              <motion.div
                className="w-2 h-2 rounded-full bg-gray-500"
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }}
              />
              <motion.div
                className="w-2 h-2 rounded-full bg-gray-500"
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }}
              />
            </div>
          </div>
        </motion.div>

        {/* AI Response */}
        <motion.div
          className="flex items-start gap-3"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 2 }}
        >
          <div className="w-10 h-10 rounded-full bg-[#37FF8B] flex items-center justify-center flex-shrink-0">
            <span className="text-lg">🤖</span>
          </div>
          <div className="flex-1">
            <div className="bg-gray-800 rounded-2xl rounded-tl-none px-5 py-3">
              <p className="text-sm text-gray-300 mb-3">
                Thank you! I understand now. A milk tea cup with a plastic lid is mixed material and cannot be easily separated.
              </p>
              <div className="bg-[#101214] rounded-lg p-3 border border-gray-700">
                <p className="text-sm text-white">
                  ✓ Please use <span className="text-[#F59E0B]">General Waste</span>
                </p>
              </div>
            </div>
            <div className="text-xs text-gray-500 mt-1">AI Assistant • Just now</div>
          </div>
        </motion.div>
      </div>

      {/* Bin Icons with Selection */}
      <div className="grid grid-cols-4 gap-4 max-w-3xl mx-auto w-full">
        {bins.map((bin, index) => (
          <motion.div
            key={index}
            className={`relative p-4 rounded-xl border-2 transition-all ${
              bin.isActive
                ? 'bg-gray-800 border-[#F59E0B]'
                : 'bg-gray-900 border-gray-700 opacity-50'
            }`}
            animate={
              bin.isActive
                ? {
                    boxShadow: [
                      `0 0 20px ${bin.color}`,
                      `0 0 40px ${bin.color}`,
                      `0 0 20px ${bin.color}`,
                    ],
                  }
                : {}
            }
            transition={{ duration: 1.5, repeat: Infinity, delay: 2 }}
          >
            <div className="text-center">
              <div className="text-3xl mb-2">{bin.emoji}</div>
              <div className="text-xs text-gray-300">{bin.label}</div>
            </div>
            
            {/* Active Glow Line */}
            {bin.isActive && (
              <motion.div
                className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-full h-1 rounded-full"
                style={{ backgroundColor: bin.color }}
                initial={{ scale: 0 }}
                animate={{ scale: [0, 1, 1.2, 1] }}
                transition={{ duration: 1, delay: 2 }}
              />
            )}
          </motion.div>
        ))}
      </div>

      {/* Audio Wave Visualization */}
      <div className="flex justify-center gap-1 mt-8">
        {Array.from({ length: 20 }).map((_, i) => (
          <motion.div
            key={i}
            className="w-1 bg-[#37FF8B] rounded-full"
            animate={{
              height: [8, Math.random() * 40 + 10, 8],
            }}
            transition={{
              duration: 0.5,
              repeat: Infinity,
              delay: i * 0.05,
            }}
          />
        ))}
      </div>
    </div>
  );
};
