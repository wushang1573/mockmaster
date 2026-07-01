export type SpeechState = 'idle' | 'recognizing' | 'recognized' | 'synthesizing' | 'error';

export interface SpeechConfig {
  lang: 'zh-CN' | 'en-US';
  rate: number;
  pitch: number;
  volume: number;
}

export interface RecognitionResult {
  text: string;
  confidence: number;
  isFinal: boolean;
}
