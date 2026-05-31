import { useState } from 'react';
import { AppView } from './types';
import { DeviceScanner } from './components/DeviceScanner';
import { ArchitectureView } from './components/ArchitectureView';
import { Activity, BookOpen, Settings, Info } from 'lucide-react';

export default function App() {
  const [view, setView] = useState<AppView>('simulation');

  return (
    <div className="flex h-screen w-full bg-[#0F172A] text-slate-200 font-sans overflow-hidden">
      {/* Sidebar Navigation */}
      <div className="w-64 bg-[#1E293B] border-r border-slate-700/50 flex flex-col shadow-xl z-10">
        <div className="p-6 border-b border-slate-700/50">
          <div className="flex items-center text-blue-500 font-bold text-xl tracking-tight">
            <Activity className="w-6 h-6 mr-2" />
            OMNIDIAG
          </div>
          <p className="text-[10px] uppercase tracking-wider text-slate-500 mt-1 font-mono">
            Diagnostic Terminal v1.2
          </p>
        </div>
        
        <div className="flex-grow p-4 space-y-2">
          <button 
            onClick={() => setView('simulation')}
            className={`w-full flex items-center px-4 py-3 rounded-lg font-mono text-sm transition-colors ${
              view === 'simulation' 
                ? 'bg-blue-600/10 text-blue-400 border border-blue-500/20' 
                : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200 border border-transparent'
            }`}
          >
            <Activity className="w-4 h-4 mr-3" />
            Diagnostic Tool
          </button>
          
          <button 
            onClick={() => setView('architecture')}
            className={`w-full flex items-center px-4 py-3 rounded-lg font-mono text-sm transition-colors ${
              view === 'architecture' 
                ? 'bg-purple-600/10 text-purple-400 border border-purple-500/20' 
                : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200 border border-transparent'
            }`}
          >
            <BookOpen className="w-4 h-4 mr-3" />
            Architecture Ref
          </button>
        </div>

        <div className="p-4 border-t border-slate-700/50">
          <button className="w-full flex items-center px-4 py-2 text-slate-500 hover:text-slate-300 text-sm font-mono">
            <Settings className="w-4 h-4 mr-3" />
            Settings
          </button>
          <button className="w-full flex items-center px-4 py-2 text-slate-500 hover:text-slate-300 text-sm font-mono mt-1">
            <Info className="w-4 h-4 mr-3" />
            About
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-grow flex flex-col relative overflow-hidden bg-[#0F172A]">
        <div className="absolute inset-0 bg-[url('https://transparenttextures.com/patterns/carbon-fibre.png')] opacity-5 pointer-events-none mix-blend-overlay"></div>
        {view === 'simulation' ? <DeviceScanner /> : <ArchitectureView />}
      </div>
    </div>
  );
}
