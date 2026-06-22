import { useRef, useState } from 'react';
import {
  Upload,
  Download,
  Ruler,
  RotateCcw,
  Atom,
  Box,
  Layers,
  Settings,
  ChevronDown,
  FileText,
  Image,
  Copy,
  X,
} from 'lucide-react';
import { useMoleculeStore } from '@/stores/moleculeStore';
import { useRendererStore } from '@/stores/rendererStore';
import { useUIStore } from '@/stores/uiStore';
import { loadMoleculeFromFile } from '@/parser';
import { exportPNG, exportSelectionJSON, copySelectionToClipboard } from '@/utils/export';
import { sampleMoleculeNames, getSampleMolecule } from '@/assets/samples';
import { parseMolecule } from '@/parser';
import type { RenderMode } from '@/types';
import type { MoleculeFormat } from '@/parser';
import type { MeasurementType } from '@/types';

export function Toolbar() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { molecule, selectedAtomIds, setMolecule, setLoading, setError } = useMoleculeStore();
  const { mode, setMode, resetSettings } = useRendererStore();
  const { toggleSidePanel, measurementMode, setMeasurementMode, clearMeasurementBuffer } = useUIStore();

  const [showFileMenu, setShowFileMenu] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [showMeasureMenu, setShowMeasureMenu] = useState(false);
  const [showSamplesMenu, setShowSamplesMenu] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setError(null);

    try {
      const mol = await loadMoleculeFromFile(file);
      setMolecule(mol);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load molecule');
    } finally {
      setLoading(false);
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleLoadSample = (key: string) => {
    const content = getSampleMolecule(key);
    const mol = parseMolecule(content, 'mol');
    setMolecule(mol);
    setShowSamplesMenu(false);
  };

  const handleExportPNG = () => {
    const canvas = document.querySelector('canvas');
    if (canvas) {
      exportPNG(canvas, `${molecule?.name || 'molecule'}.png`);
    }
    setShowExportMenu(false);
  };

  const handleExportSelectionJSON = () => {
    if (molecule && selectedAtomIds.length > 0) {
      exportSelectionJSON(molecule, selectedAtomIds, 'selection.json');
    }
    setShowExportMenu(false);
  };

  const handleCopySelection = async () => {
    if (molecule) {
      await copySelectionToClipboard(molecule, selectedAtomIds);
    }
    setShowExportMenu(false);
  };

  const handleModeChange = (newMode: RenderMode) => {
    setMode(newMode);
  };

  const handleMeasurementMode = (type: MeasurementType | null) => {
    if (type === null) {
      setMeasurementMode(null);
      clearMeasurementBuffer();
    } else {
      setMeasurementMode(type);
    }
    setShowMeasureMenu(false);
  };

  const renderModes: { value: RenderMode; label: string; icon: React.ReactNode }[] = [
    { value: 'ball-stick', label: '球棍模型', icon: <Atom size={18} /> },
    { value: 'space-fill', label: '空间填充', icon: <Box size={18} /> },
    { value: 'ribbon', label: '带状模型', icon: <Layers size={18} /> },
  ];

  const measureTypes: { value: MeasurementType; label: string }[] = [
    { value: 'bond-length', label: '键长测量' },
    { value: 'bond-angle', label: '键角测量' },
    { value: 'dihedral', label: '二面角测量' },
  ];

  return (
    <div className="h-14 bg-[#0d1220]/90 backdrop-blur-md border-b border-cyan-500/20 flex items-center px-4 gap-2 z-50 relative">
      <div className="flex items-center gap-2 pr-4 border-r border-cyan-500/20">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-purple-500 flex items-center justify-center">
          <Atom size={18} className="text-white" />
        </div>
        <span className="text-white font-semibold text-lg tracking-wide">
          MolView
        </span>
      </div>

      <div className="relative">
        <button
          onClick={() => { setShowFileMenu(!showFileMenu); setShowExportMenu(false); setShowMeasureMenu(false); setShowSamplesMenu(false); }}
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-gray-300 hover:bg-cyan-500/10 hover:text-cyan-400 transition-all text-sm"
        >
          <FileText size={16} />
          <span>文件</span>
          <ChevronDown size={14} />
        </button>
        {showFileMenu && (
          <div className="absolute top-full left-0 mt-1 w-48 bg-[#121a2e]/95 backdrop-blur-md border border-cyan-500/20 rounded-lg shadow-xl z-50 overflow-hidden">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full flex items-center gap-2 px-4 py-2.5 text-left text-gray-300 hover:bg-cyan-500/10 hover:text-cyan-400 transition-colors text-sm"
            >
              <Upload size={16} />
              上传文件
            </button>
            <button
              onClick={() => { setShowSamplesMenu(!showSamplesMenu); setShowFileMenu(false); }}
              className="w-full flex items-center gap-2 px-4 py-2.5 text-left text-gray-300 hover:bg-cyan-500/10 hover:text-cyan-400 transition-colors text-sm"
            >
              <Atom size={16} />
              示例分子
              <ChevronDown size={12} className="ml-auto" />
            </button>
          </div>
        )}
      </div>

      {showSamplesMenu && (
        <div className="absolute top-16 left-24 w-56 bg-[#121a2e]/95 backdrop-blur-md border border-cyan-500/20 rounded-lg shadow-xl z-50 overflow-hidden">
          <div className="px-3 py-2 text-xs text-gray-500 border-b border-cyan-500/10">示例分子</div>
          {sampleMoleculeNames.map((sample) => (
            <button
              key={sample.key}
              onClick={() => handleLoadSample(sample.key)}
              className="w-full px-4 py-2.5 text-left text-gray-300 hover:bg-cyan-500/10 hover:text-cyan-400 transition-colors text-sm"
            >
              <div className="font-medium">{sample.name}</div>
              <div className="text-xs text-gray-500">{sample.formula}</div>
            </button>
          ))}
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept=".pdb,.mol,.sdf,.sd"
        onChange={handleFileUpload}
        className="hidden"
      />

      <div className="h-6 w-px bg-cyan-500/20 mx-1" />

      <div className="flex items-center gap-1 bg-[#121a2e]/60 rounded-lg p-1">
        {renderModes.map(({ value, label, icon }) => (
          <button
            key={value}
            onClick={() => handleModeChange(value)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm transition-all ${
              mode === value
                ? 'bg-cyan-500/20 text-cyan-400 shadow-inner'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
            title={label}
          >
            {icon}
            <span className="hidden sm:inline">{label}</span>
          </button>
        ))}
      </div>

      <div className="h-6 w-px bg-cyan-500/20 mx-1" />

      <div className="relative">
        <button
          onClick={() => { setShowMeasureMenu(!showMeasureMenu); setShowFileMenu(false); setShowExportMenu(false); setShowSamplesMenu(false); }}
          className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all text-sm ${
            measurementMode
              ? 'bg-green-500/20 text-green-400'
              : 'text-gray-300 hover:bg-cyan-500/10 hover:text-cyan-400'
          }`}
        >
          <Ruler size={16} />
          <span>测量</span>
          <ChevronDown size={14} />
          {measurementMode && (
            <span className="absolute -top-1 -right-1 w-2 h-2 bg-green-400 rounded-full animate-pulse" />
          )}
        </button>
        {showMeasureMenu && (
          <div className="absolute top-full left-0 mt-1 w-48 bg-[#121a2e]/95 backdrop-blur-md border border-cyan-500/20 rounded-lg shadow-xl z-50 overflow-hidden">
            {measureTypes.map(({ value, label }) => (
              <button
                key={value}
                onClick={() => handleMeasurementMode(value)}
                className={`w-full flex items-center gap-2 px-4 py-2.5 text-left text-sm transition-colors ${
                  measurementMode === value
                    ? 'bg-green-500/10 text-green-400'
                    : 'text-gray-300 hover:bg-cyan-500/10 hover:text-cyan-400'
                }`}
              >
                {label}
              </button>
            ))}
            {measurementMode && (
              <>
                <div className="border-t border-cyan-500/10" />
                <button
                  onClick={() => handleMeasurementMode(null)}
                  className="w-full flex items-center gap-2 px-4 py-2.5 text-left text-red-400 hover:bg-red-500/10 transition-colors text-sm"
                >
                  <X size={14} />
                  取消测量
                </button>
              </>
            )}
          </div>
        )}
      </div>

      <div className="h-6 w-px bg-cyan-500/20 mx-1" />

      <div className="relative">
        <button
          onClick={() => { setShowExportMenu(!showExportMenu); setShowFileMenu(false); setShowMeasureMenu(false); setShowSamplesMenu(false); }}
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-gray-300 hover:bg-cyan-500/10 hover:text-cyan-400 transition-all text-sm"
        >
          <Download size={16} />
          <span>导出</span>
          <ChevronDown size={14} />
        </button>
        {showExportMenu && (
          <div className="absolute top-full left-0 mt-1 w-48 bg-[#121a2e]/95 backdrop-blur-md border border-cyan-500/20 rounded-lg shadow-xl z-50 overflow-hidden">
            <button
              onClick={handleExportPNG}
              className="w-full flex items-center gap-2 px-4 py-2.5 text-left text-gray-300 hover:bg-cyan-500/10 hover:text-cyan-400 transition-colors text-sm"
            >
              <Image size={16} />
              导出 PNG 图片
            </button>
            <button
              onClick={handleExportSelectionJSON}
              disabled={selectedAtomIds.length === 0}
              className={`w-full flex items-center gap-2 px-4 py-2.5 text-left transition-colors text-sm ${
                selectedAtomIds.length === 0
                  ? 'text-gray-600 cursor-not-allowed'
                  : 'text-gray-300 hover:bg-cyan-500/10 hover:text-cyan-400'
              }`}
            >
              <FileText size={16} />
              导出选区 JSON
            </button>
            <button
              onClick={handleCopySelection}
              disabled={selectedAtomIds.length === 0}
              className={`w-full flex items-center gap-2 px-4 py-2.5 text-left transition-colors text-sm ${
                selectedAtomIds.length === 0
                  ? 'text-gray-600 cursor-not-allowed'
                  : 'text-gray-300 hover:bg-cyan-500/10 hover:text-cyan-400'
              }`}
            >
              <Copy size={16} />
              复制选区信息
            </button>
          </div>
        )}
      </div>

      <div className="h-6 w-px bg-cyan-500/20 mx-1" />

      <button
        onClick={resetSettings}
        className="flex items-center gap-2 px-3 py-2 rounded-lg text-gray-300 hover:bg-cyan-500/10 hover:text-cyan-400 transition-all text-sm"
        title="重置视图"
      >
        <RotateCcw size={16} />
        <span className="hidden sm:inline">重置</span>
      </button>

      <div className="flex-1" />

      <button
        onClick={toggleSidePanel}
        className="flex items-center gap-2 px-3 py-2 rounded-lg text-gray-300 hover:bg-cyan-500/10 hover:text-cyan-400 transition-all text-sm"
      >
        <Settings size={16} />
        <span className="hidden sm:inline">设置</span>
      </button>
    </div>
  );
}
