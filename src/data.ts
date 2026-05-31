import { DeviceReport } from './types';

export const mockReport: DeviceReport = {
  deviceId: "00008110-001A2B3C4D5E6F7G",
  model: "iPhone 13 Pro (iPhone14,2)",
  serialNumber: "FGX19A2B3C4D",
  imei: "351000111222333",
  iosVersion: "17.4.1",
  storage: {
    capacityGB: 256,
    availableGB: 184.2,
  },
  security: {
    activationLock: "Off",
    jailbreakDetected: false,
    blacklistStatus: "Clean",
    deviceStatus: "Retail",
  },
  hardware: {
    battery: {
      healthPercentage: 86,
      cycleCount: 412,
      status: "Normal",
    },
    sensors: {
      faceId: "Operational",
      gyroscope: "Operational",
      accelerometer: "Operational",
      proximity: "Operational",
    },
    cameras: {
      front: "Operational",
      rearWide: "Operational",
      rearUltraWide: "Operational",
      rearTelephoto: "Operational",
    },
  },
  scoring: {
    trustScore: 92,
    riskLevel: "Low",
    recommendation: "Buy - Device is in good condition with normal battery degradation.",
    deductions: [
      { reason: "Battery Health at 86%", points: 8 },
    ],
  },
};

export const scanningSteps = [
  { id: 'usb', label: 'Initializing USB Drivers & Handshake' },
  { id: 'auth', label: 'Verifying Apple Authenticity' },
  { id: 'sys', label: 'Reading System & Baseband Info' },
  { id: 'sec', label: 'Checking Activation Lock & Blacklist' },
  { id: 'hw', label: 'Running Hardware Self-Tests' },
  { id: 'bat', label: 'Extracting Battery Diagnostics' },
  { id: 'score', label: 'Generating Risk Risk Profile' }
];
