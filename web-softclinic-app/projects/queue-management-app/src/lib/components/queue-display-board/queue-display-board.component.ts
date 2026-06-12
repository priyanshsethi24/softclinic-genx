import { Component, OnInit, OnDestroy } from '@angular/core';
import { QueueTokenService } from '../../services/queue-token-service';
import { QueueSignalrDisplayService } from '../../services/queue-signalr-display.service';
import { DisplayBoardResponse, QueueTokenModel, normalizeQueueTokenRow } from '../../models/queue-token-model';
import { SwalLoaderUtility } from '../../utilities/swal-loader-utility';

@Component({
    selector: 'qm-queue-display-board',
    templateUrl: './queue-display-board.component.html',
    styleUrls: ['../../styles/queue-display-shared.css', './queue-display-board.component.css']
})
export class QueueDisplayBoardComponent implements OnInit, OnDestroy {
    displayBoards: DisplayBoardResponse[] = [];
    isLoading = true;
    refreshInterval: any;
    lastAnnouncementText = '';
    queueHubConnected = false;
    private announcementClearTimer: ReturnType<typeof setTimeout> | null = null;
    private initialLoadDone = false;

    constructor(
        private tokenService: QueueTokenService,
        private queueSignalr: QueueSignalrDisplayService,
    ) { }

    async ngOnInit(): Promise<void> {
        await this.loadDisplayBoard();
        this.isLoading = false;
        this.refreshInterval = setInterval(() => void this.loadDisplayBoard(), 10000);
        void this.startHub();
    }

    ngOnDestroy(): void {
        if (this.refreshInterval) clearInterval(this.refreshInterval);
        if (this.announcementClearTimer) clearTimeout(this.announcementClearTimer);
        void this.queueSignalr.disconnect();
    }

    private normalizeBoard(raw: any): DisplayBoardResponse {
        const cur = raw?.currentToken ?? raw?.CurrentToken;
        const next = raw?.nextTokens ?? raw?.NextTokens ?? [];
        const nextArr = Array.isArray(next) ? next.map((t: any) => normalizeQueueTokenRow(t as QueueTokenModel)) : [];
        let current: QueueTokenModel | undefined;
        if (cur) {
            current = normalizeQueueTokenRow(cur as QueueTokenModel);
        }
        return {
            currentToken: current,
            nextTokens: nextArr,
            totalWaiting: raw?.totalWaiting ?? raw?.TotalWaiting ?? 0,
            totalCompleted: raw?.totalCompleted ?? raw?.TotalCompleted ?? 0,
            doctorName: raw?.doctorName ?? raw?.DoctorName ?? '',
            counterNo: raw?.counterNo ?? raw?.CounterNo ?? '',
            lastUpdated: raw?.lastUpdated ?? raw?.LastUpdated
        };
    }

    async loadDisplayBoard(): Promise<void> {
        if (!this.initialLoadDone) {
            SwalLoaderUtility.showLoader();
        }
        try {
            const raw = await this.tokenService.getDisplayBoard();
            const list = Array.isArray(raw) ? raw.map(r => this.normalizeBoard(r)) : [];
            this.displayBoards = list;
        } catch (error) {
            console.error('Error loading display board:', error);
        } finally {
            if (!this.initialLoadDone) {
                this.initialLoadDone = true;
                SwalLoaderUtility.hideLoader();
            }
        }
    }

    private async startHub(): Promise<void> {
        await this.queueSignalr.connect({
            profile: 'general',
            onDataRefresh: () => this.loadDisplayBoard(),
            onAnnouncementBanner: (text) => {
                this.lastAnnouncementText = text;
                if (this.announcementClearTimer) clearTimeout(this.announcementClearTimer);
                this.announcementClearTimer = setTimeout(() => { this.lastAnnouncementText = ''; }, 20000);
            },
            useSpeech: true,
            onConnectionChanged: (ok) => { this.queueHubConnected = ok; },
        });
    }
}
