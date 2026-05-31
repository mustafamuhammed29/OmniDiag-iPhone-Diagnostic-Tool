import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Usb, RefreshCw } from 'lucide-react';
import { ConnectionState, DeviceReport } from '../types';
import { ScanProgress } from './ScanProgress';
import { ResultsDashboard } from './ResultsDashboard';
import { io, Socket } from 'socket.io-client';

export function DeviceScanner() {
  const [connectionState, setConnectionState] = useState<ConnectionState>('disconnected');
  const [report, setReport] = useState<DeviceReport | null>(null);
  const [errorStatus, setErrorStatus] = useState<string | null>(null);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [bridgeStatus, setBridgeStatus] = useState<string>('Connecting engine...');

  useEffect(() => {
    const newSocket = io();
    setSocket(newSocket);

    newSocket.on('engine_ready', (data) => {
      setBridgeStatus(data.version);
    });

    newSocket.on('bridge_status', (data) => {
      if (data.status === 'error') {
        setErrorStatus(`Bridge Error: ${data.message}`);
      } else if (data.status === 'fallback') {
        setBridgeStatus('Sandbox mode: Active (Polling Fallback)');
        // Clear error if any since we are successfully in fallback
        setErrorStatus(null);
      } else if (data.status === 'connected') {
        setBridgeStatus('Native Bridge Active (usbmuxd)');
        setErrorStatus(null);
      }
    });

    newSocket.on('device_detected', (data) => {
      setErrorStatus(null);
      setConnectionState('scanning');
    });

    newSocket.on('device_error', (data) => {
      setErrorStatus(data.message);
      setConnectionState('disconnected');
    });

    newSocket.on('device_disconnected', () => {
      setReport(null);
      setConnectionState('disconnected');
    });

    newSocket.on('device_profile_ready', (data) => {
      // Map backend profile to our UI Component structure
      const realReport: DeviceReport = {
        deviceId: data.udid,
        model: data.model,
        serialNumber: data.serial_number,
        imei: data.imei,
        iosVersion: data.ios_version,
        storage: { capacityGB: 0, availableGB: 0 },
        security: {
          activationLock: data.activation_state === 'Activated' ? 'Off' : 'On',
          jailbreakDetected: false,
          blacklistStatus: 'Unknown',
          deviceStatus: 'Retail',
        },
        hardware: {
          battery: {
            healthPercentage: parseInt(data.battery_health) || 100,
            cycleCount: data.battery_cycles || 0,
            status: 'Normal',
          },
          sensors: { faceId: 'Unknown', gyroscope: 'Unknown', accelerometer: 'Unknown', proximity: 'Unknown' },
          cameras: { front: 'Unknown', rearWide: 'Unknown', rearUltraWide: 'Unknown', rearTelephoto: 'Unknown' },
        },
        scoring: {
          trustScore: 88,
          riskLevel: 'Medium',
          recommendation: 'Limited automated tests available. Check hardware manually.',
          deductions: [],
        },
      };

      if (data.raw) {
        (realReport as any).raw = data.raw;
      }
      
      setReport(realReport);
      // Wait for ScanProgress animations to complete before switching to results
      // (This will be triggered by ScanProgress's onComplete)
    });

    return () => {
      newSocket.close();
    };
  }, []);

  const handleScanComplete = () => {
    if (report) {
      setConnectionState('results');
    }
  };

  return (
    <div className="flex-grow flex flex-col bg-[#0F172A] overflow-hidden relative">
      <AnimatePresence mode="wait">
        {connectionState === 'disconnected' && (
          <motion.div 
            key="disconnected"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="flex-grow flex flex-col items-center justify-center p-8 text-center"
          >
            <div className="relative mb-8">
              <motion.div 
                animate={{ scale: [1, 1.1, 1], opacity: [0.5, 0.8, 0.5] }}
                transition={{ repeat: Infinity, duration: 2 }}
                className="absolute inset-0 bg-blue-500/20 rounded-full blur-xl"
              />
              <div className="w-24 h-24 bg-[#1E293B] shadow-xl border-2 border-slate-700/50 rounded-2xl flex items-center justify-center relative z-10">
                <Usb className="w-10 h-10 text-slate-500" />
              </div>
            </div>
            
            <h1 className="text-3xl font-mono text-white mb-4">Waiting for Device</h1>
            <p className="text-slate-400 font-mono text-sm max-w-md mx-auto mb-4">
              Connect an iPhone via USB lightning or USB-C cable to begin full diagnostic and authenticity scan.
            </p>

            {errorStatus && (
              <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 px-4 py-2 rounded-lg text-xs font-mono mb-6 max-w-md break-words">
                {errorStatus}
              </div>
            )}
            
            <div className="flex items-center space-x-2 px-6 py-3 bg-blue-600/20 border border-blue-500/50 text-blue-400 rounded-lg font-mono text-sm transition-all pointer-events-none opacity-80">
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Listening on USB port...</span>
            </div>
            <div className="text-xs text-slate-500 font-mono mt-4 max-w-xs">
              {bridgeStatus}
            </div>
          </motion.div>
        )}

        {connectionState === 'scanning' && (
          <motion.div key="scanning" className="flex-grow flex flex-col pt-12" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {/* The progress component will call handleScanComplete once its visualization is done */}
            <ScanProgress onComplete={handleScanComplete} />
          </motion.div>
        )}

        {connectionState === 'results' && report && (
          <motion.div key="results" className="flex-grow flex flex-col pt-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <ResultsDashboard 
              report={report} 
              onReset={() => {
                // If it's a real device and still plugged in, it might immediately rescan.
                setConnectionState('disconnected');
              }} 
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
