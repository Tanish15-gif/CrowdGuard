/**
 * SignalR Hub Connection Factory
 * Cleanly wraps real @microsoft/signalr HubConnection and MockHubConnection
 * under the unified ICrowdHubConnection interface.
 */

import { HubConnectionBuilder, LogLevel, HubConnection } from '@microsoft/signalr';
import { ICrowdHubConnection, mockHubInstance } from './mockHub';
import { ConnectionStatus } from '../types/contracts';

class RealSignalRHubConnectionAdapter implements ICrowdHubConnection {
  private hub: HubConnection;
  private statusChangeHandlers: ((status: ConnectionStatus) => void)[] = [];

  constructor(hubUrl: string = '/hubs/crowd') {
    this.hub = new HubConnectionBuilder()
      .withUrl(hubUrl)
      .withAutomaticReconnect()
      .configureLogging(LogLevel.Information)
      .build();

    this.hub.onreconnecting(() => {
      this.notifyStatusChange('reconnecting');
    });

    this.hub.onreconnected(() => {
      this.notifyStatusChange('connected');
    });

    this.hub.onclose(() => {
      this.notifyStatusChange('disconnected');
    });
  }

  private notifyStatusChange(status: ConnectionStatus): void {
    this.statusChangeHandlers.forEach((cb) => cb(status));
  }

  public async start(): Promise<void> {
    try {
      await this.hub.start();
      this.notifyStatusChange('connected');
    } catch {
      this.notifyStatusChange('disconnected');
    }
  }

  public async stop(): Promise<void> {
    await this.hub.stop();
    this.notifyStatusChange('disconnected');
  }

  public on(event: string, callback: (...args: unknown[]) => void): void {
    if (event === 'onConnectionStatusChanged') {
      this.statusChangeHandlers.push(callback as (status: ConnectionStatus) => void);
    } else {
      this.hub.on(event, callback);
    }
  }

  public off(event: string, callback?: (...args: unknown[]) => void): void {
    if (event === 'onConnectionStatusChanged') {
      if (!callback) {
        this.statusChangeHandlers = [];
      } else {
        this.statusChangeHandlers = this.statusChangeHandlers.filter((cb) => cb !== callback);
      }
    } else {
      if (callback) {
        this.hub.off(event, callback);
      } else {
        this.hub.off(event);
      }
    }
  }

  public async invoke(methodName: string, ...args: unknown[]): Promise<unknown> {
    return this.hub.invoke(methodName, ...args);
  }
}

/**
 * Creates or retrieves the SignalR hub connection instance.
 * Default is Mock mode for frontend independence, but seamlessly swappable to real SignalR hub.
 */
export function createHubConnection(useMock: boolean = true, hubUrl?: string): ICrowdHubConnection {
  if (useMock) {
    return mockHubInstance;
  }
  return new RealSignalRHubConnectionAdapter(hubUrl || '/hubs/crowd');
}

