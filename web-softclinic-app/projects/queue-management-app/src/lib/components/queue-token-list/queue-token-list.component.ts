import { DatePipe } from '@angular/common';
import { AfterViewInit, Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';
import {
    CommonMethod,
    Filter,
    TableActionColumn,
    TableComponent,
} from 'pck-general-components';
import Swal from 'sweetalert2';
import { SwalLoaderUtility } from '../../utilities/swal-loader-utility';
import jwt_decode from 'jwt-decode';
import { QueueTokenService } from '../../services/queue-token-service';
import {
    CallNextRequest,
    CallSpecificRequest,
    CompleteTokenRequest,
    NoShowRequest,
    normalizeQueueTokenRow,
    QueueStatistics,
    QueueTokenModel,
    SkipTokenRequest,
} from '../../models/queue-token-model';
type QueueTableRow = QueueTokenModel & { arrivalTimeDisplay?: string };

type TotalCountHeaderLike = {
    has: (n: string) => boolean;
    get: (n: string) => string | null;
};

@Component({
    selector: 'qm-queue-token-list',
    templateUrl: './queue-token-list.component.html',
    styleUrls: ['./queue-token-list.component.css'],
    providers: [DatePipe],
})
export class QueueTokenListComponent implements OnInit, AfterViewInit, OnDestroy {
    @ViewChild('listTable', { static: false }) listTable!: TableComponent;

    formGroup = new FormGroup({});
    doctorId = '';
    statistics: QueueStatistics | null = null;

    get waitingCount(): number {
        if (!this.statistics || this.statistics.waitingTokens == null) {
            return 0;
        }
        return this.statistics.waitingTokens;
    }

    get calledCount(): number {
        if (!this.statistics || this.statistics.calledTokens == null) {
            return 0;
        }
        return this.statistics.calledTokens;
    }

    queueActionColumns: TableActionColumn[] = [
        {
            icon: 'call',
            title: 'Call',
            checkActionEnabled: true,
            enabled: (row: QueueTableRow) => row.tokenStatus === 'Waiting',
            click: (row: QueueTableRow) => {
                void this.callSpecific(row.id);
            },
        },
        {
            icon: 'check_circle',
            title: 'Done',
            checkActionEnabled: true,
            enabled: (row: QueueTableRow) => row.tokenStatus === 'Called' || row.tokenStatus === 'InService',
            click: (row: QueueTableRow) => {
                void this.completeToken(row.id);
            },
        },
        {
            icon: 'skip_next',
            title: 'Skip',
            checkActionEnabled: true,
            enabled: (row: QueueTableRow) =>
                row.tokenStatus === 'Waiting' || row.tokenStatus === 'Called' || row.tokenStatus === 'InService',
            click: (row: QueueTableRow) => {
                void this.skipToken(row.id);
            },
        },
        {
            icon: 'person_off',
            title: 'No show',
            checkActionEnabled: true,
            enabled: (row: QueueTableRow) => row.tokenStatus === 'Called' || row.tokenStatus === 'InService',
            click: (row: QueueTableRow) => {
                void this.noShow(row.id);
            },
        },
    ];

    private refreshInterval!: ReturnType<typeof setInterval>;
    private navSub?: Subscription;
    private initialLoadDone = false;

    constructor(
        private route: ActivatedRoute,
        private router: Router,
        private tokenService: QueueTokenService,
        public commonmethod: CommonMethod,
        private datePipe: DatePipe,
    ) {}

    ngOnInit(): void {
        this.resolveDoctorId();
        this.refreshInterval = setInterval(() => {
            if (!this.doctorId || !this.listTable) {
                return;
            }
            void this.listTable.refresh();
            void this.loadStatistics();
        }, 15000);

        this.navSub = this.router.events
            .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
            .subscribe((e: NavigationEnd) => {
                const url = e.urlAfterRedirects || '';
                if (url.includes('queue-list') && this.doctorId && this.listTable) {
                    void this.listTable.refresh();
                    void this.loadStatistics();
                }
            });
    }

    ngAfterViewInit(): void {
        if (!this.doctorId || !this.listTable) {
            return;
        }
        this.listTable.bind((f: Filter) => this.fetchQueuePage(f));
        void this.listTable.refresh();
        void this.loadStatistics();
    }

    ngOnDestroy(): void {
        if (this.refreshInterval) {
            clearInterval(this.refreshInterval);
        }
        this.navSub?.unsubscribe();
    }

    private resolveDoctorId(): void {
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
    }

    private mapRow(raw: QueueTokenModel): QueueTableRow {
        const row = normalizeQueueTokenRow({ ...raw }) as QueueTableRow;
        const d = row.arrivalTime ? new Date(row.arrivalTime as unknown as string | number | Date) : null;
        row.arrivalTimeDisplay =
            d && !isNaN(d.getTime()) ? this.datePipe.transform(d, 'shortTime') || '' : '';
        return row;
    }

    private totalCountHeaders(total: number): TotalCountHeaderLike {
        return {
            has: (name: string) => name === 'TotalCount',
            get: (name: string) => (name === 'TotalCount' ? String(total) : null),
        };
    }

    private fetchQueuePage(filter: Filter): Promise<{ body: QueueTableRow[]; headers: TotalCountHeaderLike }> {
        if (!this.initialLoadDone) {
            SwalLoaderUtility.showLoader();
        }
        const page = filter.page || 1;
        const perPage = filter.perPage || 10;
        return this.tokenService.getDoctorQueue(this.doctorId, page, perPage).then((result: any) => {
            const rawItems = result?.items ?? result?.Items ?? [];
            const total = result?.totalCount ?? result?.TotalCount ?? 0;
            const body = rawItems.map((t: QueueTokenModel) => this.mapRow(t));
            if (!this.initialLoadDone) {
                this.initialLoadDone = true;
                SwalLoaderUtility.hideLoader();
            }
            return { body, headers: this.totalCountHeaders(total) };
        }).catch((err) => {
            if (!this.initialLoadDone) {
                this.initialLoadDone = true;
                SwalLoaderUtility.hideLoader();
            }
            throw err;
        });
    }

    searchQueue(): void {
        if (this.listTable) {
            void this.listTable.refresh();
        }
        void this.loadStatistics();
    }

    closeQueue(): void {
        void this.router.navigate(['/queuemanagement/queue-dashboard']);
    }

    refreshQueue(): void {
        this.searchQueue();
    }

    private async loadStatistics(): Promise<void> {
        if (!this.doctorId) {
            return;
        }
        try {
            const raw: any = await this.tokenService.getStatistics(this.doctorId);
            this.statistics = raw
                ? {
                      ...raw,
                      waitingTokens: raw.waitingTokens ?? raw.WaitingTokens ?? 0,
                      calledTokens: raw.calledTokens ?? raw.CalledTokens ?? 0,
                  }
                : null;
        } catch {
            this.statistics = null;
        }
    }

    async callNext(): Promise<void> {
        try {
            const request: CallNextRequest = { doctorId: this.doctorId };
            const result = await this.tokenService.callNext(request);
            if (result) {
                Swal.fire('Success', `Token ${result.tokenNumber} called - ${result.patientName}`, 'success');
                if (this.listTable) {
                    await this.listTable.refresh();
                }
                await this.loadStatistics();
            } else {
                Swal.fire('Info', 'No waiting tokens found.', 'info');
            }
        } catch (error: any) {
            const msg = error?.error?.error || error?.rejection?.error?.error || 'Failed to call next token.';
            if (msg.toLowerCase().includes('no waiting token')) {
                Swal.fire('Info', 'No waiting tokens in queue.', 'info');
            } else {
                Swal.fire('Error', msg, 'error');
            }
        }
    }

    async callSpecific(tokenId: string): Promise<void> {
        try {
            const request: CallSpecificRequest = { tokenId };
            const result = await this.tokenService.callSpecific(request);
            if (result) {
                Swal.fire('Success', `Token ${result.tokenNumber} called`, 'success');
                if (this.listTable) {
                    await this.listTable.refresh();
                }
                await this.loadStatistics();
            }
        } catch {
            Swal.fire('Error', 'Failed to call token.', 'error');
        }
    }

    async completeToken(tokenId: string): Promise<void> {
        try {
            const request: CompleteTokenRequest = { tokenId };
            await this.tokenService.completeToken(request);
            Swal.fire('Success', 'Token completed.', 'success');
            if (this.listTable) {
                await this.listTable.refresh();
            }
            await this.loadStatistics();
        } catch {
            Swal.fire('Error', 'Failed to complete token.', 'error');
        }
    }

    async skipToken(tokenId: string): Promise<void> {
        const { value: reason } = await Swal.fire({
            title: 'Skip Token',
            input: 'text',
            inputLabel: 'Reason for skipping',
            showCancelButton: true,
        });
        if (reason !== undefined) {
            try {
                const request: SkipTokenRequest = { tokenId, reason: reason || '' };
                await this.tokenService.skipToken(request);
                Swal.fire('Success', 'Token skipped.', 'success');
                if (this.listTable) {
                    await this.listTable.refresh();
                }
                await this.loadStatistics();
            } catch {
                Swal.fire('Error', 'Failed to skip token.', 'error');
            }
        }
    }

    async noShow(tokenId: string): Promise<void> {
        try {
            const request: NoShowRequest = { tokenId, reason: 'Patient did not respond' };
            await this.tokenService.noShow(request);
            Swal.fire('Success', 'Marked as no-show.', 'success');
            if (this.listTable) {
                await this.listTable.refresh();
            }
            await this.loadStatistics();
        } catch {
            Swal.fire('Error', 'Failed to mark no-show.', 'error');
        }
    }
}
