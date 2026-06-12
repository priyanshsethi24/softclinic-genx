import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import jwt_decode from 'jwt-decode';
import { QueueTokenService } from '../../services/queue-token-service';
import { QueueSignalrDisplayService } from '../../services/queue-signalr-display.service';
import { DoctorRoomDisplayModel } from '../../models/queue-token-model';
import { SwalLoaderUtility } from '../../utilities/swal-loader-utility';

const DOCTOR_ID_CLAIM_KEYS: string[] = [
    'DoctorId', 'doctorId', 'DoctorID',
    'EmployeeId', 'employeeId', 'EmployeeID',
    'UserId', 'userId',
    'sub', 'nameid',
    'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier',
    'http://schemas.microsoft.com/identity/claims/objectidentifier',
];

function pickDoctorIdFromClaims(decoded: Record<string, unknown>): string {
    for (const key of DOCTOR_ID_CLAIM_KEYS) {
        const v = decoded[key];
        if (v != null && String(v).trim() !== '') { return String(v).trim(); }
    }
    return '';
}

@Component({
    selector: 'qm-doctor-room-display',
    templateUrl: './doctor-room-display.component.html',
    styleUrls: ['../../styles/queue-display-shared.css', './doctor-room-display.component.css']
})
export class DoctorRoomDisplayComponent implements OnInit, OnDestroy {
    display: DoctorRoomDisplayModel | null = null;
    missingDoctorId = false;
    loadAttempted = false;
    loadError = false;
    doctorId: string = '';
    refreshInterval: any;
    lastAnnouncementText = '';
    queueHubConnected = false;
    private announcementClearTimer: ReturnType<typeof setTimeout> | null = null;
    private routeSub: Subscription | null = null;
    private tokenRefreshTimer: ReturnType<typeof setInterval> | null = null;
    private readonly TOKEN_REFRESH_INTERVAL_MS = 4 * 60 * 1000;
    private initialLoadDone = false;

    constructor(
        private route: ActivatedRoute,
        private tokenService: QueueTokenService,
        private queueSignalr: QueueSignalrDisplayService,
    ) { }

    ngOnInit(): void {
        this.keepSessionAlive();
        this.routeSub = this.route.paramMap.subscribe(() => {
            void this.bootstrapFromRouteOrToken();
        });
    }

    private async bootstrapFromRouteOrToken(): Promise<void> {
        if (this.refreshInterval) { clearInterval(this.refreshInterval); this.refreshInterval = null; }
        void this.queueSignalr.disconnect();
        this.doctorId = this.route.snapshot.params['doctorId'] || '';
        if (!this.doctorId) {
            try {
                const token = localStorage.getItem('access_token');
                if (token) {
                    const decoded: any = jwt_decode(token);
                    this.doctorId = pickDoctorIdFromClaims(decoded);
                }
            } catch { /* ignore */ }
        }
        this.missingDoctorId = !this.doctorId;
        this.display = null;
        this.loadAttempted = false;
        this.loadError = false;
        if (this.missingDoctorId) return;
        await this.loadDisplay();
        this.refreshInterval = setInterval(() => void this.loadDisplay(), 5000);
        void this.startHub();
    }

    ngOnDestroy(): void {
        this.routeSub?.unsubscribe();
        if (this.tokenRefreshTimer) clearInterval(this.tokenRefreshTimer);
        if (this.refreshInterval) clearInterval(this.refreshInterval);
        if (this.announcementClearTimer) clearTimeout(this.announcementClearTimer);
        void this.queueSignalr.disconnect();
    }

    async loadDisplay(): Promise<void> {
        if (!this.doctorId) return;
        if (!this.initialLoadDone) { SwalLoaderUtility.showLoader(); }
        try {
            const raw: any = await this.tokenService.getDoctorRoomDisplay(this.doctorId);
            if (raw && raw.departmentName == null && raw.DepartmentName != null) {
                raw.departmentName = raw.DepartmentName;
            }
            this.display = raw as DoctorRoomDisplayModel;
            this.loadError = false;
        } catch (error) {
            this.loadError = true;
        } finally {
            this.loadAttempted = true;
            if (!this.initialLoadDone) { this.initialLoadDone = true; SwalLoaderUtility.hideLoader(); }
        }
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
        if (!this.doctorId) return;
        await this.queueSignalr.connect({
            profile: 'doctorRoom',
            doctorId: this.doctorId,
            onDataRefresh: () => this.loadDisplay(),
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
