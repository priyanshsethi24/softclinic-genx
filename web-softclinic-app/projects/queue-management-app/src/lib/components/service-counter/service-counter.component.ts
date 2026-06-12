import { Component, OnInit, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonMethod, Filter, TableActionColumn, TableComponent } from 'pck-general-components';
import { ServiceCounterService } from '../../services/service-counter-service';
import { ServiceCounterModel } from '../../models/service-counter-model';
import { wrapClientPagedBody } from '../../utils/queue-client-paged-table.util';
import Swal from 'sweetalert2';
import { SwalLoaderUtility } from '../../utilities/swal-loader-utility';

@Component({
    selector: 'qm-service-counter',
    templateUrl: './service-counter.component.html',
    styleUrls: ['./service-counter.component.css'],
})
export class ServiceCounterComponent implements OnInit {
    @ViewChild('counterTable', { static: false }) counterTable!: TableComponent;

    formGroup = new FormGroup({});
    allCounters: ServiceCounterModel[] = [];
    isLoading = true;

    counterActionColumns: TableActionColumn[] = [
        {
            icon: 'lock_open',
            title: 'Open',
            checkActionEnabled: true,
            enabled: (row: ServiceCounterModel) => row.counterStatus !== 'Active',
            click: (row: ServiceCounterModel) => {
                void this.openCounter(row.id);
            },
        },
        {
            icon: 'free_breakfast',
            title: 'Break',
            checkActionEnabled: true,
            enabled: (row: ServiceCounterModel) => row.counterStatus === 'Active',
            click: (row: ServiceCounterModel) => {
                void this.breakCounter(row.id);
            },
        },
        {
            icon: 'lock',
            title: 'Close',
            checkActionEnabled: true,
            enabled: (row: ServiceCounterModel) => row.counterStatus !== 'Idle',
            click: (row: ServiceCounterModel) => {
                void this.closeCounter(row.id);
            },
        },
        {
            icon: 'edit',
            title: 'Edit',
            checkActionEnabled: true,
            enabled: () => true,
            click: (row: ServiceCounterModel) => this.edit(row.id),
        },
        {
            icon: 'delete',
            title: 'Delete',
            checkActionEnabled: true,
            enabled: () => true,
            click: (row: ServiceCounterModel) => {
                void this.deleteCounter(row.id);
            },
        },
    ];

    constructor(
        private counterService: ServiceCounterService,
        private router: Router,
        public commonmethod: CommonMethod,
    ) {}

    async ngOnInit(): Promise<void> {
        await this.loadCounters();
        this.isLoading = false;
        setTimeout(() => this.initTable(), 0);
    }

    private tableInitialized = false;

    private initTable(): void {
        if (!this.counterTable) {
            return;
        }
        this.counterTable.bind((f: Filter) => Promise.resolve(wrapClientPagedBody(this.allCounters, f)));
        this.tableInitialized = true;
        void this.counterTable.refresh();
    }

    refreshTable(): void {
        if (this.tableInitialized && this.counterTable) {
            void this.counterTable.refresh();
        }
    }

    async loadCounters(): Promise<void> {
        SwalLoaderUtility.showLoader();
        try {
            const list = await this.counterService.getAll();
            this.allCounters = Array.isArray(list) ? list : [];
            this.refreshTable();
        } catch (error) {
            console.error('Error loading counters:', error);
            this.allCounters = [];
            this.refreshTable();
        } finally {
            SwalLoaderUtility.hideLoader();
        }
    }

    create(): void {
        this.router.navigate(['/queuemanagement/service-counter/create']);
    }

    edit(id: string): void {
        this.router.navigate([`/queuemanagement/service-counter/edit/${id}`]);
    }

    async openCounter(id: string): Promise<void> {
        try {
            await this.counterService.openCounter(id);
            await this.loadCounters();
        } catch (e) {
            Swal.fire('Error', 'Failed.', 'error');
        }
    }

    async closeCounter(id: string): Promise<void> {
        try {
            await this.counterService.closeCounter(id);
            await this.loadCounters();
        } catch (e) {
            Swal.fire('Error', 'Failed.', 'error');
        }
    }

    async breakCounter(id: string): Promise<void> {
        try {
            await this.counterService.breakCounter(id);
            await this.loadCounters();
        } catch (e) {
            Swal.fire('Error', 'Failed.', 'error');
        }
    }

    async deleteCounter(id: string): Promise<void> {
        const confirm = await Swal.fire({ title: 'Delete?', icon: 'warning', showCancelButton: true, confirmButtonText: 'Yes' });
        if (confirm.isConfirmed) {
            try {
                await this.counterService.deleteCounter(id);
                await this.loadCounters();
            } catch (e) {
                Swal.fire('Error', 'Failed.', 'error');
            }
        }
    }
}
