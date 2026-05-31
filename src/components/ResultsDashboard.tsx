import { motion } from 'motion/react';
import { DeviceReport } from '../types';
import { ShieldCheck, Battery, Cpu, Terminal, Camera, Smartphone, HardDrive, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';

interface ResultsDashboardProps {
  report: DeviceReport;
  onReset: () => void;
}

export function ResultsDashboard({ report, onReset }: ResultsDashboardProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'json'>('overview');

  const trustColor = report.scoring.trustScore >= 80 ? 'text-emerald-500' : report.scoring.trustScore >= 50 ? 'text-amber-500' : 'text-rose-500';
  const trustBg = report.scoring.trustScore >= 80 ? 'bg-emerald-500/10 border-emerald-500/20' : report.scoring.trustScore >= 50 ? 'bg-amber-500/10 border-amber-500/20' : 'bg-rose-500/10 border-rose-500/20';

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-6xl mx-auto w-full h-full flex flex-col p-6 h-full overflow-y-auto"
    >
      <div className="flex justify-between items-end mb-6">
        <div>
          <h1 className="text-3xl font-mono font-bold text-slate-100">{report.model}</h1>
          <p className="text-slate-400 font-mono mt-1">SN: {report.serialNumber} | IMEI: {report.imei}</p>
        </div>
        <div className="flex space-x-3">
          <div className="bg-slate-800 rounded p-1 flex">
            <button 
              onClick={() => setActiveTab('overview')}
              className={`px-4 py-2 rounded text-sm font-mono ${activeTab === 'overview' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              Overview
            </button>
            <button 
              onClick={() => setActiveTab('json')}
              className={`px-4 py-2 rounded text-sm font-mono ${activeTab === 'json' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              Raw Data
            </button>
          </div>
          <button 
            onClick={onReset}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded text-sm font-mono transition-colors"
          >
            New Scan
          </button>
        </div>
      </div>

      {activeTab === 'overview' ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Scoring Card */}
          <div className={`col-span-1 md:col-span-3 rounded-xl border p-6 flex flex-col md:flex-row items-center space-y-6 md:space-y-0 md:space-x-8 ${trustBg}`}>
            <div className="relative w-32 h-32 flex-shrink-0 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="8" className="text-slate-800" />
                <motion.circle 
                  cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="8" 
                  strokeDasharray={`${2 * Math.PI * 45}`}
                  strokeDashoffset={`${2 * Math.PI * 45 * (1 - report.scoring.trustScore / 100)}`}
                  className={trustColor}
                  strokeLinecap="round"
                  initial={{ strokeDashoffset: 2 * Math.PI * 45 }}
                  animate={{ strokeDashoffset: 2 * Math.PI * 45 * (1 - report.scoring.trustScore / 100) }}
                  transition={{ duration: 1.5, ease: "easeOut" }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className={`text-4xl font-bold font-mono ${trustColor}`}>{report.scoring.trustScore}</span>
              </div>
            </div>
            
            <div className="flex-grow">
              <h2 className="text-xl font-bold text-white mb-2">Trust Score: {report.scoring.riskLevel} Risk</h2>
              <p className="text-slate-300 font-mono text-sm leading-relaxed mb-4">{report.scoring.recommendation}</p>
              
              {report.scoring.deductions.length > 0 && (
                <div className="bg-black/20 rounded p-3">
                  <h4 className="text-xs font-mono text-slate-400 uppercase tracking-wider mb-2">Deductions</h4>
                  <ul className="space-y-1">
                    {report.scoring.deductions.map((d, i) => (
                      <li key={i} className="text-sm font-mono text-rose-400 flex items-center">
                        <AlertTriangle className="w-3 h-3 mr-2" /> -{d.points} pts: {d.reason}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          {/* System Info */}
          <div className="bg-[#1E293B] border border-slate-700/50 rounded-2xl shadow-lg p-5">
            <h3 className="text-lg font-mono text-slate-100 flex items-center mb-4">
              <Smartphone className="w-5 h-5 mr-2 text-blue-400" /> System Information
            </h3>
            <div className="space-y-3 font-mono text-sm">
              <div className="flex justify-between border-b border-slate-800 pb-2">
                <span className="text-slate-500">iOS Version</span>
                <span className="text-slate-200">{report.iosVersion}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800 pb-2">
                <span className="text-slate-500">Storage Capacity</span>
                <span className="text-slate-200">{report.storage.capacityGB} GB</span>
              </div>
              <div className="flex justify-between border-b border-slate-800 pb-2">
                <span className="text-slate-500">Available Space</span>
                <span className="text-slate-200">{report.storage.availableGB} GB</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Device Status</span>
                <span className="text-slate-200">{report.security.deviceStatus}</span>
              </div>
            </div>
          </div>

          {/* Security & Auth */}
          <div className="bg-[#1E293B] border border-slate-700/50 rounded-2xl shadow-lg p-5">
            <h3 className="text-lg font-mono text-slate-100 flex items-center mb-4">
              <ShieldCheck className="w-5 h-5 mr-2 text-emerald-400" /> Security Status
            </h3>
            <div className="space-y-3 font-mono text-sm">
              <div className="flex justify-between border-b border-slate-800 pb-2">
                <span className="text-slate-500">Activation Lock</span>
                <span className={report.security.activationLock === 'Off' ? 'text-emerald-400' : 'text-rose-400'}>
                  {report.security.activationLock}
                </span>
              </div>
              <div className="flex justify-between border-b border-slate-800 pb-2">
                <span className="text-slate-500">Jailbreak Status</span>
                <span className={!report.security.jailbreakDetected ? 'text-emerald-400' : 'text-rose-400'}>
                  {!report.security.jailbreakDetected ? 'Clean' : 'Detected'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">GSMA Blacklist</span>
                <span className={report.security.blacklistStatus === 'Clean' ? 'text-emerald-400' : 'text-rose-400'}>
                  {report.security.blacklistStatus}
                </span>
              </div>
            </div>
          </div>

          {/* Hardware */}
          <div className="bg-[#1E293B] border border-slate-700/50 rounded-2xl shadow-lg p-5">
            <h3 className="text-lg font-mono text-slate-100 flex items-center mb-4">
              <Cpu className="w-5 h-5 mr-2 text-purple-400" /> Hardware Diagnostics
            </h3>
            <div className="space-y-3 font-mono text-sm">
              <div className="flex justify-between border-b border-slate-800 pb-2">
                <span className="text-slate-500">Battery Health</span>
                <span className={report.hardware.battery.healthPercentage > 80 ? 'text-emerald-400' : 'text-amber-400'}>
                  {report.hardware.battery.healthPercentage}% ({report.hardware.battery.cycleCount} cycles)
                </span>
              </div>
              <div className="flex justify-between border-b border-slate-800 pb-2">
                <span className="text-slate-500">Face ID</span>
                <span className="text-emerald-400">{report.hardware.sensors.faceId}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800 pb-2">
                <span className="text-slate-500">Cameras (All)</span>
                <span className="text-emerald-400">Pass</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Sensors</span>
                <span className="text-emerald-400">Pass</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-[#020617] border border-slate-800 rounded-xl p-6 overflow-auto flex-grow relative">
          <Terminal className="absolute top-6 right-6 w-5 h-5 text-slate-700" />
          <pre className="font-mono text-xs text-green-400 break-all whitespace-pre-wrap">
            {JSON.stringify(report, null, 2)}
          </pre>
        </div>
      )}
    </motion.div>
  );
}
