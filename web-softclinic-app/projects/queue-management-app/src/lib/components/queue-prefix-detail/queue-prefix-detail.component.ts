import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormGroup, FormControl } from '@angular/forms';
import { CommonMethod } from 'pck-general-components';
import { QueuePrefixService } from '../../services/queue-prefix-service';
import { QueuePrefixModel } from '../../models/queue-prefix-model';
import Swal from 'sweetalert2';
import { SwalLoaderUtility } from '../../utilities/swal-loader-utility';

@Component({
    selector: 'qm-queue-prefix-detail',
    templateUrl: './queue-prefix-detail.component.html',
    styleUrls: ['./queue-prefix-detail.component.css']
})
export class QueuePrefixDetailComponent implements OnInit, AfterViewInit {
    model: QueuePrefixModel = new QueuePrefixModel();
    isEdit = false;
    id: string = '';
    formGroup: FormGroup;
    selectedDepartmentId: string = '';
    selectedLocationId: string = '';

    @ViewChild('departmentDDL', { static: false }) departmentDDL: any;
    @ViewChild('locationDDL', { static: false }) locationDDL: any;

    constructor(
        private route: ActivatedRoute,
        private router: Router,
        private prefixService: QueuePrefixService,
        public commonmethod: CommonMethod
    ) {
        this.formGroup = new FormGroup({
            Department: new FormControl(''),
            Location: new FormControl('')
        });
    }

    ngOnInit(): void {
        this.id = this.route.snapshot.params['id'];
        if (this.id) {
            this.isEdit = true;
        }
    }

    async ngAfterViewInit(): Promise<void> {
        SwalLoaderUtility.showLoader();
        try {
            await this.loadDepartments();
            if (this.isEdit && this.id) {
                try {
                    this.model = await this.prefixService.getById(this.id);
                    if (this.model.prefixType) {
                        setTimeout(() => {
                            this.selectedDepartmentId = this.model.prefixType;
                        });
                        await this.loadLocations(this.model.prefixType);
                    }
                } catch (error) {
                    console.error('Error loading prefix:', error);
                }
            }
        } finally {
            SwalLoaderUtility.hideLoader();
        }
    }

    async loadDepartments(): Promise<void> {
        try {
            const response: any = await this.commonmethod.getDepartment();
            if (this.departmentDDL && response?.value) {
                this.departmentDDL.setDataSource(response.value);
            }
        } catch { }
    }

    async loadLocations(departmentId: string): Promise<void> {
        try {
            const response: any = await this.commonmethod.getClinic(departmentId);
            if (this.locationDDL && response?.value) {
                this.locationDDL.setDataSource(response.value);
            }
        } catch { }
    }

    async onDepartmentChange(id: string): Promise<void> {
        this.selectedDepartmentId = id || '';
        this.model.prefixType = id || '';
        this.selectedLocationId = '';
        if (this.locationDDL) {
            this.locationDDL.setDataSource([]);
        }
        if (id) {
            await this.loadLocations(id);
            if (!this.model.name) {
                const deptData = this.departmentDDL?.dataSource || [];
                const dept = deptData.find((d: any) => d.id === id);
                if (dept) {
                    this.model.name = dept.name || dept.departmentName || '';
                }
            }
        }
    }

    onLocationChange(id: string): void {
        this.selectedLocationId = id || '';
    }

    async save(): Promise<void> {
        try {
            if (this.isEdit) {
                await this.prefixService.update(this.id, this.model);
            } else {
                await this.prefixService.create(this.model);
            }
            Swal.fire('Success', 'Prefix saved successfully.', 'success');
            this.router.navigate(['/queuemanagement/queue-prefix']);
        } catch (error) {
            Swal.fire('Error', 'Failed to save prefix.', 'error');
        }
    }

    cancel(): void {
        this.router.navigate(['/queuemanagement/queue-prefix']);
    }
}
