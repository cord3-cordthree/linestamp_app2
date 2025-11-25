import React, { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { ImageUploader } from './components/ImageUploader';
import { EditorCanvas } from './components/EditorCanvas';
import { SettingsPanel } from './components/SettingsPanel';
import { PreviewList } from './components/PreviewList';
import { processCellImage } from './utils/imageProcessing';
import { Cell, AppSettings } from './types';
import { DEFAULT_SETTINGS } from './constants';
import { Grid, Trash2 } from 'lucide-react';

export default function App() {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [cells, setCells] = useState<Cell[]>([]);
  const [selectedCellId, setSelectedCellId] = useState<number | null>(null);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [isProcessing, setIsProcessing] = useState(false);

  // Re-process images when settings change
  useEffect(() => {
    if (!image || cells.length === 0) return;
    
    // We use a debounce or simply just process. 
    // Since this is a local heavy op, we might want to show loading state if it was async, 
    // but here it is synchronous canvas op.
    setCells((prevCells) =>
      prevCells.map((cell) => ({
        ...cell,
        dataUrl: processCellImage(cell, settings, image),
      }))
    );
  }, [
    settings.enableTransparent,
    settings.targetColor,
    settings.tolerance,
    settings.mode,
    settings.smoothEdges,
    settings.outputWidth,
    settings.outputHeight,
    // Note: 'image' dependency is handled by separate loaders
  ]);

  const handleImageLoad = (img: HTMLImageElement) => {
    setImage(img);
    setCells([]);
    setSelectedCellId(null);
  };

  const initializeGrid = useCallback(() => {
    if (!image) return;
    const { cols, rows } = settings;
    const cellWidth = Math.floor(image.width / cols);
    const cellHeight = Math.floor(image.height / rows);
    const newCells: Cell[] = [];

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const geo = {
          x: c * cellWidth,
          y: r * cellHeight,
          width: cellWidth,
          height: cellHeight,
        };
        newCells.push({
          id: Date.now() + r * cols + c,
          ...geo,
          name: `stamp_${String(newCells.length + 1).padStart(2, "0")}.png`,
          dataUrl: processCellImage(geo, settings, image),
        });
      }
    }
    setCells(newCells);
    setSelectedCellId(null);
  }, [image, settings]);

  const removeSelectedCell = () => {
    if (selectedCellId) {
      setCells((prev) => prev.filter((c) => c.id !== selectedCellId));
      setSelectedCellId(null);
    }
  };

  const removeAllCells = () => {
    if (window.confirm("すべての枠を削除してもよろしいですか？")) {
      setCells([]);
      setSelectedCellId(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col font-sans text-gray-800 bg-gray-50">
      <Header cells={cells} />

      <main className="flex-1 max-w-[1600px] w-full mx-auto p-4 md:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column: Canvas & Toolbar */}
        <div className="lg:col-span-8 flex flex-col gap-4 min-h-[600px]">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col h-full">
            
            {/* Canvas Toolbar */}
            <div className="p-3 border-b border-gray-100 flex flex-col gap-2 bg-gray-50/50">
              <div className="flex flex-wrap gap-2 justify-between items-center w-full">
                <div className="flex items-center gap-4">
                  <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                    操作エリア
                  </span>
                  {image && (
                    <div className="flex gap-2">
                      <button
                        onClick={initializeGrid}
                        className="text-xs bg-white border border-gray-300 hover:bg-gray-100 px-3 py-1.5 rounded flex items-center gap-1 shadow-sm transition-colors"
                      >
                        <Grid className="w-3 h-3" />
                        自動グリッド
                      </button>
                      <button
                        onClick={removeAllCells}
                        disabled={cells.length === 0}
                        className="text-xs bg-white border border-gray-300 hover:bg-red-50 hover:text-red-600 hover:border-red-200 disabled:opacity-50 px-3 py-1.5 rounded flex items-center gap-1 shadow-sm transition-colors"
                      >
                        <Trash2 className="w-3 h-3" />
                        全削除
                      </button>
                    </div>
                  )}
                </div>

                {selectedCellId && (
                  <div className="flex items-center gap-2 bg-blue-50 px-3 py-1 rounded-full border border-blue-100 animate-fadeIn">
                    <span className="text-xs text-blue-800 font-medium">
                      選択中:
                    </span>
                    <button
                      onClick={removeSelectedCell}
                      className="text-xs text-red-600 hover:text-red-700 hover:underline flex items-center gap-1 font-medium"
                    >
                      <Trash2 className="w-3 h-3" /> 削除
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Canvas Area */}
            <div className="flex-1 relative bg-slate-100 flex items-center justify-center p-4 overflow-auto min-h-[500px]">
               {!image ? (
                 <ImageUploader onImageLoad={handleImageLoad} />
               ) : (
                 <EditorCanvas 
                    image={image}
                    cells={cells}
                    setCells={setCells}
                    selectedCellId={selectedCellId}
                    setSelectedCellId={setSelectedCellId}
                    settings={settings}
                 />
               )}
            </div>
          </div>
        </div>

        {/* Right Column: Settings & Preview */}
        <div className="lg:col-span-4 flex flex-col gap-6 h-full">
          <SettingsPanel settings={settings} setSettings={setSettings} />
          
          <div className="flex-1 min-h-[300px] flex flex-col bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
             <PreviewList 
                cells={cells} 
                selectedCellId={selectedCellId} 
                setSelectedCellId={setSelectedCellId} 
                setCells={setCells}
                settings={settings}
             />
          </div>
        </div>

      </main>
    </div>
  );
}