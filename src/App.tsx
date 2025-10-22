import { useState } from 'react';
import { motion } from 'motion/react';
import { EnvironmentView } from './components/EnvironmentView';
import { RecognitionModeScreen } from './components/RecognitionModeScreen';
import { VoiceClarificationScreen } from './components/VoiceClarificationScreen';
import { FeedbackScreen } from './components/FeedbackScreen';
import { Toaster } from './components/ui/sonner';
import { WasteCategory } from './types/waste';

type ViewMode = 'environment' | 'recognition' | 'voice' | 'feedback';

export default function App() {
  const [currentView, setCurrentView] = useState<ViewMode>('environment');
  const [selectedCategory, setSelectedCategory] = useState<WasteCategory | null>(null);
  const [recyclingValue, setRecyclingValue] = useState<string>('');

  return (
    <div className="min-h-screen bg-[#101214]">
      {/* Main Content Area */}
      <div>
        <motion.div
          key={currentView}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
          {currentView === 'environment' && (
            <EnvironmentView 
              onNavigateToVoice={() => setCurrentView('voice')}
              onNavigateToFeedback={(category, value) => {
                setSelectedCategory(category);
                setRecyclingValue(value);
                setCurrentView('feedback');
              }}
            />
          )}
          {currentView === 'voice' && <VoiceClarificationScreen />}
          {currentView === 'feedback' && (
            <FeedbackScreen 
              category={selectedCategory} 
              recyclingValue={recyclingValue}
              onStartNewScan={() => {
                setCurrentView('environment');
                setSelectedCategory(null);
                setRecyclingValue('');
              }}
            />
          )}
        </motion.div>
      </div>

      {/* Toast Notifications */}
      <Toaster position="top-center" richColors />
    </div>
  );
}
