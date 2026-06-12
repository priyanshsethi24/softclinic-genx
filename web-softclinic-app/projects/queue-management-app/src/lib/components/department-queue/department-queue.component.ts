import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { CommonMethod, Filter, TableComponent } from 'pck-general-components';
import { QueueTokenService } from '../../services/queue-token-service';
import { DepartmentQueueModel, QueueTokenModel, normalizeQueueTokenRow } from '../../models/queue-token-model';
import { wrapClientPagedBody } from '../../utils/queue-client-paged-table.util';
import { SwalLoaderUtility } from '../../utilities/swal-loader-utility';

@Component({
    selector: 'qm-department-queue',
    templateUrl: './department-queue.component.html',
    styleUrls: ['./department-queue.component.css'],
})
export class DepartmentQueueComponent implements OnInit, OnDestroy {
    @ViewChild('deptTable', { static: false }) deptTable!: TableComponent;

    formGroup = new FormGroup({});
    departmentId = '';
    model: DepartmentQueueModel | null = null;
    tokenRows: QueueTokenModel[] = [];
    isLoading = true;
    loadError = false;
    private refreshInterval: ReturnType<typeof setInterval> | null = null;
    private initialLoadDone = false;

    constructor(
        private route: ActivatedRoute,
        private tokenService: QueueTokenService,
        public commonmethod: CommonMethod,
    ) {}

    ngOnInit(): void {
        this.departmentId = this.route.snapshot.params['departmentId'] || '';
        void this.load();
        this.refreshInterval = setInterval(() => void this.load(), 10000);
    }

    ngOnDestroy(): void {
        if (this.refreshInterval) {
            clearInterval(this.refreshInterval);
        }
    }

    private static normalize(raw: any): DepartmentQueueModel {
        const tokensRaw = raw?.tokens ?? raw?.Tokens ?? [];
        const tokens = (Array.isArray(tokensRaw) ? tokensRaw : []).map((t: QueueTokenModel) =>
            normalizeQueueTokenRow({ ...t } as QueueTokenModel));
        return {
            departmentId: String(raw?.departmentId ?? raw?.DepartmentId ?? ''),
            departmentName: raw?.departmentName ?? raw?.DepartmentName ?? '',
            totalWaiting: raw?.totalWaiting ?? raw?.TotalWaiting ?? 0,
            totalCalled: raw?.totalCalled ?? raw?.TotalCalled ?? 0,
            totalCompleted: raw?.totalCompleted ?? raw?.TotalCompleted ?? 0,
            tokens,
        };
    }

    private initOrRefreshTable(): void {
        if (!this.deptTable || !this.model) {
            return;
        }
        this.deptTable.bind((f: Filter) => Promise.resolve(wrapClientPagedBody(this.tokenRows, f)));
        void this.deptTable.refresh();
    }

    refreshTable(): void {
        void this.deptTable?.refresh();
    }

    async load(): Promise<void> {
        if (!this.departmentId) {
            this.isLoading = false;
            return;
        }
        if (!this.initialLoadDone) {
            SwalLoaderUtility.showLoader();
        }
        try {
            const raw = await this.tokenService.getDepartmentQueue(this.departmentId);
            this.model = DepartmentQueueComponent.normalize(raw);
            this.tokenRows = this.model.tokens || [];
            this.loadError = false;
            setTimeout(() => this.initOrRefreshTable(), 0);
        } catch {
            this.loadError = true;
            this.model = null;
            this.tokenRows = [];
            setTimeout(() => this.initOrRefreshTable(), 0);
        } finally {
            this.isLoading = false;
            if (!this.initialLoadDone) {
                this.initialLoadDone = true;
                SwalLoaderUtility.hideLoader();
            }
        }
    }
}
