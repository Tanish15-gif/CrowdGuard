import {
  HubConnectionBuilder,
  LogLevel,
  HubConnection,
  HubConnectionState,
} from "@microsoft/signalr";
import { ConnectionStatus } from "../types/contracts";

export interface ICrowdHubConnection {
  start(): Promise<void>;
  stop(): Promise<void>;
  on(event: string, callback: (...args: unknown[]) => void): void;
  off(event: string, callback?: (...args: unknown[]) => void): void;
  invoke(methodName: string, ...args: unknown[]): Promise<unknown>;
}

class RealSignalRHubConnectionAdapter implements ICrowdHubConnection {
  private hub: HubConnection;
  private statusChangeHandlers: ((status: ConnectionStatus) => void)[] = [];
  private isExplicitlyStopped: boolean = false;
  private isConnecting: boolean = false;

  constructor(hubUrl: string = "/crowdHub") {
    this.hub = new HubConnectionBuilder()
      .withUrl(hubUrl)
      .withAutomaticReconnect([0, 1000, 2000, 4000, 8000, 15000])
      .configureLogging(LogLevel.Information)
      .build();

    this.hub.onreconnecting(() => this.notifyStatusChange("reconnecting"));
    this.hub.onreconnected(() => this.notifyStatusChange("connected"));
    this.hub.onclose(() => {
      this.notifyStatusChange("disconnected");
      if (!this.isExplicitlyStopped) {
        setTimeout(() => this.start(), 2000);
      }
    });
  }

  private notifyStatusChange(status: ConnectionStatus): void {
    this.statusChangeHandlers.forEach((cb) => cb(status));
  }

  public async start(): Promise<void> {
    this.isExplicitlyStopped = false;
    if (this.hub.state === HubConnectionState.Connected) {
      this.notifyStatusChange("connected");
      return;
    }
    if (this.isConnecting || this.hub.state === HubConnectionState.Connecting) {
      return;
    }

    this.isConnecting = true;
    try {
      if (this.hub.state === HubConnectionState.Disconnected) {
        await this.hub.start();
        this.notifyStatusChange("connected");
        console.log("✅ Successfully connected to SignalR Hub!");
      }
    } catch (err: any) {
      console.warn("⚠️ SignalR Connection Retry in 3s: ", err?.message || err);
      this.notifyStatusChange("reconnecting");
      if (!this.isExplicitlyStopped) {
        setTimeout(() => this.start(), 3000);
      }
    } finally {
      this.isConnecting = false;
    }
  }

  public async stop(): Promise<void> {
    this.isExplicitlyStopped = true;
    if (this.hub.state === HubConnectionState.Connected) {
      try {
        await this.hub.stop();
      } catch {
        /* ignore */
      }
    }
    this.notifyStatusChange("disconnected");
  }

  public on(event: string, callback: (...args: unknown[]) => void): void {
    if (event === "onConnectionStatusChanged") {
      this.statusChangeHandlers.push(
        callback as (status: ConnectionStatus) => void,
      );
    } else {
      this.hub.on(event, callback);
    }
  }

  public off(event: string, callback?: (...args: unknown[]) => void): void {
    if (event === "onConnectionStatusChanged") {
      if (!callback) {
        this.statusChangeHandlers = [];
      } else {
        this.statusChangeHandlers = this.statusChangeHandlers.filter(
          (cb) => cb !== callback,
        );
      }
    } else {
      if (callback) {
        this.hub.off(event, callback);
      } else {
        this.hub.off(event);
      }
    }
  }

  public async invoke(
    methodName: string,
    ...args: unknown[]
  ): Promise<unknown> {
    return this.hub.invoke(methodName, ...args);
  }
}

export function createHubConnection(
  _useMock: boolean = false,
  hubUrl?: string,
): ICrowdHubConnection {
  const backendUrl = hubUrl || import.meta.env.VITE_HUB_URL || "/crowdHub";
  return new RealSignalRHubConnectionAdapter(backendUrl);
}
