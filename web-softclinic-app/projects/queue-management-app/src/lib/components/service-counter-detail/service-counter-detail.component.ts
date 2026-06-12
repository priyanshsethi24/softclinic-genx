import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormGroup, FormControl } from '@angular/forms';
import { CommonMethod } from 'pck-general-components';
import { ServiceCounterService } from '../../services/service-counter-service';
import { CreateServiceCounterRequest } from '../../models/service-counter-model';
import Swal from 'sweetalert2';
import { SwalLoaderUtility } from '../../utilities/swal-loader-utility';

@Component({
    selector: 'qm-service-counter-detail',
    templateUrl: './service-counter-detail.component.html',
    styleUrls: ['./service-counter-detail.component.css']
})
export class ServiceCounterDetailComponent implements OnInit, AfterViewInit {
    model: CreateServiceCounterRequest = new CreateServiceCounterRequest();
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
        private counterService: ServiceCounterService,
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
                    const counter = await this.counterService.getById(this.id);
                    this.model.counterNumber = counter.counterNumber;
                    this.model.counterName = counter.counterName;
                    this.model.location = counter.location;
                    this.model.departmentId = counter.departmentId;
                    this.model.departmentName = counter.departmentName;
                    this.model.capabilities = counter.capabilities;
                    if (counter.departmentId) {
                        setTimeout(() => {
                            this.selectedDepartmentId = counter.departmentId;
                        });
                        await this.loadLocations(counter.departmentId);
                    }
                } catch (error) { console.error('Error:', error); }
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

    async onDepartmentChange(id: string): Promise<void> {
        this.selectedDepartmentId = id || '';
        this.model.departmentId = id || '';
        this.selectedLocationId = '';
        this.model.location = '';
        if (this.locationDDL) {
            this.locationDDL.setDataSource([]);
        }
        const deptData = this.departmentDDL?.dataSource || [];
        const dept = deptData.find((d: any) => d.id === id);
        this.model.departmentName = dept?.name || dept?.departmentName || '';
        if (id) {
            await this.loadLocations(id);
        }
    }

    async loadLocations(departmentId: string): Promise<void> {
        try {
            const response: any = await this.commonmethod.getClinic(departmentId);
            if (this.locationDDL && response?.value) {
                this.locationDDL.setDataSource(response.value);
                if (this.model.location) {
                    const match = response.value.find((l: any) =>
                        (l.name || '').toLowerCase() === this.model.location.toLowerCase()
                    );
                    if (match) {
                        setTimeout(() => {
                            this.selectedLocationId = match.clinicId || match.id || '';
                        });
                    }
                }
            }
        } catch { }
    }

    onLocationChange(id: string): void {
        this.selectedLocationId = id || '';
        const locData = this.locationDDL?.dataSource || [];
        const loc = locData.find((l: any) => (l.clinicId || l.id) === id);
        this.model.location = loc?.name || '';
    }

    async save(): Promise<void> {
        try {
            if (this.isEdit) {
                await this.counterService.update(this.id, this.model);
            } else {
                await this.counterService.create(this.model);
            }
            Swal.fire('Success', 'Counter saved.', 'success');
            this.router.navigate(['/queuemanagement/service-counter']);
        } catch (error) { Swal.fire('Error', 'Failed to save.', 'error'); }
    }

    cancel(): void { this.router.navigate(['/queuemanagement/service-counter']); }
}
