import { Component, OnInit, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonMethod, Filter, TableActionColumn, TableComponent } from 'pck-general-components';
import { QueuePrefixService } from '../../services/queue-prefix-service';
import { QueuePrefixModel } from '../../models/queue-prefix-model';
import { wrapClientPagedBody } from '../../utils/queue-client-paged-table.util';
import Swal from 'sweetalert2';
import { SwalLoaderUtility } from '../../utilities/swal-loader-utility';

@Component({
    selector: 'qm-queue-prefix',
    templateUrl: './queue-prefix.component.html',
    styleUrls: ['./queue-prefix.component.css'],
})
export class QueuePrefixComponent implements OnInit {
    @ViewChild('prefixTable', { static: false })
    prefixTable!: TableComponent;

    formGroup = new FormGroup({});
    allPrefixes: QueuePrefixModel[] = [];
    isLoading = true;

    prefixActionColumns: TableActionColumn[] = [
        {
            icon: 'edit',
            title: 'Edit',
            checkActionEnabled: true,
            enabled: () => true,
            click: (row: QueuePrefixModel) => this.edit(row.id),
        },
        {
            icon: 'delete',
            title: 'Delete',
            checkActionEnabled: true,
            enabled: () => true,
            click: (row: QueuePrefixModel) => {
                void this.deletePrefix(row.id);
            },
        },
    ];

    constructor(
        private prefixService: QueuePrefixService,
        private router: Router,
        public commonmethod: CommonMethod,
    ) { }

    async ngOnInit(): Promise<void> {
        await this.loadPrefixes();
        this.isLoading = false;
        setTimeout(() => this.initTable(), 0);
    }

    private tableInitialized = false;

    private initTable(): void {
        if (!this.prefixTable) {
            return;
        }
        this.prefixTable.bind((f: Filter) => Promise.resolve(wrapClientPagedBody(this.allPrefixes, f)));
        this.tableInitialized = true;
        void this.prefixTable.refresh();
    }

    refreshTable(): void {
        if (this.tableInitialized && this.prefixTable) {
            void this.prefixTable.refresh();
        }
    }

    async loadPrefixes(): Promise<void> {
        SwalLoaderUtility.showLoader();
        try {
            const result = await this.prefixService.getAll();
            const list = result?.value || result || [];
            this.allPrefixes = Array.isArray(list) ? list : [];
            this.refreshTable();
        } catch (error) {
            console.error('Error loading prefixes:', error);
            this.allPrefixes = [];
            this.refreshTable();
        } finally {
            SwalLoaderUtility.hideLoader();
        }
    }

    create(): void {
        this.router.navigate(['/queuemanagement/queue-prefix/create']);
    }

    edit(id: string): void {
        this.router.navigate([`/queuemanagement/queue-prefix/edit/${id}`]);
    }

    async deletePrefix(id: string): Promise<void> {
        const confirm = await Swal.fire({
            title: 'Delete?',
            text: 'Are you sure?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Yes',
        });
        if (confirm.isConfirmed) {
            try {
                await this.prefixService.deletePrefix(id);
                Swal.fire('Deleted', 'Prefix deleted.', 'success');
                await this.loadPrefixes();
            } catch (error) {
                Swal.fire('Error', 'Failed to delete.', 'error');
            }
        }
    }
}
