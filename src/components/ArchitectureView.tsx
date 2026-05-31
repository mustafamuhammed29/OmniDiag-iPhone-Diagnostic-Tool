import { motion } from 'motion/react';
import { Layers, Server, Code2, Cpu, HardDrive } from 'lucide-react';

export function ArchitectureView() {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-4xl mx-auto w-full p-8 h-full overflow-y-auto text-slate-300 font-sans"
    >
      <h1 className="text-3xl font-bold text-white mb-2 font-mono">System Architecture Blueprint</h1>
      <p className="text-slate-400 mb-8 font-mono text-sm border-b border-slate-700/50 pb-4">
        OmniDiag v2.0 - Production-Grade iPhone Diagnostic System
      </p>

      <section className="mb-10">
        <h2 className="text-xl font-semibold text-emerald-400 flex items-center mb-4">
          <Layers className="w-5 h-5 mr-2" /> 1. DCAL (Device Communication Abstraction Layer)
        </h2>
        <div className="bg-[#1E293B] shadow-lg border border-slate-700/50 rounded-2xl p-5">
          <ul className="space-y-3 text-sm text-slate-300 leading-relaxed">
            <li><strong>Primary Communication Engine:</strong> <code className="bg-slate-800 px-1 rounded text-blue-400">Apple Mobile Device Service (AMDS)</code> on Windows Native OS.</li>
            <li><strong>Cross-Platform Fallback:</strong> <code className="bg-slate-800 px-1 rounded text-emerald-400">libimobiledevice</code> compatibility layer.</li>
            <li><strong>Internal Protocol Routing:</strong> <code className="bg-slate-800 px-1 rounded text-pink-400">usbmux</code> protocol handled entirely within the abstraction layer, preventing direct raw socket manipulation.</li>
            <li><strong>iOS Service Layers:</strong> Strict adherence to Apple's structured XML/Plist responses through <code className="bg-slate-800 px-1 rounded">lockdown</code> (Identity) and <code className="bg-slate-800 px-1 rounded">diagnostics</code> (System) services.</li>
          </ul>
        </div>
      </section>

      <section className="mb-10">
        <h2 className="text-xl font-semibold text-blue-400 flex items-center mb-4">
          <Server className="w-5 h-5 mr-2" /> 2. Hybrid Detection & Event Distribution
        </h2>
        <div className="bg-[#1E293B] shadow-lg border border-slate-700/50 rounded-2xl p-5 text-xs font-mono overflow-x-auto text-blue-300 leading-relaxed">
          <pre>
{`[ iPhone (USB) ] <--> [ AMDS / OS USB Driver ]
                             | (usbmux protocol handled internally)
[==================== NODE.JS EXPERT CORE ==================]
|                                                           |
| 1. usbService.ts         (DCAL Abstraction Layer)         |
|    ├─> OS-level USB event notifications (Primary)         |
|    ├─> Adaptive polling mechanism (Secondary/Sandbox)     |
|                                                           |
| 2. diagnosticService.ts  (Service Abstraction)            |
|    ├─> lockdown service (Pairs & reads raw plist data)    |
|    └─> diagnostics service (Battery/hardware tests)       |
|                                                           |
| 3. deviceService.ts      (Finite State Machine)           |
|    ├─> manages: DISCONNECTED -> CONNECTING -> READY       |
|    └─> translates system state into UI events             |
[===========================================================]
                             | (Socket.IO Event Distribution)
                             | -> device_connected
                             | -> device_profile_ready
                             | -> device_disconnected
[=========== REACT FRONTEND (UI Updates on State Chg) ======]`}
          </pre>
        </div>
      </section>

      <section className="mb-10">
        <h2 className="text-xl font-semibold text-purple-400 flex items-center mb-4">
          <Code2 className="w-5 h-5 mr-2" /> 3. State Management & Reliability
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-[#1E293B] shadow-lg border border-slate-700/50 p-4 rounded-2xl">
            <h3 className="font-bold text-white mb-2 flex items-center text-sm"><HardDrive className="w-4 h-4 mr-2"/> Strict State Machine</h3>
            <p className="text-xs text-slate-400">Device lifecycle strictly managed through deterministic states: <code className="text-pink-400">DISCONNECTED, CONNECTING, AUTHENTICATING, READY, SCANNING, COMPLETE, ERROR</code>.</p>
          </div>
          <div className="bg-[#1E293B] shadow-lg border border-slate-700/50 p-4 rounded-2xl">
            <h3 className="font-bold text-white mb-2 flex items-center text-sm"><Cpu className="w-4 h-4 mr-2"/> Hybrid Reliability</h3>
            <p className="text-xs text-slate-400">Event-driven OS notifications handle immediate attach/detach. If events drop, a controlled adaptive polling system recovers the missing state changes securely.</p>
          </div>
          <div className="bg-[#1E293B] shadow-lg border border-slate-700/50 p-4 rounded-2xl">
            <h3 className="font-bold text-white mb-2 flex items-center text-sm"><ShieldCheckIcon className="w-4 h-4 mr-2"/> Plist-Based Interaction</h3>
            <p className="text-xs text-slate-400">Backend strictly parses normalized iOS service Plists. No assumptions are ever made regarding direct memory, binary patches, or filesystem writes.</p>
          </div>
          <div className="bg-[#1E293B] shadow-lg border border-slate-700/50 p-4 rounded-2xl">
            <h3 className="font-bold text-white mb-2 flex items-center text-sm"><UsbIcon className="w-4 h-4 mr-2"/> Real-Time Distribution</h3>
            <p className="text-xs text-slate-400">Socket.IO mediates validated state machine changes, enforcing separation of concerns between OS-level USB connections and the frontend React UI.</p>
          </div>
        </div>
      </section>
      
      <div className="pb-10 font-mono text-xs text-slate-600 text-center">
        /// SYSTEM ARCHITECTURE FINAL // EOF ///
      </div>
    </motion.div>
  );
}

// Simple icons for local use
function UsbIcon(props: any) {
  return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="10" cy="7" r="1"/><circle cx="10" cy="17" r="1"/><circle cx="14" cy="12" r="1"/><path d="M18 12h-4"/><path d="M10 7H6v10h4"/><path d="M3 12h3"/></svg>
}

function ShieldCheckIcon(props: any) {
  return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>
}
