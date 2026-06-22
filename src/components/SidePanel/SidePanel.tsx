import {
  Info,
  Atom,
  Ruler,
  Settings,
  X,
  ChevronDown,
  ChevronUp,
  Trash2,
  Eye,
  EyeOff,
} from 'lucide-react';
import { useMoleculeStore } from '@/stores/moleculeStore';
import { useRendererStore } from '@/stores/rendererStore';
import { useUIStore } from '@/stores/uiStore';
import { useMeasurement } from '@/hooks/useMeasurement';
import type { MeasurementType, ColorScheme } from '@/types';

export function SidePanel() {
  const { sidePanelOpen, sidePanelTab, setSidePanelTab } = useUIStore();
  const { molecule, selectedAtomIds, clearSelection } = useMoleculeStore();

  const tabs = [
    { id: 'info' as const, label: '信息', icon: <Info size={16} /> },
    { id: 'atoms' as const, label: '原子', icon: <Atom size={16} /> },
    { id: 'measurements' as const, label: '测量', icon: <Ruler size={16} /> },
    { id: 'settings' as const, label: '设置', icon: <Settings size={16} /> },
  ];

  if (!sidePanelOpen) return null;

  return (
    <div className="w-80 h-full bg-[#0d1220]/90 backdrop-blur-md border-l border-cyan-500/20 flex flex-col z-40">
      <div className="flex border-b border-cyan-500/20">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSidePanelTab(tab.id)}
            className={`flex-1 flex flex-col items-center gap-1 py-3 text-xs transition-all ${
              sidePanelTab === tab.id
                ? 'text-cyan-400 border-b-2 border-cyan-400 bg-cyan-500/5'
                : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {sidePanelTab === 'info' && <InfoTab />}
        {sidePanelTab === 'atoms' && <AtomsTab />}
        {sidePanelTab === 'measurements' && <MeasurementsTab />}
        {sidePanelTab === 'settings' && <SettingsTab />}
      </div>
    </div>
  );
}

function InfoTab() {
  const { molecule } = useMoleculeStore();

  if (!molecule) {
    return (
      <div className="text-center text-gray-500 py-8">
        <Atom size={48} className="mx-auto mb-3 opacity-30" />
        <p>暂无分子数据</p>
        <p className="text-sm mt-1">请上传或加载示例分子</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-gradient-to-br from-cyan-500/10 to-purple-500/10 rounded-xl p-4 border border-cyan-500/20">
        <h3 className="text-lg font-semibold text-white mb-1">{molecule.name}</h3>
        <p className="text-cyan-400 font-mono text-lg">{molecule.formula}</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <StatCard label="原子数" value={molecule.metadata.atomCount.toString()} />
        <StatCard label="化学键" value={molecule.metadata.bondCount.toString()} />
        {molecule.metadata.molecularWeight && (
          <StatCard
            label="分子量"
            value={`${molecule.metadata.molecularWeight.toFixed(2)} g/mol`}
          />
        )}
        <StatCard label="格式" value={molecule.metadata.format.toUpperCase()} />
      </div>

      <div className="bg-[#121a2e]/50 rounded-lg p-3 border border-cyan-500/10">
        <h4 className="text-sm font-medium text-gray-300 mb-2">元素组成</h4>
        <div className="flex flex-wrap gap-2">
          {getElementCounts(molecule.atoms.map(a => a.element)).map(([element, count]) => (
            <div
              key={element}
              className="flex items-center gap-1 px-2 py-1 bg-[#1a2540] rounded-md text-xs"
            >
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: getElementColor(element) }}
              />
              <span className="text-gray-300">{element}</span>
              <span className="text-gray-500">×{count}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-[#121a2e]/50 rounded-lg p-3 border border-cyan-500/10">
      <div className="text-xs text-gray-500 mb-1">{label}</div>
      <div className="text-white font-semibold">{value}</div>
    </div>
  );
}

function getElementCounts(elements: string[]): [string, number][] {
  const counts: Record<string, number> = {};
  elements.forEach(el => {
    counts[el] = (counts[el] || 0) + 1;
  });
  return Object.entries(counts).sort((a, b) => b[1] - a[1]);
}

function getElementColor(element: string): string {
  const colors: Record<string, string> = {
    H: '#FFFFFF', C: '#909090', N: '#3050F8', O: '#FF0D0D',
    F: '#90E050', Cl: '#1FF01F', Br: '#A62929', I: '#940094',
    P: '#FF8000', S: '#FFFF30', B: '#FFB5B5',
  };
  return colors[element] || '#FF69B4';
}

function AtomsTab() {
  const { molecule, selectedAtomIds, toggleAtomSelection, clearSelection } = useMoleculeStore();
  const { showHydrogens, setShowHydrogens } = useRendererStore();

  if (!molecule) {
    return (
      <div className="text-center text-gray-500 py-8">
        <Atom size={48} className="mx-auto mb-3 opacity-30" />
        <p>暂无原子数据</p>
      </div>
    );
  }

  const displayAtoms = showHydrogens
    ? molecule.atoms
    : molecule.atoms.filter(a => a.element !== 'H');

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm text-gray-400">
          显示 {displayAtoms.length} 个原子
          {selectedAtomIds.length > 0 && ` (已选 ${selectedAtomIds.length})`}
        </span>
        <div className="flex gap-2">
          <button
            onClick={() => setShowHydrogens(!showHydrogens)}
            className="p-1.5 rounded text-gray-400 hover:text-white hover:bg-cyan-500/10 transition-colors"
            title={showHydrogens ? '隐藏氢原子' : '显示氢原子'}
          >
            {showHydrogens ? <Eye size={14} /> : <EyeOff size={14} />}
          </button>
          {selectedAtomIds.length > 0 && (
            <button
              onClick={clearSelection}
              className="p-1.5 rounded text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
              title="清除选择"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      <div className="space-y-1 max-h-96 overflow-y-auto">
        {displayAtoms.map((atom) => (
          <div
            key={atom.id}
            onClick={() => toggleAtomSelection(atom.id)}
            className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-all ${
              selectedAtomIds.includes(atom.id)
                ? 'bg-cyan-500/20 border border-cyan-500/40'
                : 'bg-[#121a2e]/30 border border-transparent hover:bg-[#1a2540]'
            }`}
          >
            <div
              className="w-5 h-5 rounded-full flex-shrink-0"
              style={{ backgroundColor: getElementColor(atom.element) }}
            />
            <div className="flex-1 min-w-0">
              <div className="text-sm text-white truncate">
                {atom.name || atom.element}
                <span className="text-gray-500 text-xs ml-1">#{atom.id + 1}</span>
              </div>
              <div className="text-xs text-gray-500 font-mono">
                {atom.x.toFixed(2)}, {atom.y.toFixed(2)}, {atom.z.toFixed(2)}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function MeasurementsTab() {
  const { measurements, removeMeasurement, clearMeasurements, measurementMode, requiredAtomCount, measurementAtomBuffer } = useMeasurement();
  const { setMeasurementMode } = useUIStore();

  const measureTypes: { value: MeasurementType; label: string; desc: string }[] = [
    { value: 'bond-length', label: '键长', desc: '选择 2 个原子' },
    { value: 'bond-angle', label: '键角', desc: '选择 3 个原子' },
    { value: 'dihedral', label: '二面角', desc: '选择 4 个原子' },
  ];

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <h4 className="text-sm font-medium text-gray-300">测量工具</h4>
        {measureTypes.map((type) => (
          <button
            key={type.value}
            onClick={() => setMeasurementMode(type.value)}
            className={`w-full text-left p-3 rounded-lg transition-all ${
              measurementMode === type.value
                ? 'bg-green-500/20 border border-green-500/40'
                : 'bg-[#121a2e]/50 border border-cyan-500/10 hover:bg-[#1a2540]'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className={`font-medium ${measurementMode === type.value ? 'text-green-400' : 'text-white'}`}>
                {type.label}
              </span>
              <Ruler size={14} className={measurementMode === type.value ? 'text-green-400' : 'text-gray-500'} />
            </div>
            <div className="text-xs text-gray-500 mt-1">{type.desc}</div>
            {measurementMode === type.value && (
              <div className="mt-2 text-xs text-green-400">
                已选择 {measurementAtomBuffer.length}/{requiredAtomCount} 个原子
              </div>
            )}
          </button>
        ))}
        {measurementMode && (
          <button
            onClick={() => setMeasurementMode(null)}
            className="w-full py-2 text-sm text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
          >
            取消测量模式
          </button>
        )}
      </div>

      <div className="border-t border-cyan-500/10 pt-4">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-sm font-medium text-gray-300">
            测量历史 ({measurements.length})
          </h4>
          {measurements.length > 0 && (
            <button
              onClick={clearMeasurements}
              className="text-xs text-gray-500 hover:text-red-400 transition-colors flex items-center gap-1"
            >
              <Trash2 size={12} />
              清空
            </button>
          )}
        </div>

        {measurements.length === 0 ? (
          <div className="text-center text-gray-500 py-6 text-sm">
            <Ruler size={32} className="mx-auto mb-2 opacity-30" />
            <p>暂无测量数据</p>
          </div>
        ) : (
          <div className="space-y-2">
            {measurements.map((m, index) => (
              <div
                key={m.id}
                className="bg-[#121a2e]/50 rounded-lg p-3 border border-cyan-500/10"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-gray-300">
                    #{index + 1} {getMeasurementLabel(m.type)}
                  </span>
                  <button
                    onClick={() => removeMeasurement(m.id)}
                    className="text-gray-500 hover:text-red-400 transition-colors"
                  >
                    <X size={14} />
                  </button>
                </div>
                <div className="text-xl font-mono text-cyan-400">
                  {m.value.toFixed(3)}
                  <span className="text-sm text-gray-500 ml-1">{m.unit}</span>
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  原子: {m.atomIds.map(id => id + 1).join(' - ')}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function getMeasurementLabel(type: MeasurementType): string {
  switch (type) {
    case 'bond-length': return '键长';
    case 'bond-angle': return '键角';
    case 'dihedral': return '二面角';
  }
}

function SettingsTab() {
  const {
    colorScheme, setColorScheme,
    showBonds, setShowBonds,
    showLabels, setShowLabels,
    showHydrogens, setShowHydrogens,
    bondRadius, setBondRadius,
    atomScale, setAtomScale,
    showAxes, setShowAxes,
    showGrid, setShowGrid,
    autoRotate, setAutoRotate,
    rotationSpeed, setRotationSpeed,
    resetSettings,
  } = useRendererStore();

  const colorSchemes: { value: ColorScheme; label: string }[] = [
    { value: 'element', label: '元素颜色' },
    { value: 'charge', label: '电荷着色' },
    { value: 'residue', label: '残基颜色' },
    { value: 'chain', label: '链颜色' },
  ];

  return (
    <div className="space-y-5">
      <SettingSection title="显示设置">
        <ToggleSetting
          label="显示化学键"
          value={showBonds}
          onChange={setShowBonds}
        />
        <ToggleSetting
          label="显示原子标签"
          value={showLabels}
          onChange={setShowLabels}
        />
        <ToggleSetting
          label="显示氢原子"
          value={showHydrogens}
          onChange={setShowHydrogens}
        />
        <ToggleSetting
          label="显示坐标轴"
          value={showAxes}
          onChange={setShowAxes}
        />
        <ToggleSetting
          label="显示网格"
          value={showGrid}
          onChange={setShowGrid}
        />
        <ToggleSetting
          label="自动旋转"
          value={autoRotate}
          onChange={setAutoRotate}
        />
      </SettingSection>

      <SettingSection title="颜色方案">
        <div className="grid grid-cols-2 gap-2">
          {colorSchemes.map((scheme) => (
            <button
              key={scheme.value}
              onClick={() => setColorScheme(scheme.value)}
              className={`px-3 py-2 rounded-lg text-sm transition-all ${
                colorScheme === scheme.value
                  ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/40'
                  : 'bg-[#121a2e]/50 text-gray-400 border border-cyan-500/10 hover:bg-[#1a2540]'
              }`}
            >
              {scheme.label}
            </button>
          ))}
        </div>
      </SettingSection>

      <SettingSection title="大小参数">
        <SliderSetting
          label="原子缩放"
          value={atomScale}
          min={0.1}
          max={2.0}
          step={0.05}
          onChange={setAtomScale}
        />
        <SliderSetting
          label="键半径"
          value={bondRadius}
          min={0.05}
          max={0.4}
          step={0.01}
          onChange={setBondRadius}
        />
        {autoRotate && (
          <SliderSetting
            label="旋转速度"
            value={rotationSpeed}
            min={0.1}
            max={5.0}
            step={0.1}
            onChange={setRotationSpeed}
          />
        )}
      </SettingSection>

      <button
        onClick={resetSettings}
        className="w-full py-2 text-sm text-gray-400 hover:text-white border border-cyan-500/20 rounded-lg hover:bg-cyan-500/5 transition-all"
      >
        重置所有设置
      </button>
    </div>
  );
}

function SettingSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-3">
      <h4 className="text-sm font-medium text-gray-300">{title}</h4>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

function ToggleSetting({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between py-1">
      <span className="text-sm text-gray-400">{label}</span>
      <button
        onClick={() => onChange(!value)}
        className={`w-10 h-5 rounded-full transition-all relative ${
          value ? 'bg-cyan-500' : 'bg-[#2a3a4a]'
        }`}
      >
        <div
          className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all ${
            value ? 'left-5' : 'left-0.5'
          }`}
        />
      </button>
    </div>
  );
}

function SliderSetting({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-sm text-gray-400">{label}</span>
        <span className="text-xs text-cyan-400 font-mono">{value.toFixed(2)}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full h-1.5 bg-[#2a3a4a] rounded-lg appearance-none cursor-pointer accent-cyan-500"
      />
    </div>
  );
}
