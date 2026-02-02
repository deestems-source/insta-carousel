
export interface PostImage {
  id: string;
  file: File;
  previewUrl: string;
  caption: string;
  processedUrl?: string;
}

export enum AspectRatio {
  SQUARE = '1:1',
  PORTRAIT = '4:5',
  STORY = '9:16'
}

export type TextStyle = 'modern' | 'classic' | 'bold' | 'typewriter';
export type TextPosition = 'top' | 'center' | 'bottom';
export type TextAlignment = 'left' | 'center' | 'right';
export type BackgroundStyle = 'gradient' | 'box' | 'none';

export interface CanvasConfig {
  aspectRatio: AspectRatio;
  fontSize: number;
  gradientIntensity: number;
  textColor: string;
  fontFamily: TextStyle;
  position: TextPosition;
  alignment: TextAlignment;
  bgStyle: BackgroundStyle;
  username: string;
  letterSpacing: number;
}
