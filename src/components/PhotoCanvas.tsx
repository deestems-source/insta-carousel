
import React, { useEffect, useRef } from 'react';
import { PostImage, CanvasConfig, AspectRatio } from '../types';

interface PhotoCanvasProps {
  image: PostImage;
  config: CanvasConfig;
  onProcessed: (url: string) => void;
  className?: string;
}

const PhotoCanvas: React.FC<PhotoCanvasProps> = ({ image, config, onProcessed, className }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = image.previewUrl;

    img.onload = () => {
      let width = 1080;
      let height = 1080;

      if (config.aspectRatio === AspectRatio.PORTRAIT) height = 1350;
      else if (config.aspectRatio === AspectRatio.STORY) height = 1920;

      canvas.width = width;
      canvas.height = height;

      // 1. Draw Background Image
      const scale = Math.max(width / img.width, height / img.height);
      const x = (width - img.width * scale) / 2;
      const y = (height - img.height * scale) / 2;
      ctx.drawImage(img, x, y, img.width * scale, img.height * scale);

      // 2. Apply Effects (Gradient)
      if (config.bgStyle === 'gradient') {
        const gradH = height * 0.45;
        const startY = config.position === 'top' ? 0 : (config.position === 'bottom' ? height - gradH : height/2 - gradH/2);
        const endY = config.position === 'top' ? gradH : (config.position === 'bottom' ? height : height/2 + gradH/2);
        
        const gradient = ctx.createLinearGradient(0, startY, 0, endY);
        if (config.position === 'top') {
          gradient.addColorStop(0, `rgba(0,0,0,${config.gradientIntensity})`);
          gradient.addColorStop(1, 'rgba(0,0,0,0)');
        } else {
          gradient.addColorStop(0, 'rgba(0,0,0,0)');
          gradient.addColorStop(1, `rgba(0,0,0,${config.gradientIntensity})`);
        }
        ctx.fillStyle = gradient;
        ctx.fillRect(0, startY, width, gradH);
      }

      // 3. Text Setup
      const fontMap = {
        modern: 'Inter',
        classic: 'Playfair Display',
        bold: 'Montserrat',
        typewriter: 'JetBrains Mono'
      };
      
      const baseSize = width / 18;
      const fontSize = baseSize * (config.fontSize / 50);
      ctx.font = `${config.fontFamily === 'bold' ? '900' : '600'} ${fontSize}px "${fontMap[config.fontFamily]}"`;
      ctx.textAlign = config.alignment;
      ctx.textBaseline = 'middle';
      ctx.fillStyle = config.textColor;

      const padding = width * 0.08;
      const maxWidth = width - padding * 2;
      const words = image.caption.split(' ');
      const lines = [];
      let currentLine = '';

      for (let n = 0; n < words.length; n++) {
        let testLine = currentLine + words[n] + ' ';
        let metrics = ctx.measureText(testLine);
        if (metrics.width > maxWidth && n > 0) {
          lines.push(currentLine);
          currentLine = words[n] + ' ';
        } else {
          currentLine = testLine;
        }
      }
      lines.push(currentLine);

      const lineHeight = fontSize * 1.3;
      const totalTextH = lines.length * lineHeight;
      
      let textY = padding + totalTextH / 2; // Top
      if (config.position === 'center') textY = height / 2 - totalTextH / 2 + lineHeight / 2;
      if (config.position === 'bottom') textY = height - padding - totalTextH + lineHeight / 2;

      let textX = padding;
      if (config.alignment === 'center') textX = width / 2;
      if (config.alignment === 'right') textX = width - padding;

      // 4. Draw Background Box if needed
      if (config.bgStyle === 'box') {
        ctx.save();
        lines.forEach((line, i) => {
          const m = ctx.measureText(line);
          const bgW = m.width + 40;
          const bgH = lineHeight;
          let bgX = textX;
          if (config.alignment === 'center') bgX = textX - bgW / 2;
          if (config.alignment === 'right') bgX = textX - bgW;

          ctx.fillStyle = `rgba(0,0,0,${config.gradientIntensity})`;
          roundRect(ctx, bgX, textY + (i * lineHeight) - bgH/2, bgW, bgH, 12);
          ctx.fill();
        });
        ctx.restore();
      }

      // 5. Draw the actual text
      ctx.fillStyle = config.textColor;
      lines.forEach((line, i) => {
        ctx.fillText(line.trim(), textX, textY + (i * lineHeight));
      });

      // 6. Draw Username / Watermark
      if (config.username) {
        ctx.font = `500 ${width/40}px Inter`;
        ctx.globalAlpha = 0.5;
        ctx.textAlign = 'center';
        ctx.fillText(config.username.startsWith('@') ? config.username : `@${config.username}`, width / 2, height - (padding / 2.5));
        ctx.globalAlpha = 1.0;
      }

      onProcessed(canvas.toDataURL('image/jpeg', 0.92));
    };
  }, [image.previewUrl, image.caption, config]);

  function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
    if (w < 2 * r) r = w / 2;
    if (h < 2 * r) r = h / 2;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  return (
    <div className={`relative overflow-hidden rounded-2xl shadow-2xl bg-slate-800 aspect-[${config.aspectRatio.replace(':', '/')}] ${className}`}>
        <canvas ref={canvasRef} className="w-full h-full object-contain" />
    </div>
  );
};

export default PhotoCanvas;
