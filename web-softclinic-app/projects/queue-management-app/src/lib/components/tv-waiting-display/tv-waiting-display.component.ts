import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { QueueTokenService } from '../../services/queue-token-service';
import { QueueSignalrDisplayService } from '../../services/queue-signalr-display.service';
import { DisplayBoardResponse, QueueTokenModel, normalizeQueueTokenRow } from '../../models/queue-token-model';
import { QueueVoiceLang, QUEUE_VOICE_BCP47, parseLangsParam, speakTokenCallMultilang, unlockVoice, enableVoiceDebug, installGestureUnlock } from '../../services/queue-voice.util';

export interface WaitingPanelToken extends QueueTokenModel {
    isServing: boolean;
}

@Component({
    selector: 'qm-tv-waiting-display',
    templateUrl: './tv-waiting-display.component.html',
    styleUrls: ['../../styles/queue-display-shared.css', './tv-waiting-display.component.css']
})
export class TvWaitingDisplayComponent implements OnInit, OnDestroy, AfterViewInit {
    displayBoards: DisplayBoardResponse[] = [];
    heroBoard: DisplayBoardResponse | null = null;

    @ViewChild('waitingScroll', { static: false }) waitingScroll?: ElementRef<HTMLElement>;

    waitingPanelTokens: WaitingPanelToken[] = [];

    private lastHeroTokenId = '';
    private voiceEnabled = true;
    private initialBoardLoaded = false;
    private lastSpokenTokenId = '';
    private voiceLangs: QueueVoiceLang[] = ['en', 'hi', 'gu'];

    tokenFlash = false;
    voicePulse = false;
    voiceUnlocked = false;

    readonly announcements = [
        'Please be ready when your token is called',
        'Carry your previous reports and prescriptions',
        'Emergency patients are served on priority',
        'Please maintain silence in the waiting area',
        'Masks are recommended in clinical zones'
    ];

    isLoading = true;
    loadError = false;
    private refreshTimer: ReturnType<typeof setInterval> | null = null;
    private flashTimer: ReturnType<typeof setTimeout> | null = null;
    private announcementClearTimer: ReturnType<typeof setTimeout> | null = null;
    private waitingAutoScrollTimer: ReturnType<typeof setInterval> | null = null;
    private readonly waitingScrollStepPx = 1.25;
    private readonly waitingScrollIntervalMs = 45;

    lastAnnouncementText = '';
    queueHubConnected = false;

    private tokenRefreshTimer: ReturnType<typeof setInterval> | null = null;
    private readonly TOKEN_REFRESH_INTERVAL_MS = 4 * 60 * 1000;

    constructor(
        private tokenService: QueueTokenService,
        private queueSignalr: QueueSignalrDisplayService,
        private route: ActivatedRoute,
    ) { }

    ngOnInit(): void {
        const autoToken = this.route.snapshot.queryParamMap.get('autoToken');
        if (autoToken) {
            localStorage.setItem('access_token', autoToken);
        }
        const voiceParam = this.route.snapshot.queryParamMap.get('voiceEnabled');
        this.voiceEnabled = voiceParam !== 'false';
        this.voiceLangs = parseLangsParam(this.route.snapshot.queryParamMap.get('lang'));
        enableVoiceDebug(this.route.snapshot.queryParamMap.get('debugVoice') === '1');
        unlockVoice();
        installGestureUnlock();
        this.voiceUnlocked = true;
        document.getElementById('sidebarCSS')?.classList.add('qm-tv-no-sidebar');
        this.keepSessionAlive();
        void this.loadBoard();
        this.refreshTimer = setInterval(() => void this.loadBoard(), 5000);
        void this.startQueueHub();
    }

    ngAfterViewInit(): void {
        this.startWaitingAutoScroll();
    }

    ngOnDestroy(): void {
        document.getElementById('sidebarCSS')?.classList.remove('qm-tv-no-sidebar');
        if (this.tokenRefreshTimer) clearInterval(this.tokenRefreshTimer);
        if (this.refreshTimer) clearInterval(this.refreshTimer);
        if (this.flashTimer) clearTimeout(this.flashTimer);
        if (this.announcementClearTimer) clearTimeout(this.announcementClearTimer);
        this.stopWaitingAutoScroll();
        void this.queueSignalr.disconnect();
    }

    private normalizeBoard(raw: any): DisplayBoardResponse {
        const cur = raw?.currentToken ?? raw?.CurrentToken;
        const next = raw?.nextTokens ?? raw?.NextTokens ?? [];
        const nextArr = Array.isArray(next) ? next.map((t: any) => normalizeQueueTokenRow(t as QueueTokenModel)) : [];
        let current: QueueTokenModel | undefined;
        if (cur) { current = normalizeQueueTokenRow(cur as QueueTokenModel); }
        const boardCounterNo = raw?.counterNo ?? raw?.CounterNo ?? '';
        const nextArrWithRoom = nextArr.map((t: any) => ({
            ...t,
            counterNo: (t.counterNo && String(t.counterNo).trim()) ? t.counterNo : boardCounterNo
        }));
        return {
            currentToken: current,
            nextTokens: nextArrWithRoom,
            totalWaiting: raw?.totalWaiting ?? raw?.TotalWaiting ?? 0,
            totalCompleted: raw?.totalCompleted ?? raw?.TotalCompleted ?? 0,
            doctorName: raw?.doctorName ?? raw?.DoctorName ?? '',
            counterNo: boardCounterNo,
            lastUpdated: raw?.lastUpdated ?? raw?.LastUpdated
        };
    }

    async loadBoard(): Promise<void> {
        try {
            const raw = await this.tokenService.getDisplayBoard();
            const list = Array.isArray(raw) ? raw.map(r => this.normalizeBoard(r)) : [];
            this.displayBoards = list;
            this.pickHeroAndSide(list);
            this.loadError = false;
        } catch {
            this.loadError = true;
            if (!this.heroBoard) { this.heroBoard = null; }
        } finally {
            this.isLoading = false;
            setTimeout(() => {
                const el = this.waitingScroll?.nativeElement;
                if (el) el.scrollTop = 0;
            }, 0);
        }
    }

    private pickHeroAndSide(boards: DisplayBoardResponse[]): void {
        this.waitingPanelTokens = this.buildWaitingPanelTokens(boards);
        if (!boards.length) { this.heroBoard = null; this.initialBoardLoaded = true; return; }
        const withCurrent = boards.find(b => b.currentToken?.tokenNumber);
        const candidate = withCurrent ?? boards[0];
        this.heroBoard = candidate;
        const candidateTokenId = this.tokenUniqueId(candidate.currentToken);
        const isNewToken = candidateTokenId && candidateTokenId !== this.lastHeroTokenId;
        if (isNewToken) {
            this.lastHeroTokenId = candidateTokenId;
            if (this.initialBoardLoaded) {
                this.triggerTokenFlash();
                this.announceCurrentHeroToken();
            }
        }
        this.initialBoardLoaded = true;
    }

    private buildWaitingPanelTokens(boards: DisplayBoardResponse[]): WaitingPanelToken[] {
        const merged: WaitingPanelToken[] = [];
        const seen = new Set<string>();
        const addToken = (t: QueueTokenModel, boardCounter: string, isServing: boolean) => {
            const tid = String((t as any).tokenId ?? t.id ?? '').trim();
            const key = tid || `${String(t.doctorId ?? '')}|${(t.tokenNumber || '').trim()}`;
            if (seen.has(key)) return;
            seen.add(key);
            merged.push({ ...t, counterNo: (t.counterNo && String(t.counterNo).trim()) ? t.counterNo : boardCounter, isServing });
        };
        for (const board of boards) {
            const boardCounter = String(board.counterNo ?? '').trim();
            if (board.currentToken?.tokenNumber) { addToken(board.currentToken, boardCounter, true); }
            for (const t of board.nextTokens ?? []) { addToken(t, boardCounter, false); }
        }
        return merged.sort((a, b) => {
            if (a.isServing !== b.isServing) return a.isServing ? -1 : 1;
            return (a.queuePosition ?? 0) - (b.queuePosition ?? 0);
        });
    }

    private tokenUniqueId(t: QueueTokenModel | undefined): string {
        if (!t) return '';
        const tid = String((t as any).tokenId ?? t.id ?? '').trim();
        return tid || `${String(t.doctorId ?? '')}|${(t.tokenNumber || '').trim()}`;
    }

    private triggerTokenFlash(): void {
        this.tokenFlash = true;
        this.voicePulse = true;
        if (this.flashTimer) clearTimeout(this.flashTimer);
        this.flashTimer = setTimeout(() => { this.tokenFlash = false; this.voicePulse = false; }, 2200);
    }

    private announceCurrentHeroToken(force = false): void {
        if (!this.voiceEnabled) return;
        const t = this.heroBoard?.currentToken;
        const tokenNum = (t?.tokenNumber || '').trim();
        if (!tokenNum) return;
        const tokenId = this.tokenUniqueId(t) || tokenNum;
        if (!force && tokenId === this.lastSpokenTokenId) return;
        this.lastSpokenTokenId = tokenId;
        const room = (t?.counterNo || '').trim();
        this.triggerTokenFlash();
        speakTokenCallMultilang(tokenNum, room, this.voiceLangs);
    }

    heroTokenDisplay(): string {
        return this.heroBoard?.currentToken?.tokenNumber?.trim() || '—';
    }

    allWaitingTokens(): WaitingPanelToken[] {
        return this.waitingPanelTokens;
    }

    private startWaitingAutoScroll(): void {
        this.stopWaitingAutoScroll();
        if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
        this.waitingAutoScrollTimer = setInterval(() => this.tickWaitingScroll(), this.waitingScrollIntervalMs);
    }

    private stopWaitingAutoScroll(): void {
        if (this.waitingAutoScrollTimer) { clearInterval(this.waitingAutoScrollTimer); this.waitingAutoScrollTimer = null; }
    }

    private tickWaitingScroll(): void {
        const el = this.waitingScroll?.nativeElement;
        if (!el) return;
        const { scrollHeight, clientHeight, scrollTop } = el;
        if (scrollHeight <= clientHeight + 2) return;
        const max = scrollHeight - clientHeight;
        const next = scrollTop + this.waitingScrollStepPx;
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

    private async startQueueHub(): Promise<void> {
        await this.queueSignalr.connect({
            profile: 'general',
            onDataRefresh: () => this.loadBoard(),
            onAnnouncementBanner: (text) => {
                this.lastAnnouncementText = text;
                if (this.announcementClearTimer) clearTimeout(this.announcementClearTimer);
                this.announcementClearTimer = setTimeout(() => { this.lastAnnouncementText = ''; }, 20000);
            },
            useSpeech: true,
            speechLang: QUEUE_VOICE_BCP47[this.voiceLangs[0]],
            onTokenCalled: () => this.announceCurrentHeroToken(true),
            onConnectionChanged: (ok) => { this.queueHubConnected = ok; },
        });
    }
}
