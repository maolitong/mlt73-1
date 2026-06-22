import { useEffect } from 'react';
import { Toolbar } from '@/components/Toolbar/Toolbar';
import { SidePanel } from '@/components/SidePanel/SidePanel';
import { StatusBar } from '@/components/StatusBar/StatusBar';
import { MoleculeScene } from '@/renderer/MoleculeScene';
import { useMoleculeStore } from '@/stores/moleculeStore';
import { getSampleMolecule } from '@/assets/samples';
import { parseMolecule } from '@/parser';

export function Workbench() {
  const { molecule, setMolecule, isLoading, error } = useMoleculeStore();

  useEffect(() => {
    const content = getSampleMolecule('caffeine');
    const mol = parseMolecule(content, 'mol');
    setMolecule(mol);
  }, [setMolecule]);

  return (
    <div className="h-screen w-screen flex flex-col bg-[#0a0e1a] overflow-hidden">
      <Toolbar />

      <div className="flex-1 flex relative overflow-hidden">
        <div className="flex-1 relative">
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-[#0a0e1a]/80 z-30">
              <div className="text-center">
                <div className="w-12 h-12 border-4 border-cyan-500/30 border-t-cyan-400 rounded-full animate-spin mx-auto mb-4" />
                <p className="text-gray-400">加载分子中...</p>
              </div>
            </div>
          )}

          {error && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 bg-red-500/20 border border-red-500/50 text-red-400 px-4 py-2 rounded-lg text-sm">
              {error}
            </div>
          )}

          {molecule && (
            <MoleculeScene molecule={molecule} />
          )}

          {!molecule && !isLoading && (
            <div className="absolute inset-0 flex items-center justify-center z-20">
              <div className="text-center">
                <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-cyan-500/20 to-purple-500/20 flex items-center justify-center border border-cyan-500/30">
                  <svg className="w-12 h-12 text-cyan-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <circle cx="12" cy="12" r="3" />
                    <circle cx="12" cy="5" r="2" />
                    <circle cx="12" cy="19" r="2" />
                    <circle cx="5" cy="12" r="2" />
                    <circle cx="19" cy="12" r="2" />
                    <line x1="12" y1="7" x2="12" y2="9" />
                    <line x1="12" y1="15" x2="12" y2="17" />
                    <line x1="7" y1="12" x2="9" y2="12" />
                    <line x1="15" y1="12" x2="17" y2="12" />
                  </svg>
                </div>
                <h2 className="text-2xl font-semibold text-white mb-2">分子可视化工作台</h2>
                <p className="text-gray-500 mb-6">支持 PDB / MOL / SDF 格式</p>
                <p className="text-sm text-gray-600">点击顶部「文件」菜单上传分子文件</p>
              </div>
            </div>
          )}

          <div className="absolute bottom-4 left-4 z-20 pointer-events-none">
            <div className="bg-[#0d1220]/80 backdrop-blur-sm border border-cyan-500/20 rounded-lg px-3 py-2 text-xs text-gray-400 space-y-1">
              <div className="flex items-center gap-2">
                <span className="w-4 h-4 rounded-full bg-cyan-500/30 flex items-center justify-center">L</span>
                <span>左键拖动旋转</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-4 h-4 rounded-full bg-purple-500/30 flex items-center justify-center">R</span>
                <span>右键拖动平移</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-4 h-4 rounded-full bg-green-500/30 flex items-center justify-center">S</span>
                <span>滚轮缩放</span>
              </div>
            </div>
          </div>
        </div>

        <SidePanel />
      </div>

      <StatusBar />
    </div>
  );
}
