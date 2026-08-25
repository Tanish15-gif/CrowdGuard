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
  private startPromise: Promise<void> | null = null;

  constructor(hubUrl: string = "/crowdHub") {
    this.hub = new HubConnectionBuilder()
      .withUrl(hubUrl)
      .withAutomaticReconnect()
      .configureLogging(LogLevel.Error)
      .build();

    this.hub.onreconnecting(() => this.notifyStatusChange("reconnecting"));
    this.hub.onreconnected(() => this.notifyStatusChange("connected"));
    this.hub.onclose(() => this.notifyStatusChange("disconnected"));
  }

  private notifyStatusChange(status: ConnectionStatus): void {
    this.statusChangeHandlers.forEach((cb) => cb(status));
  }

  public async start(): Promise<void> {
    if (this.hub.state === HubConnectionState.Connected) {
      return;
    }

    if (this.startPromise) {
      return this.startPromise;
    }

    this.startPromise = this._doStart();
    try {
      await this.startPromise;
    } finally {
      this.startPromise = null;
    }
  }

  private async _doStart(): Promise<void> {
    try {
      await this.hub.start();
      this.notifyStatusChange("connected");
      console.log("✅ Successfully connected to SignalR Hub!");
    } catch (err: any) {
      console.error("❌ SignalR Connection Error: ", err);
      this.notifyStatusChange("disconnected");
    }
  }

  public async stop(): Promise<void> {
    if (this.startPromise) {
      try {
        await this.startPromise;
      } catch {
        /* already handled in _doStart */
      }
    }

    if (this.hub.state === HubConnectionState.Disconnected) {
      return;
    }
    await this.hub.stop();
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
