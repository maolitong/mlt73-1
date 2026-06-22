import { Atom, Activity, Cpu, Maximize2 } from 'lucide-react';
import { useMoleculeStore } from '@/stores/moleculeStore';
import { useRendererStore } from '@/stores/rendererStore';
import { useUIStore } from '@/stores/uiStore';
import { useMeasurement } from '@/hooks/useMeasurement';

export function StatusBar() {
  const { molecule, selectedAtomIds } = useMoleculeStore();
  const { mode, showHydrogens, colorScheme } = useRendererStore();
  const { measurementMode, measurementAtomBuffer } = useUIStore();
  const { measurements } = useMeasurement();

  const modeLabels: Record<string, string> = {
    'ball-stick': '球棍模型',
    'space-fill': '空间填充',
    'ribbon': '带状模型',
  };

  const colorSchemeLabels: Record<string, string> = {
    'element': '元素颜色',
    'charge': '电荷着色',
    'residue': '残基颜色',
    'chain': '链颜色',
  };

  return (
    <div className="h-8 bg-[#0a0e1a]/95 backdrop-blur-md border-t border-cyan-500/20 flex items-center px-4 text-xs text-gray-500 z-40">
      <div className="flex items-center gap-6">
        {molecule && (
          <>
            <div className="flex items-center gap-1.5">
              <Atom size={12} className="text-cyan-400" />
              <span>{molecule.name}</span>
              <span className="text-gray-600">|</span>
              <span className="text-cyan-400 font-mono">{molecule.formula}</span>
            </div>

            <div className="flex items-center gap-3">
              <StatusItem label="原子" value={molecule.metadata.atomCount} />
              <StatusItem label="键" value={molecule.metadata.bondCount} />
            </div>
          </>
        )}

        {selectedAtomIds.length > 0 && (
          <div className="flex items-center gap-1.5 text-green-400">
            <Activity size={12} />
            <span>已选 {selectedAtomIds.length} 个原子</span>
          </div>
        )}

        {measurementMode && (
          <div className="flex items-center gap-1.5 text-yellow-400">
            <Cpu size={12} className="animate-pulse" />
            <span>
              {measurementMode === 'bond-length' && '键长测量中...'}
              {measurementMode === 'bond-angle' && '键角测量中...'}
              {measurementMode === 'dihedral' && '二面角测量中...'}
            </span>
            <span className="text-yellow-500">
              ({measurementAtomBuffer.length} 个原子已选)
            </span>
          </div>
        )}
      </div>

      <div className="flex-1" />

      <div className="flex items-center gap-6">
        {measurements.length > 0 && (
          <div className="text-cyan-400">
            测量: {measurements.length} 项
          </div>
        )}

        <div className="flex items-center gap-3">
          <span className="text-gray-600">|</span>
          <span>{modeLabels[mode]}</span>
          <span className="text-gray-600">|</span>
          <span>{colorSchemeLabels[colorScheme]}</span>
          <span className="text-gray-600">|</span>
          <span>
            {showHydrogens ? '显示H' : '隐藏H'}
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-gray-600">
          <Maximize2 size={12} />
          <span>拖拽旋转 · 滚轮缩放 · 右键平移</span>
        </div>
      </div>
    </div>
  );
}

function StatusItem({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center gap-1">
      <span className="text-gray-600">{label}:</span>
      <span className="text-white font-medium">{value}</span>
    </div>
  );
}
