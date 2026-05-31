export type AppView = 'simulation' | 'architecture';
export type ConnectionState = 'disconnected' | 'scanning' | 'results';

export interface DeviceReport {
  deviceId: string;
  model: string;
  serialNumber: string;
  imei: string;
  iosVersion: string;
  storage: {
    capacityGB: number;
    availableGB: number;
  };
  security: {
    activationLock: 'On' | 'Off';
    jailbreakDetected: boolean;
    blacklistStatus: 'Clean' | 'Blacklisted' | 'Unknown';
    deviceStatus: 'Retail' | 'Replaced' | 'Refurbished' | 'Personalized';
  };
  hardware: {
    battery: {
      healthPercentage: number;
      cycleCount: number;
      status: 'Normal' | 'Service Recommended' | 'Degraded';
    };
    sensors: {
      faceId: string;
      gyroscope: string;
      accelerometer: string;
      proximity: string;
    };
    cameras: {
      front: string;
      rearWide: string;
      rearUltraWide: string;
      rearTelephoto: string;
    };
  };
  scoring: {
    trustScore: number;
    riskLevel: 'Low' | 'Medium' | 'High';
    recommendation: string;
    deductions: Array<{ reason: string; points: number }>;
  };
}
