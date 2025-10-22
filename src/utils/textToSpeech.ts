// Text-to-Speech utility using Web Speech API
export class TextToSpeechService {
  private synthesis: SpeechSynthesis;
  private voice: SpeechSynthesisVoice | null = null;

  constructor() {
    this.synthesis = window.speechSynthesis;
    this.initVoice();
  }

  // Initialize preferred voice (English)
  private initVoice() {
    const loadVoices = () => {
      const voices = this.synthesis.getVoices();
      // Prefer English voices
      this.voice = voices.find(v => v.lang.startsWith('en')) || voices[0] || null;
    };

    // Voices may load asynchronously
    if (this.synthesis.onvoiceschanged !== undefined) {
      this.synthesis.onvoiceschanged = loadVoices;
    }
    loadVoices();
  }

  // Speak text with optional callbacks
  speak(text: string, onEnd?: () => void, onError?: (error: Error) => void) {
    // Cancel any ongoing speech
    this.synthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    
    // Set voice if available
    if (this.voice) {
      utterance.voice = this.voice;
    }

    // Configure speech parameters
    utterance.rate = 1.0; // Normal speed
    utterance.pitch = 1.0; // Normal pitch
    utterance.volume = 1.0; // Full volume

    // Set up callbacks
    if (onEnd) {
      utterance.onend = onEnd;
    }

    if (onError) {
      utterance.onerror = (event) => {
        onError(new Error(`Speech error: ${event.error}`));
      };
    }

    // Speak
    this.synthesis.speak(utterance);
  }

  // Cancel current speech
  cancel() {
    this.synthesis.cancel();
  }

  // Check if speech synthesis is supported
  static isSupported(): boolean {
    return 'speechSynthesis' in window;
  }
}

// Singleton instance
let ttsInstance: TextToSpeechService | null = null;

export const getTTSService = (): TextToSpeechService => {
  if (!ttsInstance) {
    ttsInstance = new TextToSpeechService();
  }
  return ttsInstance;
};

// Helper function to announce waste category
export const announceWasteCategory = (category: string, itemName?: string) => {
  if (!TextToSpeechService.isSupported()) {
    console.warn('Text-to-Speech is not supported in this browser');
    return;
  }

  const tts = getTTSService();
  
  const categoryMap: Record<string, string> = {
    recyclable: 'Recyclable Waste',
    food: 'Food Waste',
    general: 'General Waste',
    hazardous: 'Hazardous Waste',
  };

  const categoryName = categoryMap[category] || category;
  const message = itemName 
    ? `Detected: ${itemName}. This is ${categoryName}.`
    : `This is ${categoryName}.`;

  tts.speak(message);
};

// Helper function to say thank you
export const sayThankYou = () => {
  if (!TextToSpeechService.isSupported()) {
    console.warn('Text-to-Speech is not supported in this browser');
    return;
  }

  const tts = getTTSService();
  tts.speak('Thank you for helping our planet! Great job on sorting correctly.');
};
