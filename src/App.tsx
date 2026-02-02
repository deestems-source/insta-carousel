
import React, { useState } from 'react';
import { PostImage, CanvasConfig, AspectRatio, TextStyle, TextPosition, TextAlignment, BackgroundStyle } from './types';
import { suggestCaption } from './services/geminiService';
import PhotoCanvas from './components/PhotoCanvas';

const POPULAR_COLORS = [
  { name: 'Белый', value: '#ffffff' },
  { name: 'Черный', value: '#000000' },
  { name: 'Кремовый', value: '#FDF5E6' },
  { name: 'Шалфей', value: '#B2AC88' },
  { name: 'Терракота', value: '#E2725B' },
  { name: 'Песочный', value: '#D2B48C' },
  { name: 'Графит', value: '#2C3E50' },
  { name: 'Пудра', value: '#FFD1DC' },
];

const App: React.FC = () => {
  const [images, setImages] = useState<PostImage[]>([]);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [config, setConfig] = useState<CanvasConfig>({
    aspectRatio: AspectRatio.PORTRAIT,
    fontSize: 50,
    gradientIntensity: 0.7,
    textColor: '#ffffff',
    fontFamily: 'modern',
    position: 'bottom',
    alignment: 'center',
    bgStyle: 'gradient',
    username: '',
    letterSpacing: 0
  });
  const [isGenerating, setIsGenerating] = useState(false);

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files) as File[];
      const newImages: PostImage[] = newFiles.map((file) => ({
        id: Math.random().toString(36).substring(2, 11),
        file,
        previewUrl: URL.createObjectURL(file),
        caption: 'Ваш текст здесь',
      }));
      setImages((prev) => {
        const updated = [...prev, ...newImages];
        if (prev.length === 0 && newImages.length > 0) setActiveIndex(0);
        return updated;
      });
    }
  };

  const handleSuggest = async () => {
    const currentImg = images[activeIndex];
    if (!currentImg) return;
    setIsGenerating(true);
    try {
      const imageSource = currentImg.processedUrl || await fileToBase64(currentImg.file);
      const suggestion = await suggestCaption(imageSource);
      setImages(prev => prev.map(img => img.id === currentImg.id ? { ...img, caption: suggestion } : img));
    } catch (err) { console.error(err); } finally { setIsGenerating(false); }
  };

  const handleShare = async () => {
    const currentImg = images[activeIndex];
    if (!currentImg || !currentImg.processedUrl) return;
    try {
      const response = await fetch(currentImg.processedUrl);
      const blob = await response.blob();
      const file = new File([blob], `slide-${activeIndex + 1}.jpg`, { type: 'image/jpeg' });
      if (navigator.share) await navigator.share({ files: [file] });
      else {
        const link = document.createElement('a');
        link.download = `slide-${activeIndex + 1}.jpg`;
        link.href = currentImg.processedUrl;
        link.click();
      }
    } catch (err) { console.error(err); }
  };

  const fontNames: Record<TextStyle, string> = {
    modern: 'Современный',
    classic: 'Классика',
    bold: 'Акцент',
    typewriter: 'Машинка'
  };

  const posNames: Record<TextPosition, string> = {
    top: 'Сверху',
    center: 'Центр',
    bottom: 'Снизу'
  };

  const alignNames: Record<TextAlignment, string> = {
    left: 'Слева',
    center: 'Центр',
    right: 'Справа'
  };

  const bgNames: Record<BackgroundStyle, string> = {
    gradient: 'Градиент',
    box: 'Плашка',
    none: 'Без фона'
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-950 text-slate-100">
      <aside className="w-full md:w-[400px] p-6 border-b md:border-b-0 md:border-r border-slate-800 flex flex-col gap-6 overflow-y-auto max-h-screen">
        <header>
          <h1 className="text-2xl font-black italic tracking-tighter bg-gradient-to-br from-indigo-400 via-purple-500 to-pink-500 bg-clip-text text-transparent uppercase">
            ИНСТА КАРУСЕЛЬ
          </h1>
          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">Редактор контента с ИИ</p>
        </header>

        <label className="flex flex-col items-center justify-center w-full h-20 border-2 border-dashed rounded-2xl border-slate-800 hover:border-purple-500 hover:bg-slate-900/50 transition-all cursor-pointer group">
          <span className="text-xs font-bold text-slate-400 group-hover:text-purple-400 uppercase tracking-widest">+ Загрузить слайды</span>
          <input type="file" className="hidden" multiple onChange={handleFileUpload} accept="image/*" />
        </label>

        {images.length > 0 && (
          <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-left-4 duration-500">
            {/* ТЕКСТ СЛАЙДА */}
            <section className="space-y-3">
              <div className="flex justify-between items-center">
                <h3 className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Текст слайда</h3>
                <button onClick={handleSuggest} disabled={isGenerating} className="text-[10px] font-bold text-purple-400 hover:text-purple-300 disabled:opacity-50">
                   {isGenerating ? 'ИИ думает...' : '✨ Магия ИИ'}
                </button>
              </div>
              <textarea
                className="w-full bg-slate-900 border border-slate-800 rounded-xl p-4 text-sm focus:ring-2 focus:ring-purple-500 outline-none min-h-[100px] resize-none"
                value={images[activeIndex].caption}
                onChange={(e) => setImages(prev => prev.map(img => img.id === images[activeIndex].id ? { ...img, caption: e.target.value } : img))}
                placeholder="Введите ваш текст..."
              />
            </section>

            {/* ЦВЕТ ТЕКСТА */}
            <section className="space-y-3">
              <h3 className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Цвет текста</h3>
              <div className="flex flex-wrap gap-3">
                {POPULAR_COLORS.map((color) => (
                  <button
                    key={color.value}
                    onClick={() => setConfig(p => ({ ...p, textColor: color.value }))}
                    className={`w-7 h-7 rounded-full border-2 transition-all hover:scale-110 ${config.textColor === color.value ? 'border-purple-500 scale-125 ring-2 ring-purple-500/20' : 'border-slate-800'}`}
                    style={{ backgroundColor: color.value }}
                    title={color.name}
                  />
                ))}
                <div className="relative w-7 h-7">
                  <input 
                    type="color" 
                    value={config.textColor}
                    onChange={(e) => setConfig(p => ({ ...p, textColor: e.target.value }))}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                  />
                  <div className="w-full h-full rounded-full bg-gradient-to-tr from-red-500 via-green-500 to-blue-500 border-2 border-slate-800 pointer-events-none"></div>
                </div>
              </div>
            </section>

            {/* ТИПОГРАФИКА */}
            <section className="space-y-4">
              <h3 className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Типографика</h3>
              <div className="grid grid-cols-2 gap-2">
                {(['modern', 'classic', 'bold', 'typewriter'] as TextStyle[]).map(f => (
                  <button
                    key={f}
                    onClick={() => setConfig(p => ({ ...p, fontFamily: f }))}
                    className={`py-3 text-[10px] uppercase font-bold rounded-xl border transition-all ${config.fontFamily === f ? 'bg-purple-600 border-purple-500 text-white' : 'bg-slate-900 border-slate-800 text-slate-500'}`}
                  >
                    {fontNames[f]}
                  </button>
                ))}
              </div>
              
              <div className="flex gap-2">
                {(['left', 'center', 'right'] as TextAlignment[]).map(a => (
                  <button
                    key={a}
                    onClick={() => setConfig(p => ({ ...p, alignment: a }))}
                    className={`flex-1 py-2 text-[10px] font-bold rounded-lg border transition-all ${config.alignment === a ? 'bg-slate-100 text-slate-900' : 'bg-slate-900 border-slate-800 text-slate-500'}`}
                  >
                    {alignNames[a].toUpperCase()}
                  </button>
                ))}
              </div>
            </section>

            {/* СТИЛЬ И ПОЗИЦИЯ */}
            <section className="space-y-4">
               <h3 className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Стиль и Позиция</h3>
               <div className="flex gap-2">
                {(['top', 'center', 'bottom'] as TextPosition[]).map(pos => (
                  <button
                    key={pos}
                    onClick={() => setConfig(p => ({ ...p, position: pos }))}
                    className={`flex-1 py-2 text-[10px] font-bold rounded-lg border transition-all ${config.position === pos ? 'bg-indigo-600 border-indigo-500' : 'bg-slate-900 border-slate-800 text-slate-500'}`}
                  >
                    {posNames[pos].toUpperCase()}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-2">
                {(['gradient', 'box', 'none'] as BackgroundStyle[]).map(s => (
                  <button
                    key={s}
                    onClick={() => setConfig(p => ({ ...p, bgStyle: s }))}
                    className={`py-2 text-[10px] font-bold rounded-lg border transition-all ${config.bgStyle === s ? 'bg-pink-600 border-pink-500' : 'bg-slate-900 border-slate-800 text-slate-500'}`}
                  >
                    {bgNames[s].toUpperCase()}
                  </button>
                ))}
              </div>

              <div className="space-y-4 pt-2">
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] text-slate-500 font-bold uppercase"><span>Размер шрифта</span><span>{config.fontSize}%</span></div>
                  <input type="range" min="10" max="150" value={config.fontSize} onChange={(e) => setConfig(p => ({ ...p, fontSize: parseInt(e.target.value) }))} className="w-full h-1 bg-slate-800 rounded-lg appearance-none accent-purple-500" />
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] text-slate-500 font-bold uppercase"><span>Яркость фона</span><span>{Math.round(config.gradientIntensity * 100)}%</span></div>
                  <input type="range" min="0" max="100" value={config.gradientIntensity * 100} onChange={(e) => setConfig(p => ({ ...p, gradientIntensity: parseInt(e.target.value)/100 }))} className="w-full h-1 bg-slate-800 rounded-lg appearance-none accent-purple-500" />
                </div>
              </div>
            </section>

            {/* БРЕНДИНГ */}
            <section className="space-y-2">
              <h3 className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Брендинг</h3>
              <input
                type="text"
                placeholder="@ваш_ник"
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2 text-sm focus:ring-1 focus:ring-purple-500 outline-none"
                value={config.username}
                onChange={(e) => setConfig(p => ({ ...p, username: e.target.value }))}
              />
            </section>
          </div>
        )}

        <div className="mt-auto space-y-2 pt-6">
          {images.length > 0 && (
            <>
              <button onClick={handleShare} className="w-full py-4 bg-white text-black rounded-2xl font-black text-xs uppercase tracking-tighter hover:scale-[1.02] transition-transform">
                Экспорт текущего слайда
              </button>
              <button onClick={() => {
                images.forEach((img, i) => {
                  const link = document.createElement('a');
                  link.download = `carousel-${i+1}.jpg`;
                  link.href = img.processedUrl || '';
                  link.click();
                });
              }} className="w-full py-3 border border-slate-800 text-slate-400 rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-slate-900 transition-colors">
                Скачать всё сразу
              </button>
            </>
          )}
        </div>
      </aside>

      <main className="flex-1 p-4 md:p-12 flex flex-col items-center justify-center gap-6 relative bg-slate-900 overflow-hidden">
        {images.length > 0 ? (
          <div className="w-full max-w-lg flex flex-col gap-8 z-10">
            <div className="relative">
               <PhotoCanvas
                image={images[activeIndex]}
                config={config}
                onProcessed={(url) => setImages(p => p.map(img => img.id === images[activeIndex].id ? { ...img, processedUrl: url } : img))}
                className="mx-auto max-h-[75vh] ring-1 ring-white/10"
              />
              
              <div className="absolute top-1/2 -left-6 -right-6 -translate-y-1/2 flex justify-between">
                <button onClick={() => setActiveIndex(p => Math.max(0, p - 1))} className={`p-3 bg-white/5 backdrop-blur-xl rounded-full text-white border border-white/10 ${activeIndex === 0 ? 'opacity-0' : 'opacity-100'}`}>
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M15 19l-7-7 7-7"/></svg>
                </button>
                <button onClick={() => setActiveIndex(p => Math.min(images.length - 1, p + 1))} className={`p-3 bg-white/5 backdrop-blur-xl rounded-full text-white border border-white/10 ${activeIndex === images.length - 1 ? 'opacity-0' : 'opacity-100'}`}>
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>
                </button>
              </div>
            </div>

            <div className="flex gap-3 overflow-x-auto py-4 px-2 no-scrollbar justify-center">
              {images.map((img, idx) => (
                <button
                  key={img.id}
                  onClick={() => setActiveIndex(idx)}
                  className={`w-12 h-12 flex-shrink-0 rounded-lg overflow-hidden border-2 transition-all ${activeIndex === idx ? 'border-purple-500 scale-110 shadow-lg shadow-purple-500/20' : 'border-transparent opacity-40'}`}
                >
                  <img src={img.previewUrl} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center space-y-6">
            <div className="w-20 h-20 bg-slate-800/50 rounded-3xl flex items-center justify-center mx-auto ring-1 ring-white/5">
              <svg className="w-10 h-10 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
            </div>
            <h2 className="text-2xl font-black tracking-tighter text-slate-400 italic uppercase">Загрузите фото</h2>
            <p className="text-sm text-slate-500">Начните создавать свою историю</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
