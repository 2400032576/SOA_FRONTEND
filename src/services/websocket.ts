// Real-Time WebSocket Telemetry & Notification Engine for QuickBite
import { 
  WebSocketNotification, 
  WebSocketConnectionState, 
  NotificationCategory,
  AppView 
} from '../types';
import { INITIAL_WEBSOCKET_NOTIFICATIONS } from './mockData';

type NotificationListener = (notification: WebSocketNotification) => void;
type ConnectionStateListener = (state: WebSocketConnectionState) => void;

class WebSocketService {
  private static instance: WebSocketService;
  private wsUrl: string = 'wss://stream.quickbite.io/ws/v1/telemetry';
  private state: WebSocketConnectionState = 'CONNECTED';
  private listeners: Set<NotificationListener> = new Set();
  private stateListeners: Set<ConnectionStateListener> = new Set();
  private pingIntervalId: any = null;
  private latencyMs: number = 16;
  private audioEnabled: boolean = true;

  private constructor() {
    this.startHeartbeat();
  }

  public static getInstance(): WebSocketService {
    if (!WebSocketService.instance) {
      WebSocketService.instance = new WebSocketService();
    }
    return WebSocketService.instance;
  }

  public getUrl(): string {
    return this.wsUrl;
  }

  public getState(): WebSocketConnectionState {
    return this.state;
  }

  public getLatency(): number {
    return this.latencyMs;
  }

  public isAudioEnabled(): boolean {
    return this.audioEnabled;
  }

  public toggleAudio(): boolean {
    this.audioEnabled = !this.audioEnabled;
    return this.audioEnabled;
  }

  public subscribe(listener: NotificationListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  public onStateChange(listener: ConnectionStateListener): () => void {
    this.stateListeners.add(listener);
    return () => this.stateListeners.delete(listener);
  }

  private notifyStateChange(newState: WebSocketConnectionState) {
    this.state = newState;
    this.stateListeners.forEach(listener => {
      try {
        listener(newState);
      } catch (err) {
        console.error('Error in WebSocket state listener:', err);
      }
    });
  }

  public broadcastNotification(params: {
    category: NotificationCategory;
    title: string;
    message: string;
    severity?: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR';
    metadata?: Record<string, any>;
    actionLink?: { view: AppView; label: string };
  }): WebSocketNotification {
    const notif: WebSocketNotification = {
      id: `ws-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toISOString(),
      category: params.category,
      title: params.title,
      message: params.message,
      severity: params.severity || 'INFO',
      read: false,
      metadata: params.metadata,
      actionLink: params.actionLink
    };

    if (this.state === 'CONNECTED') {
      this.playChime(notif.severity);
      this.listeners.forEach(listener => {
        try {
          listener(notif);
        } catch (err) {
          console.error('Error dispatching websocket notification:', err);
        }
      });
    }

    return notif;
  }

  public disconnect() {
    this.notifyStateChange('DISCONNECTED');
    if (this.pingIntervalId) {
      clearInterval(this.pingIntervalId);
      this.pingIntervalId = null;
    }
  }

  public reconnect() {
    this.notifyStateChange('CONNECTING');
    setTimeout(() => {
      this.notifyStateChange('CONNECTED');
      this.startHeartbeat();
      this.broadcastNotification({
        category: 'SYSTEM',
        title: 'WebSocket Connection Re-established',
        message: `Connected to ${this.wsUrl} (Latency: ${this.latencyMs}ms)`,
        severity: 'SUCCESS'
      });
    }, 800);
  }

  private startHeartbeat() {
    if (this.pingIntervalId) clearInterval(this.pingIntervalId);
    this.pingIntervalId = setInterval(() => {
      if (this.state === 'CONNECTED') {
        this.latencyMs = Math.floor(12 + Math.random() * 14);
      }
    }, 5000);
  }

  // Audio chime using Web Audio API (zero audio file dependency)
  private playChime(severity: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR') {
    if (!this.audioEnabled || typeof window === 'undefined') return;
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.connect(gain);
      gain.connect(ctx.destination);

      const now = ctx.currentTime;
      if (severity === 'SUCCESS') {
        osc.frequency.setValueAtTime(587.33, now); // D5
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.15); // A5
      } else if (severity === 'ERROR') {
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.exponentialRampToValueAtTime(220, now + 0.2);
      } else if (severity === 'WARNING') {
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.setValueAtTime(493.88, now + 0.1);
      } else {
        osc.frequency.setValueAtTime(523.25, now); // C5
        osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.12); // E5
      }

      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

      osc.start(now);
      osc.stop(now + 0.25);
    } catch {
      // Audio context might be restricted before user interaction
    }
  }
}

export const WebSocketNotificationService = WebSocketService.getInstance();
