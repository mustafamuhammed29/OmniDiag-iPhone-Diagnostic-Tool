import { EventEmitter } from 'events';
import * as net from 'net';
import * as plist from 'plist';

export interface UsbDeviceEvent {
  deviceId: number;
  serialNumber?: string;
  connectionType?: string;
  udid?: string;
}

export class UsbEventService extends EventEmitter {
  private client: net.Socket | null = null;
  private isConnected = false;

  constructor() {
    super();
  }

  start() {
    this.connect();
  }

  private connect() {
    const isWindows = process.platform === 'win32';
    // On Windows, Apple Mobile Device Service exposes usbmuxd on TCP 27015
    // On macOS/Linux, it's a Unix Domain Socket at /var/run/usbmuxd
    const target = isWindows ? { port: 27015, host: '127.0.0.1' } : { path: '/var/run/usbmuxd' };

    this.client = net.createConnection(target as any);

    this.client.on('connect', () => {
      this.isConnected = true;
      this.emit('service_connected');
      this.listenCmd();
    });

    let buffer = Buffer.alloc(0);

    this.client.on('data', (data) => {
      buffer = Buffer.concat([buffer, data]);
      
      while (buffer.length >= 16) {
        const length = buffer.readUInt32LE(0);
        if (buffer.length < length) break;
        
        const payload = buffer.subarray(16, length);
        buffer = buffer.subarray(length);
        
        try {
          const message = plist.parse(payload.toString('utf8')) as any;
          this.handleMessage(message);
        } catch (err) {
          console.error("Plist parse error in UsbEventService:", err);
        }
      }
    });

    this.client.on('error', (err) => {
      this.emit('service_error', new Error('Apple Mobile Device Service (usbmuxd) not running or unavailable.'));
    });

    this.client.on('close', () => {
      if (this.isConnected) {
         this.emit('service_disconnected');
      }
      this.isConnected = false;
      // Reconnect loop with backoff
      setTimeout(() => this.connect(), 3000);
    });
  }

  private listenCmd() {
    const payload = plist.build({
      MessageType: 'Listen',
      ClientVersionString: 'libusbmuxd 1.1.0',
      ProgName: 'OmniDiag'
    });
    this.send(payload);
  }

  private send(payloadString: string) {
    if (!this.client) return;
    const header = Buffer.alloc(16);
    const payload = Buffer.from(payloadString, 'utf8');
    header.writeUInt32LE(16 + payload.length, 0); // length
    header.writeUInt32LE(1, 4); // version
    header.writeUInt32LE(8, 8); // request (Plist = 8)
    header.writeUInt32LE(1, 12); // tag

    this.client.write(Buffer.concat([header, payload]));
  }

  private handleMessage(msg: any) {
    if (msg.MessageType === 'Attached') {
      this.emit('attached', {
        deviceId: msg.DeviceID,
        serialNumber: msg.Properties?.SerialNumber,
        udid: msg.Properties?.SerialNumber, // usbmuxd uses SerialNumber for UDID
        connectionType: msg.Properties?.ConnectionType
      } as UsbDeviceEvent);
    } else if (msg.MessageType === 'Detached') {
      this.emit('detached', {
        deviceId: msg.DeviceID
      } as UsbDeviceEvent);
    }
  }
}
