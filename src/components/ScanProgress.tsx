import { motion } from 'motion/react';
import { Terminal, Shield, Cpu, Lock, Smartphone, Database, Zap } from 'lucide-react';
import { scanningSteps } from '../data';
import { useEffect, useState } from 'react';

interface ScanProgressProps {
  onComplete: () => void;
}

export function ScanProgress({ onComplete }: ScanProgressProps) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  useEffect(() => {
    // Simulate progression through the scanning steps
    const interval = setInterval(() => {
      setCurrentStepIndex((prev) => {
        if (prev >= scanningSteps.length - 1) {
          clearInterval(interval);
          setTimeout(onComplete, 1000);
          return prev;
        }
        return prev + 1;
      });
    }, 1200);

    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <div className="flex flex-col items-center justify-center h-full w-full max-w-2xl mx-auto p-8">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full bg-[#1E293B] border border-slate-700/50 shadow-xl rounded-2xl p-8 overflow-hidden relative"
      >
        <div className="absolute top-0 left-0 w-full h-1 bg-slate-800">
          <motion.div 
            className="h-full bg-blue-500"
            animate={{ width: `${((currentStepIndex + 1) / scanningSteps.length) * 100}%` }}
            transition={{ ease: "easeInOut" }}
          />
        </div>

        <div className="flex items-center space-x-4 mb-8">
          <div className="p-3 bg-blue-500/10 rounded-lg">
            <Smartphone className="w-8 h-8 text-blue-400" />
          </div>
          <div>
            <h2 className="text-2xl font-mono text-slate-100">Diagnostic Scan in Progress</h2>
            <p className="text-slate-400 font-mono text-sm">Do not disconnect the device...</p>
          </div>
        </div>

        <div className="space-y-4">
          {scanningSteps.map((step, index) => {
            const isCompleted = index < currentStepIndex;
            const isCurrent = index === currentStepIndex;
            const isPending = index > currentStepIndex;

            return (
              <div key={step.id} className="flex items-center space-x-4">
                <div className="w-8 flex justify-center">
                  {isCompleted ? (
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
                      <div className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center">
                        <div className="w-2 h-2 rounded-full bg-emerald-500" />
                      </div>
                    </motion.div>
                  ) : isCurrent ? (
                    <div className="w-5 h-5 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
                  ) : (
                    <div className="w-2 h-2 rounded-full bg-slate-700" />
                  )}
                </div>
                <span className={`font-mono text-sm ${
                  isCompleted ? 'text-slate-300' : 
                  isCurrent ? 'text-blue-400' : 
                  'text-slate-600'
                }`}>
                  {step.label}
                </span>
                
                {isCompleted && (
                  <motion.span 
                    initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                    className="text-xs font-mono text-emerald-500 ml-auto"
                  >
                    OK
                  </motion.span>
                )}
              </div>
            );
          })}
        </div>

        {/* Terminal output simulation */}
        <div className="mt-8 bg-[#020617] border border-slate-800 rounded-xl p-4 font-mono text-xs text-slate-500 h-24 overflow-hidden relative">
          <div className="absolute inset-0 bg-gradient-to-t from-[#020617] to-transparent pointer-events-none" />
          <motion.div
            animate={{ y: [0, -20] }}
            transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
          >
            <p>[sys] requesting lockdown ticket...</p>
            <p>[sys] pairing validated.</p>
            <p>[auth] reading chipid: 0x8110</p>
            <p>[auth] ECID: 0x00008110001A2B3C</p>
            <p>[sys] pulling diagnostics payload...</p>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
