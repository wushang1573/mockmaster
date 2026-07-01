import { useEffect, useState } from 'react';

interface TranscriptProps {
  text: string;
  isSpeaking: boolean;
}

export function Transcript({ text, isSpeaking }: TranscriptProps) {
  const [displayed, setDisplayed] = useState('');
  const [cursorVisible, setCursorVisible] = useState(true);

  // Typewriter effect: ~35ms per character
  useEffect(() => {
    if (!isSpeaking || !text) {
      setDisplayed(text);
      setCursorVisible(false);
      return;
    }

    let index = 0;
    const interval = setInterval(() => {
      if (index <= text.length) {
        setDisplayed(text.slice(0, index));
        index++;
      } else {
        clearInterval(interval);
        setCursorVisible(false);
      }
    }, 35);

    return () => clearInterval(interval);
  }, [text, isSpeaking]);

  // Blink cursor while typing
  useEffect(() => {
    if (!cursorVisible) return;
    const blinkInterval = setInterval(() => {
      setCursorVisible((prev) => !prev);
    }, 500);
    return () => clearInterval(blinkInterval);
  }, [cursorVisible]);

  if (!text && !displayed) {
    return null;
  }

  return (
    <div className="relative pl-4 border-l-2 border-[#2B4C7E]">
      <p className="font-serif text-[0.95rem] leading-relaxed text-[#1A1A2E]">
        {displayed}
        {isSpeaking && cursorVisible && (
          <span className="inline-block w-[2px] h-[1.1em] bg-[#2B4C7E] align-middle ml-[1px]" />
        )}
      </p>
    </div>
  );
}
