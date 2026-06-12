import { DatePipe } from '@angular/common';
import { AfterViewInit, Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { CommonMethod, Filter, TableComponent } from 'pck-general-components';
import { QueueTokenService } from '../../services/queue-token-service';
import { QueueTokenModel, normalizeQueueTokenRow } from '../../models/queue-token-model';
import { wrapClientPagedBody } from '../../utils/queue-client-paged-table.util';
import Swal from 'sweetalert2';
import { SwalLoaderUtility } from '../../utilities/swal-loader-utility';
import jwt_decode from 'jwt-decode';

type WaitingRow = QueueTokenModel & { arrivalTimeDisplay?: string };

@Component({
    selector: 'qm-doctor-screen',
    templateUrl: './doctor-screen.component.html',
    styleUrls: ['./doctor-screen.component.css'],
    providers: [DatePipe],
})
export class DoctorScreenComponent implements OnInit, AfterViewInit, OnDestroy {
    @ViewChild('queueTable', { static: false }) queueTable!: TableComponent;

    formGroup = new FormGroup({});
    waitingRows: WaitingRow[] = [];
    tokens: QueueTokenModel[] = [];
    currentToken: QueueTokenModel | null = null;
    doctorId: string = '';
    isLoading = true;
    refreshInterval: ReturnType<typeof setInterval> | null = null;
    private loadingInProgress = false;
    private initialLoadDone = false;

    constructor(
        private route: ActivatedRoute,
        private tokenService: QueueTokenService,
        public commonmethod: CommonMethod,
        private datePipe: DatePipe,
    ) { }

    async ngOnInit(): Promise<void> {
        this.doctorId = this.route.snapshot.params['doctorId'] || '';
        if (!this.doctorId) {
            try {
                const token = localStorage.getItem('access_token');
                if (token) {
                    const decoded: any = jwt_decode(token);
                    this.doctorId =
                        decoded.DoctorId ||
                        decoded.doctorId ||
                        decoded.EmployeeId ||
                        decoded.employeeId ||
                        decoded.UserId ||
                        decoded.userId ||
                        decoded.sub ||
                        '';
                }
            } catch {
                /* ignore */
            }
        }
        if (this.doctorId) {
            await this.loadQueue();
        }
        this.isLoading = false;
        this.refreshInterval = setInterval(() => {
            void this.loadQueue();
        }, 10000);
    }

    ngAfterViewInit(): void {
        this.initQueueTable();
    }

    ngOnDestroy(): void {
        if (this.refreshInterval) {
            clearInterval(this.refreshInterval);
        }
    }

    private mapWaitingRow(t: QueueTokenModel): WaitingRow {
        const n = normalizeQueueTokenRow({ ...t });
        const d = n.arrivalTime ? new Date(n.arrivalTime as unknown as string | number | Date) : null;
        const arrivalTimeDisplay =
            d && !isNaN(d.getTime()) ? this.datePipe.transform(d, 'shortTime') || '' : '';
        return { ...n, arrivalTimeDisplay };
    }

    private tableInitialized = false;

    private initQueueTable(): void {
        if (!this.queueTable) {
            return;
        }
        this.queueTable.bind((f: Filter) => Promise.resolve(wrapClientPagedBody(this.waitingRows, f)));
        this.tableInitialized = true;
        void this.queueTable.refresh();
    }

    refreshQueueTable(): void {
        if (this.tableInitialized && this.queueTable) {
            void this.queueTable.refresh();
        }
    }

    async loadQueue(): Promise<void> {
        if (!this.doctorId || this.loadingInProgress) {
            return;
        }
        this.loadingInProgress = true;
        if (!this.initialLoadDone) {
            SwalLoaderUtility.showLoader();
        }
        try {
            const result = await this.tokenService.getDoctorQueue(this.doctorId, 1, 100);
            this.tokens = ((result && result.items) ? result.items : []).map((t) => normalizeQueueTokenRow(t));
            this.waitingRows = this.tokens
                .filter((t) => (t.tokenStatus || '').toLowerCase() === 'waiting')
                .map((t) => this.mapWaitingRow(t));
            this.currentToken =
                this.tokens.find((t) => {
                    const s = (t.tokenStatus || '').toLowerCase();
                    return s === 'called' || s === 'inservice';
                }) || null;
            this.refreshQueueTable();
        } catch {
            // silently ignore — API errors handled by pck-api interceptor
        } finally {
            this.loadingInProgress = false;
            if (!this.initialLoadDone) {
                this.initialLoadDone = true;
                SwalLoaderUtility.hideLoader();
            }
        }
    }

    getWaitingTokens(): QueueTokenModel[] {
        return this.tokens.filter((t) => (t.tokenStatus || '').toLowerCase() === 'waiting');
    }

    async callNext(): Promise<void> {
        try {
            if (this.currentToken?.id) {
                try { await this.tokenService.completeToken({ tokenId: this.currentToken.id }); } catch { /* ignore; proceed to call next */ }
            }
            const result = await this.tokenService.callNext({ doctorId: this.doctorId });
            if (result) {
                Swal.fire('Called', `Token ${result.tokenNumber} - ${result.patientName}`, 'success');
                await this.loadQueue();
            }
        } catch (error: any) {
            Swal.fire('Info', 'No waiting tokens in queue.', 'info');
        }
    }

    async recall(): Promise<void> {
        if (!this.currentToken) {
            return;
        }
        try {
            const result = await this.tokenService.recallToken({ tokenId: this.currentToken.id });
            if (result) {
                Swal.fire('Recalled', `Token ${result.tokenNumber} recalled`, 'success');
                await this.loadQueue();
            }
        } catch (error) {
            Swal.fire('Error', 'Failed to recall token.', 'error');
        }
    }

    async markInService(): Promise<void> {
        if (!this.currentToken) {
            return;
        }
        try {
            await this.tokenService.markInService(this.currentToken.id);
            await this.loadQueue();
        } catch (error) {
            Swal.fire('Error', 'Failed to mark in-service.', 'error');
        }
    }

    async skip(): Promise<void> {
        if (!this.currentToken) {
            return;
        }
        const { value: reason } = await Swal.fire({
            title: 'Skip Token',
            input: 'text',
            inputLabel: 'Reason',
            showCancelButton: true,
        });
        if (reason !== undefined) {
            try {
                await this.tokenService.skipToken({ tokenId: this.currentToken.id, reason: reason || '' });
                Swal.fire('Skipped', 'Token skipped.', 'success');
                await this.loadQueue();
            } catch (error) {
                Swal.fire('Error', 'Failed to skip.', 'error');
            }
        }
    }

    async noShow(): Promise<void> {
        if (!this.currentToken) {
            return;
        }
        try {
            await this.tokenService.noShow({ tokenId: this.currentToken.id, reason: 'Patient did not respond' });
            Swal.fire('No Show', 'Marked as no-show.', 'success');
            await this.loadQueue();
        } catch (error) {
            Swal.fire('Error', 'Failed to mark no-show.', 'error');
        }
    }

    async complete(): Promise<void> {
        if (!this.currentToken) {
            return;
        }
        try {
            await this.tokenService.completeToken({ tokenId: this.currentToken.id });
            Swal.fire('Done', 'Token completed.', 'success');
            await this.loadQueue();
        } catch (error) {
            Swal.fire('Error', 'Failed to complete.', 'error');
        }
    }

    getStatusBadgeClass(status: string): string {
        switch (status) {
            case 'Waiting':
                return 'badge-warning';
            case 'Called':
                return 'badge-primary';
            case 'InService':
                return 'badge-info';
            case 'Completed':
                return 'badge-success';
            case 'Skipped':
                return 'badge-secondary';
            case 'NoShow':
                return 'badge-danger';
            case 'Transferred':
                return 'badge-dark';
            default:
                return 'badge-light';
        }
    }

    getPriorityBadgeClass(priority: string): string {
        switch (priority) {
            case 'Emergency':
            case 'Ambulance':
                return 'badge-danger';
            case 'SeniorCitizen':
            case 'Pregnant':
            case 'Child':
            case 'Disabled':
                return 'badge-warning';
            case 'VIP':
                return 'badge-info';
            case 'Appointment':
                return 'badge-primary';
            default:
                return 'badge-light';
        }
    }
}
