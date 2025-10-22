import { motion } from 'motion/react';
import { RecognitionModeScreen } from './RecognitionModeScreen';
import { WasteCategory } from '../types/waste';

interface BinProps {
  label: string;
  emoji: string;
  color: string;
  isActive: boolean;
}

const Bin = ({ label, emoji, color, isActive }: BinProps) => {
  return (
    <div className="relative flex flex-col items-center">
      {/* LED Strip */}
      <motion.div
        className="w-full h-2 rounded-t-lg mb-1"
        style={{ backgroundColor: isActive ? color : '#2a2a2a' }}
        animate={{
          boxShadow: isActive
            ? `0 0 20px ${color}, 0 0 40px ${color}`
            : 'none',
        }}
        transition={{ duration: 0.3 }}
      />
      
      {/* Bin Container */}
      <div className="relative w-32 h-40 bg-gradient-to-b from-gray-700 to-gray-800 rounded-lg shadow-2xl border-2 border-gray-600">
        {/* Bin Label */}
        <div className="absolute top-3 left-0 right-0 text-center">
          <div className="text-2xl mb-1">{emoji}</div>
          <div className="text-xs text-gray-300 px-2">{label}</div>
        </div>
        
        {/* Active Glow Effect */}
        {isActive && (
          <motion.div
            className="absolute inset-0 rounded-lg pointer-events-none"
            style={{ boxShadow: `0 0 30px ${color}` }}
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        )}
      </div>
    </div>
  );
};

interface EnvironmentViewProps {
  onNavigateToVoice?: () => void;
  onNavigateToFeedback?: (category: WasteCategory, recyclingValue: string) => void;
}

export const EnvironmentView = ({ onNavigateToVoice, onNavigateToFeedback }: EnvironmentViewProps) => {
  const bins = [
    { label: 'Recyclable', emoji: '♻️', color: '#3B82F6', isActive: false },
    { label: 'Food Waste', emoji: '🍎', color: '#37FF8B', isActive: false },
    { label: 'General Waste', emoji: '🗑️', color: '#F59E0B', isActive: false },
    { label: 'Hazardous', emoji: '☣️', color: '#EF4444', isActive: false },
  ];

  return (
    <div className="relative w-full h-screen bg-gradient-to-br from-[#0a0e1a] via-[#151922] to-[#1a1f2e] overflow-hidden">
      {/* Animated Grid Background */}
      <div className="absolute inset-0 opacity-20">
        <div 
          className="absolute inset-0"
          style={{
            backgroundImage: `
              linear-gradient(rgba(55, 255, 139, 0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(55, 255, 139, 0.1) 1px, transparent 1px)
            `,
            backgroundSize: '50px 50px',
          }}
        />
      </div>

      {/* Floating Orbs */}
      <motion.div
        className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full bg-[#37FF8B]/10 blur-3xl"
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.5, 0.3],
        }}
        transition={{ duration: 4, repeat: Infinity }}
      />
      <motion.div
        className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-blue-500/10 blur-3xl"
        animate={{
          scale: [1.2, 1, 1.2],
          opacity: [0.2, 0.4, 0.2],
        }}
        transition={{ duration: 5, repeat: Infinity }}
      />

      {/* Particle Effects */}
      {Array.from({ length: 20 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 rounded-full bg-[#37FF8B]"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
          animate={{
            y: [0, -100, 0],
            opacity: [0, 1, 0],
          }}
          transition={{
            duration: 3 + Math.random() * 2,
            repeat: Infinity,
            delay: Math.random() * 3,
          }}
        />
      ))}

      {/* Main Content Container */}
      <div className="relative z-10 flex flex-col items-center justify-center h-full px-8">
        {/* Title Plate */}
        <motion.div
          className="mb-6 bg-gray-800 px-8 py-3 rounded-lg shadow-xl border-2 border-gray-700"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-white text-center tracking-wide">
            SmartBin+ AI Sorting Assistant
          </h1>
          <div className="flex items-center justify-center gap-2 mt-1">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            <span className="text-xs text-gray-400">Powered by AI Vision</span>
          </div>
        </motion.div>

        {/* Mounted Screen */}
        <motion.div
          className="mb-8 bg-gray-900 p-3 rounded-2xl shadow-2xl border-4 border-gray-700"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          style={{
            boxShadow: '0 20px 60px rgba(0,0,0,0.5), 0 0 40px rgba(55, 255, 139, 0.1)',
          }}
        >
          <div className="w-[800px]">
            <RecognitionModeScreen 
              embedded 
              onNavigateToVoice={onNavigateToVoice}
              onNavigateToFeedback={onNavigateToFeedback}
            />
          </div>
        </motion.div>

        {/* Floor Shadow */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />
      </div>
    </div>
  );
};
