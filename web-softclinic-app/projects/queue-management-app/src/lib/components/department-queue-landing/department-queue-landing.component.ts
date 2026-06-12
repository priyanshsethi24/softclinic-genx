import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ResourceTranslationService } from 'pck-general-components';
import { QueueTokenService } from '../../services/queue-token-service';
import { SwalLoaderUtility } from '../../utilities/swal-loader-utility';

@Component({
    selector: 'qm-department-queue-landing',
    templateUrl: './department-queue-landing.component.html',
    styleUrls: ['./department-queue-landing.component.css'],
})
export class DepartmentQueueLandingComponent implements OnInit {
    departments: { id: string; name: string }[] = [];
    selectedDepartmentId = '';
    choosePlaceholder = '';
    isLoading = true;
    loadFailed = false;

    constructor(
        private router: Router,
        private tokenService: QueueTokenService,
        private translationService: ResourceTranslationService,
    ) {}

    async ngOnInit(): Promise<void> {
        this.choosePlaceholder = this.translationService.translate('DepartmentQueue.ChoosePlaceholder');
        SwalLoaderUtility.showLoader();
        try {
            this.departments = await this.tokenService.getDepartmentsForQueuePicker();
            this.loadFailed = this.departments.length === 0;
        } catch {
            this.departments = [];
            this.loadFailed = true;
        } finally {
            this.isLoading = false;
            SwalLoaderUtility.hideLoader();
        }
    }

    openQueue(): void {
        const id = this.selectedDepartmentId.trim();
        if (!id) {
            return;
        }
        void this.router.navigate(['/queuemanagement/department-queue', id]);
    }
}
