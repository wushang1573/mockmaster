import { useState, useCallback, useRef, useEffect } from 'react';

export function useSpeechSynthesis() {
  const [isSupported] = useState(() => {
    return typeof window !== 'undefined' && !!window.speechSynthesis;
  });
  const [isSpeaking, setIsSpeaking] = useState(false);

  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const pendingTextRef = useRef<string | null>(null);

  const getChineseVoice = useCallback((): SpeechSynthesisVoice | null => {
    const voices = window.speechSynthesis.getVoices();
    return (
      voices.find((v) => v.lang.startsWith('zh')) ??
      voices.find((v) => v.default) ??
      null
    );
  }, []);

  // Ensure voices are loaded (Chrome loads voices asynchronously)
  useEffect(() => {
    if (isSupported) {
      window.speechSynthesis.getVoices();
    }
  }, [isSupported]);

  const speak = useCallback(
    (inputText: string) => {
      if (!isSupported || !inputText) {
        return;
      }

      // Stop any current speech
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(inputText);
      utterance.lang = 'zh-CN';

      const voice = getChineseVoice();
      if (voice) {
        utterance.voice = voice;
      }

      utterance.onstart = () => {
        setIsSpeaking(true);
      };

      utterance.onend = () => {
        setIsSpeaking(false);
        utteranceRef.current = null;

        // Speak pending text if queued
        if (pendingTextRef.current) {
          const nextText = pendingTextRef.current;
          pendingTextRef.current = null;
          speak(nextText);
        }
      };

      utterance.onerror = () => {
        setIsSpeaking(false);
        utteranceRef.current = null;

        // Try to speak pending text on error
        if (pendingTextRef.current) {
          const nextText = pendingTextRef.current;
          pendingTextRef.current = null;
          speak(nextText);
        }
      };

      utteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);
    },
    [isSupported, getChineseVoice],
  );

  const stop = useCallback(() => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
    utteranceRef.current = null;
  }, []);

  const toggle = useCallback(
    (inputText?: string) => {
      if (isSpeaking) {
        stop();
      } else if (inputText) {
        speak(inputText);
      }
    },
    [isSpeaking, speak, stop],
  );

  return {
    isSupported,
    isSpeaking,
    speak,
    stop,
    toggle,
  };
}
