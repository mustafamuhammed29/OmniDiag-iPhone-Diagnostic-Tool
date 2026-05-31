import { exec } from "child_process";
import { promisify } from "util";
import * as plist from "plist";

const execAsync = promisify(exec);

export class DiagnosticService {
  
  // High-level normalized data fetch
  async getFullDiagnosticProfile(udid: string) {
    try {
      const lockdownData = await this.getLockdownData(udid);
      const batteryData = await this.getBatteryHealth(udid);
      
      const isActivated = lockdownData.ActivationState === 'Activated';
      
      return {
        udid,
        connected: true,
        model: lockdownData.ProductType || lockdownData.HardwareModel || "Unknown",
        ios_version: lockdownData.ProductVersion || "Unknown",
        serial_number: lockdownData.SerialNumber || "Unknown",
        imei: lockdownData.InternationalMobileEquipmentIdentity || lockdownData.IMEI || "Unknown",
        activation_state: lockdownData.ActivationState || "Unknown",
        battery_health: batteryData?.BatteryCurrentCapacity ? `${batteryData.BatteryCurrentCapacity}%` : "N/A",
        battery_cycles: batteryData?.CycleCount || 0,
        device_name: lockdownData.DeviceName || "iPhone",
        raw: lockdownData
      };
    } catch (err: any) {
      throw new Error(`Failed to generate profile: ${err.message}`);
    }
  }

  // 1. Lockdown Service (Identity)
  private async getLockdownData(udid: string): Promise<Record<string, any>> {
    try {
      const { stdout } = await execAsync(`ideviceinfo -u ${udid} -x`);
      return plist.parse(stdout) as Record<string, any>;
    } catch (err) {
      console.error("Lockdown service error:", err);
      throw new Error("Could not communicate with lockdown service. Is device trusted?");
    }
  }

  // 2. Battery Service
  private async getBatteryHealth(udid: string): Promise<Record<string, any> | null> {
    try {
      const { stdout } = await execAsync(`ideviceinfo -u ${udid} -q com.apple.mobile.battery -x`);
      return plist.parse(stdout) as Record<string, any>;
    } catch (err) {
      // Some devices restrict battery query over lockdown, might need diagnostics overlay
      return null;
    }
  }

  // 3. Syslog Service (Logs)
  // For production, we would spawn \`idevicesyslog\` and stream.
  // Here we just verify it works.
  async streamSyslog(udid: string, onData: (line: string) => void) {
    const proc = exec(`idevicesyslog -u ${udid}`);
    proc.stdout?.on('data', (data) => {
        onData(data.toString());
    });
    return () => proc.kill(); // return cleanup function
  }
}
