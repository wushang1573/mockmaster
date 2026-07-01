/**
 * Detects whether the current browser supports Speech Recognition and/or
 * Speech Synthesis APIs.
 */
export function detectSpeechSupport(): {
  recognition: boolean;
  synthesis: boolean;
} {
  const recognition = !!(
    window.SpeechRecognition || window.webkitSpeechRecognition
  );
  const synthesis = typeof window !== 'undefined' && !!window.speechSynthesis;
  return { recognition, synthesis };
}

/**
 * Returns the preferred locale for speech, defaulting to 'zh-CN'.
 */
export function getPreferredLanguage(): 'zh-CN' | 'en-US' {
  if (typeof navigator === 'undefined') {
    return 'zh-CN';
  }
  const lang = navigator.language.toLowerCase();
  return lang.startsWith('zh') ? 'zh-CN' : 'en-US';
}

/**
 * Returns the list of available synthesis voices, if speech synthesis is supported.
 */
export function getDefaultVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !window.speechSynthesis) {
    return [];
  }
  return window.speechSynthesis.getVoices();
}
