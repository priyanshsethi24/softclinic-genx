import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { QueueTokenService } from '../../services/queue-token-service';
import { QueueSignalrDisplayService } from '../../services/queue-signalr-display.service';
import { LedDisplayItemModel, LedDisplayModel } from '../../models/queue-token-model';
import { QueueVoiceLang, QUEUE_VOICE_BCP47, parseLangsParam, speakTokenCallMultilang, unlockVoice, enableVoiceDebug, installGestureUnlock } from '../../services/queue-voice.util';

@Component({
    selector: 'qm-led-display',
    templateUrl: './led-display.component.html',
    styleUrls: ['../../styles/queue-display-shared.css', '../../styles/queue-list-tables.css', './led-display.component.css']
})
export class LedDisplayComponent implements OnInit, OnDestroy, AfterViewInit {
    @ViewChild('ledScroll', { static: false }) ledScroll?: ElementRef<HTMLElement>;
    display: LedDisplayModel | null = null;
    loadError = false;
    refreshInterval: any;
    lastAnnouncementText = '';
    queueHubConnected = false;
    private announcementClearTimer: ReturnType<typeof setTimeout> | null = null;
    private scrollTimer: ReturnType<typeof setInterval> | null = null;
    private readonly scrollStepPx = 1.1;
    private readonly scrollIntervalMs = 45;
    private tokenRefreshTimer: ReturnType<typeof setInterval> | null = null;
    private readonly TOKEN_REFRESH_INTERVAL_MS = 4 * 60 * 1000;
    private voiceEnabled = true;
    private voiceLangs: QueueVoiceLang[] = ['en', 'hi', 'gu'];
    private initialLoaded = false;
    private lastServingSnapshot: Record<string, string> = {};
    voiceUnlocked = false;

    constructor(
        private tokenService: QueueTokenService,
        private queueSignalr: QueueSignalrDisplayService,
        private route: ActivatedRoute,
    ) { }

    async ngOnInit(): Promise<void> {
        const autoToken = this.route.snapshot.queryParamMap.get('autoToken');
        if (autoToken) {
            localStorage.setItem('access_token', autoToken);
        }
        document.getElementById('sidebarCSS')?.classList.add('qm-tv-no-sidebar');
        const voiceParam = this.route.snapshot.queryParamMap.get('voiceEnabled');
        this.voiceEnabled = voiceParam !== 'false';
        this.voiceLangs = parseLangsParam(this.route.snapshot.queryParamMap.get('lang'));
        enableVoiceDebug(this.route.snapshot.queryParamMap.get('debugVoice') === '1');
        unlockVoice();
        installGestureUnlock();
        this.voiceUnlocked = true;
        this.keepSessionAlive();
        await this.loadDisplay();
        this.refreshInterval = setInterval(() => void this.loadDisplay(), 5000);
        void this.startHub();
    }

    ngAfterViewInit(): void {
        this.startAutoScroll();
    }

    ngOnDestroy(): void {
        document.getElementById('sidebarCSS')?.classList.remove('qm-tv-no-sidebar');
        if (this.tokenRefreshTimer) clearInterval(this.tokenRefreshTimer);
        if (this.refreshInterval) clearInterval(this.refreshInterval);
        if (this.announcementClearTimer) clearTimeout(this.announcementClearTimer);
        this.stopAutoScroll();
        void this.queueSignalr.disconnect();
    }

    private static normalizeLed(raw: any): LedDisplayModel {
        const rows = raw?.items ?? raw?.Items ?? [];
        const list: LedDisplayItemModel[] = (Array.isArray(rows) ? rows : []).map((row: any) => ({
            counterNo: row.counterNo ?? row.CounterNo ?? '',
            roomName: row.roomName ?? row.RoomName ?? '',
            departmentName: row.departmentName ?? row.DepartmentName ?? '',
            doctorName: row.doctorName ?? row.DoctorName ?? '',
            nowServing: row.nowServing ?? row.NowServing ?? '',
            nextToken: row.nextToken ?? row.NextToken ?? row.nextServing ?? row.NextServing ?? '',
            patientName: row.patientName ?? row.PatientName ?? ''
        }));
        return { items: list, lastUpdated: raw?.lastUpdated ?? raw?.LastUpdated };
    }

    async loadDisplay(): Promise<void> {
        this.loadError = false;
        try {
            const raw = await this.tokenService.getLedDisplay();
            this.display = LedDisplayComponent.normalizeLed(raw);
            this.detectAndAnnounceServingChange();
        } catch (error) {
            this.loadError = true;
            this.display = { items: [], lastUpdated: undefined };
        } finally {
            setTimeout(() => {
                const el = this.ledScroll?.nativeElement;
                if (el) el.scrollTop = 0;
            }, 0);
        }
    }

    private detectAndAnnounceServingChange(): void {
        const items = this.display?.items || [];
        const nextSnapshot: Record<string, string> = {};
        const changed: { token: string; room: string }[] = [];
        for (const it of items) {
            const key = (it.counterNo || it.roomName || it.doctorName || '').trim();
            const serving = (it.nowServing || '').trim();
            nextSnapshot[key] = serving;
            if (this.initialLoaded && serving && this.lastServingSnapshot[key] !== serving) {
                changed.push({ token: serving, room: (it.roomName || it.counterNo || '').trim() });
            }
        }
        this.lastServingSnapshot = nextSnapshot;
        this.initialLoaded = true;
        if (this.voiceEnabled && changed.length) {
            const c = changed[0];
            speakTokenCallMultilang(c.token, c.room, this.voiceLangs);
        }
    }

    activeCount(): number {
        return (this.display?.items || []).filter(i => i.nowServing).length;
    }

    private startAutoScroll(): void {
        this.stopAutoScroll();
        if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
        this.scrollTimer = setInterval(() => this.tickScroll(), this.scrollIntervalMs);
    }

    private stopAutoScroll(): void {
        if (this.scrollTimer) { clearInterval(this.scrollTimer); this.scrollTimer = null; }
    }

    private tickScroll(): void {
        const el = this.ledScroll?.nativeElement;
        if (!el) return;
        const { scrollHeight, clientHeight, scrollTop } = el;
        if (scrollHeight <= clientHeight + 2) return;
        const max = scrollHeight - clientHeight;
        const next = scrollTop + this.scrollStepPx;
        el.scrollTop = next >= max - 0.5 ? 0 : next;
    }

    private keepSessionAlive(): void {
        const fakeActivity = () => {
            sessionStorage.setItem('lastUserAccessTime', new Date().toString());
            localStorage.setItem('systemLock', 'false');
        };
        fakeActivity();
        this.tokenRefreshTimer = setInterval(() => fakeActivity(), this.TOKEN_REFRESH_INTERVAL_MS);
    }

    private async startHub(): Promise<void> {
        await this.queueSignalr.connect({
            profile: 'led',
            onDataRefresh: () => this.loadDisplay(),
            onAnnouncementBanner: (text) => {
                this.lastAnnouncementText = text;
                if (this.announcementClearTimer) clearTimeout(this.announcementClearTimer);
                this.announcementClearTimer = setTimeout(() => { this.lastAnnouncementText = ''; }, 20000);
            },
            useSpeech: this.voiceEnabled,
            speechLang: QUEUE_VOICE_BCP47[this.voiceLangs[0]],
            onConnectionChanged: (ok) => { this.queueHubConnected = ok; },
        });
    }
}
