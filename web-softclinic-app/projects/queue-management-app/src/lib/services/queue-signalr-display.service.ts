import { Injectable, NgZone } from '@angular/core';
import { HubConnection, HubConnectionBuilder, HubConnectionState, HttpTransportType, LogLevel } from '@microsoft/signalr';
import { EnvironmentService } from 'pck-api';

export type QueueHubDisplayProfile = 'general' | 'led' | 'doctorRoom';

export interface QueueSignalrDisplayConnectOptions {
    profile: QueueHubDisplayProfile;
    /** Required when profile is doctorRoom */
    doctorId?: string;
    onDataRefresh: () => void | Promise<void>;
    onAnnouncementBanner?: (text: string) => void;
    /** Browser speechSynthesis (optional; kiosk / hardware PA is separate). */
    useSpeech?: boolean;
    /** Primary BCP-47 language tag used for server-pushed Announcement speech (e.g. 'en-IN'). */
    speechLang?: string;
    /** Fires after data refresh completes following a TokenCalled hub event. Use this to trigger token announcements. */
    onTokenCalled?: (payload?: any) => void;
    onConnectionChanged?: (connected: boolean) => void;
}

@Injectable()
export class QueueSignalrDisplayService {
    private hub: HubConnection | null = null;
    private retryTimer: ReturnType<typeof setTimeout> | null = null;
    private retryCount = 0;
    private readonly MAX_RETRIES = 5;
    private readonly RETRY_DELAYS = [5000, 10000, 20000, 40000, 60000];
    private lastOptions: QueueSignalrDisplayConnectOptions | null = null;

    constructor(
        private environmentData: EnvironmentService,
        private ngZone: NgZone,
    ) { }

    hubUrl(): string {
        const api = (this.environmentData.queueManagementServiceUrl || '/queuemanagement/api').replace(/\/$/, '');
        const root = api.replace(/\/api$/i, '');
        const origin = typeof location !== 'undefined' ? location.origin : '';
        return `${origin}${root}/hubs/queue`;
    }

    get connected(): boolean {
        return this.hub?.state === HubConnectionState.Connected;
    }

    private async isHubReachable(): Promise<boolean> {
        try {
            const url = this.hubUrl() + '/negotiate?negotiateVersion=1';
            const token = localStorage.getItem('access_token') || '';
            const resp = await fetch(url, {
                method: 'POST',
                headers: token ? { 'Authorization': `Bearer ${token}` } : {},
            });
            return resp.ok;
        } catch {
            return false;
        }
    }

    async connect(options: QueueSignalrDisplayConnectOptions): Promise<void> {
        this.clearRetry();
        this.lastOptions = options;
        this.retryCount = 0;
        await this.disconnect();

        const token = typeof localStorage !== 'undefined' ? localStorage.getItem('access_token') : null;
        if (!token) {
            options.onConnectionChanged?.(false);
            return;
        }

        const reachable = await this.isHubReachable();
        if (!reachable) {
            options.onConnectionChanged?.(false);
            this.scheduleRetry();
            return;
        }

        try {
            const conn = new HubConnectionBuilder()
                .withUrl(this.hubUrl(), {
                    accessTokenFactory: () => token,
                    transport: HttpTransportType.WebSockets | HttpTransportType.ServerSentEvents | HttpTransportType.LongPolling,
                })
                .withAutomaticReconnect([0, 2000, 5000, 10000])
                .configureLogging(LogLevel.None)
                .build();

            const runRefresh = () => this.ngZone.run(() => void Promise.resolve(options.onDataRefresh()));
            const runTokenCalled = (payload: any) => {
                this.ngZone.run(() => {
                    void Promise.resolve(options.onDataRefresh()).then(() => {
                        options.onTokenCalled?.(payload);
                    });
                });
            };

            conn.on('Announcement', (payload: any) => {
                const text = (payload?.announcementText ?? payload?.AnnouncementText ?? '').toString().trim();
                if (!text) return;
                if (options.onAnnouncementBanner) {
                    this.ngZone.run(() => options.onAnnouncementBanner!(text));
                }
                if (options.useSpeech) {
                    this.speak(text, options.speechLang);
                }
            });

            conn.onclose(() => {
                this.hub = null;
                options.onConnectionChanged?.(false);
                this.scheduleRetry();
            });

            if (options.profile === 'general') {
                conn.on('DisplayBoardUpdated', runRefresh);
                conn.on('TokenCalled', runTokenCalled);
                conn.on('TokenCompleted', runRefresh);
                conn.on('TokenTransferred', runRefresh);
                conn.onreconnected(() => {
                    void conn.invoke('JoinGeneralDisplay').catch(() => { /* ignore */ });
                    options.onConnectionChanged?.(true);
                });
                await conn.start();
                await conn.invoke('JoinGeneralDisplay');
            } else if (options.profile === 'led') {
                conn.on('LedDisplayUpdated', runRefresh);
                conn.on('TokenCalled', runTokenCalled);
                conn.on('TokenCompleted', runRefresh);
                conn.on('TokenTransferred', runRefresh);
                conn.onreconnected(() => {
                    void conn.invoke('JoinLedDisplay').catch(() => { /* ignore */ });
                    options.onConnectionChanged?.(true);
                });
                await conn.start();
                await conn.invoke('JoinLedDisplay');
            } else if (options.profile === 'doctorRoom' && options.doctorId) {
                const did = options.doctorId;
                conn.on('DoctorRoomUpdated', runRefresh);
                conn.on('TokenCalled', runTokenCalled);
                conn.on('TokenCompleted', runRefresh);
                conn.on('TokenTransferred', runRefresh);
                conn.onreconnected(() => {
                    void conn.invoke('JoinDoctorRoomDisplay', did).catch(() => { /* ignore */ });
                    options.onConnectionChanged?.(true);
                });
                await conn.start();
                await conn.invoke('JoinDoctorRoomDisplay', did);
            } else {
                options.onConnectionChanged?.(false);
                return;
            }

            this.hub = conn;
            this.retryCount = 0;
            options.onConnectionChanged?.(true);
        } catch (e) {
            this.hub = null;
            options.onConnectionChanged?.(false);
            this.scheduleRetry();
        }
    }

    private scheduleRetry(): void {
        if (this.retryCount >= this.MAX_RETRIES || !this.lastOptions) return;
        const delay = this.RETRY_DELAYS[Math.min(this.retryCount, this.RETRY_DELAYS.length - 1)];
        this.retryTimer = setTimeout(() => {
            this.retryCount++;
            if (this.lastOptions) {
                void this.connect(this.lastOptions);
            }
        }, delay);
    }

    private clearRetry(): void {
        if (this.retryTimer) {
            clearTimeout(this.retryTimer);
            this.retryTimer = null;
        }
    }

    async disconnect(): Promise<void> {
        this.clearRetry();
        this.lastOptions = null;
        if (!this.hub) return;
        try {
            if (this.hub.state !== HubConnectionState.Disconnected) {
                await this.hub.stop();
            }
        } catch { /* ignore */ }
        this.hub = null;
    }

    private speak(text: string, lang?: string): void {
        try {
            if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
            window.speechSynthesis.cancel();
            const u = new SpeechSynthesisUtterance(text);
            u.lang = lang || (typeof navigator !== 'undefined' && navigator.language ? navigator.language : 'en-IN');
            u.rate = 0.95;
            window.speechSynthesis.speak(u);
        } catch { /* optional */ }
    }
}
