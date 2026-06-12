import { Injectable } from '@angular/core';
import { CommonMethod, SharedService } from 'pck-general-components';

/**
 * Mirrors `gc-mat-table` / {@link TableComponent}: same `pageSizeOptions` and user default page size from user service.
 */
export const QUEUE_MAT_PAGINATOR_PAGE_SIZE_OPTIONS: number[] = [10, 20, 50, 100, 200];

@Injectable()
export class QueuePaginatorSettingsService {
    constructor(
        private readonly commonMethod: CommonMethod,
        private readonly sharedService: SharedService,
    ) { }

    /**
     * Same logic as `TableComponent.fetchData` when `pageSize` is undefined: load `pageSize` from `SharedService.getUser(userId)`.
     */
    async resolvePageSize(fallback = 10): Promise<number> {
        try {
            const userId = this.commonMethod.getTokenValue('UserId');
            if (!userId || userId === '00000000-0000-0000-0000-000000000000') {
                return fallback;
            }
            const res = await this.sharedService.getUser(String(userId));
            const raw = res?.pageSize ?? res?.PageSize;
            const n = typeof raw === 'string' ? parseInt(raw, 10) : Number(raw);
            if (Number.isFinite(n) && n > 0) {
                return n;
            }
        } catch {
            /* non-fatal — match gc-mat-table */
        }
        return fallback;
    }
}
