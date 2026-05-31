import { UsbEventService, UsbDeviceEvent } from './usbService';
import { DiagnosticService } from './diagnosticService';
import { Server as SocketServer } from 'socket.io';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export class DeviceOrchestrator {
  private usbService: UsbEventService;
  private diagService: DiagnosticService;
  private io: SocketServer;
  
  // Track currently plugged in devices
  private activeDevices: Map<string, any> = new Map();

  constructor(io: SocketServer) {
    this.usbService = new UsbEventService();
    this.diagService = new DiagnosticService();
    this.io = io;

    this.setupListeners();
  }

  start() {
    console.log("[OmniDiag Engine] Starting USB Event Layer...");
    this.usbService.start();
  }

  private setupListeners() {
    this.usbService.on('service_connected', () => {
      console.log("[OmniDiag Engine] Usbmuxd Bridge Connected.");
      this.io.emit('bridge_status', { status: 'connected' });
      // When connected, we might want to poll idevice_id just once to get existing devices
      this.scanExistingDevices();
    });

    this.usbService.on('service_error', (err) => {
      console.log("[OmniDiag Engine] Native bridge unavailable, switching to polling fallback mode.");
      this.io.emit('bridge_status', { status: 'fallback', message: err.message });
      
      // Fallback polling for sandbox environments where usb service can't run
      this.fallbackPollingScan();
    });

    this.usbService.on('attached', async (event: UsbDeviceEvent) => {
      console.log(`[OmniDiag Engine] Device Attached: ${event.udid}`);
      if (!event.udid) return;
      
      this.io.emit('device_detected', { udid: event.udid });
      
      try {
        const profile = await this.diagService.getFullDiagnosticProfile(event.udid);
        this.activeDevices.set(event.udid, profile);
        this.io.emit('device_profile_ready', profile);
      } catch (err: any) {
        console.error("Profile extraction failed:", err);
        this.io.emit('device_error', { udid: event.udid, message: err.message });
      }
    });

    this.usbService.on('detached', (event: UsbDeviceEvent) => {
      console.log(`[OmniDiag Engine] Device Detached (ID: ${event.deviceId})`);
      // usbmuxd detached event gives DeviceID, we need to map it or just clear all
      // For simplicity, we just notify UI to reset if we only support single device focus
      this.activeDevices.clear();
      this.io.emit('device_disconnected');
    });
  }

  // Fallbacks for when usbmuxd connects but we missed initial devices
  private async scanExistingDevices() {
     try {
       const { stdout } = await execAsync('idevice_id -l');
       const udids = stdout.split('\n').map((line: string) => line.trim()).filter(Boolean);
       
       for (const udid of udids) {
          if (!this.activeDevices.has(udid)) {
            // Emulate attached event
            this.usbService.emit('attached', { udid, deviceId: Math.random() * 1000 });
          }
       }
     } catch(e) { }
  }

  // Sandbox fallback to simulate the event-driven behavior if bridge fails completely
  private fallbackTimer: any = null;
  private fallbackPollingScan() {
     if (this.fallbackTimer) return;

     console.log("[OmniDiag Engine] Running in sandbox mode, utilizing polling fallback...");

     this.fallbackTimer = setInterval(async () => {
        try {
           const { stdout } = await execAsync('idevice_id -l');
           const udids = stdout.split('\n').map((line: string) => line.trim()).filter(Boolean);
           
           if (udids.length === 0 && this.activeDevices.size > 0) {
              this.activeDevices.clear();
              this.io.emit('device_disconnected');
           } else if (udids.length > 0) {
              const udid = udids[0]; // just taking the first one
              if (!this.activeDevices.has(udid)) {
                 this.usbService.emit('attached', { udid, deviceId: 0 });
              }
           }
        } catch (e) {
            // Probably node-libimobiledevice not found, ignore to not span logs
        }
     }, 3000);
  }
}
