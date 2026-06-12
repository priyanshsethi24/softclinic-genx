import { Component, OnInit, OnDestroy } from '@angular/core';
import { QueueTokenService } from '../../services/queue-token-service';
import { QueueStatistics, DisplayBoardResponse } from '../../models/queue-token-model';
import { SwalLoaderUtility } from '../../utilities/swal-loader-utility';

@Component({
    selector: 'qm-queue-dashboard',
    templateUrl: './queue-dashboard.component.html',
    styleUrls: ['./queue-dashboard.component.css']
})
export class QueueDashboardComponent implements OnInit, OnDestroy {
    statistics: QueueStatistics | null = null;
    displayBoards: DisplayBoardResponse[] = [];
    doctorOptions: { id: string; name: string }[] = [];
    isLoading = true;
    selectedDoctorId: string = '';
    refreshInterval: any;

    constructor(
        private tokenService: QueueTokenService,
    ) { }

    async ngOnInit(): Promise<void> {
        await this.loadDashboardData();
        this.isLoading = false;
        this.refreshInterval = setInterval(() => void this.refreshBoardsAndStats(), 30000);
    }

    ngOnDestroy(): void {
        if (this.refreshInterval) clearInterval(this.refreshInterval);
    }

    async loadDashboardData(): Promise<void> {
        SwalLoaderUtility.showLoader();
        try {
            await this.loadDisplayBoard();
        } catch (error) {
            console.error('Error loading dashboard data:', error);
        } finally {
            SwalLoaderUtility.hideLoader();
        }
    }

    private async refreshBoardsAndStats(): Promise<void> {
        await this.loadDisplayBoard();
    }

    async loadDisplayBoard(): Promise<void> {
        try {
            this.displayBoards = await this.tokenService.getDisplayBoard();
            this.rebuildDoctorOptions();
        } catch (error) {
            console.error('Error loading display board:', error);
        }
    }

    private rebuildDoctorOptions(): void {
        const map = new Map<string, string>();
        for (const b of this.displayBoards) {
            const id =
                b.currentToken?.doctorId ||
                (b.nextTokens && b.nextTokens.length > 0 ? b.nextTokens[0].doctorId : '');
            if (id) {
                map.set(id, b.doctorName || 'Doctor');
            }
        }
        this.doctorOptions = Array.from(map.entries()).map(([id, name]) => ({ id, name }));
        if (this.doctorOptions.length === 0) {
            this.selectedDoctorId = '';
            this.statistics = null;
            return;
        }
        const stillValid = this.doctorOptions.some((d) => d.id === this.selectedDoctorId);
        if (!stillValid) {
            this.selectedDoctorId = this.doctorOptions[0].id;
        }
        void this.loadStatistics(this.selectedDoctorId);
    }

    async loadStatistics(doctorId: string): Promise<void> {
        if (!doctorId) {
            this.statistics = null;
            return;
        }
        try {
            this.statistics = await this.tokenService.getStatistics(doctorId);
        } catch (error) {
            console.error('Error loading statistics:', error);
            this.statistics = null;
        }
    }

    async onDoctorStatsChange(id: string): Promise<void> {
        this.selectedDoctorId = id;
        await this.loadStatistics(id);
    }

    getTotalWaiting(): number {
        return this.displayBoards.reduce((sum, b) => sum + (b.totalWaiting || 0), 0);
    }

    getTotalDoctors(): number {
        return this.displayBoards.length;
    }

    getCurrentlyServing(): number {
        return this.displayBoards.filter(b => b.currentToken != null).length;
    }
}
