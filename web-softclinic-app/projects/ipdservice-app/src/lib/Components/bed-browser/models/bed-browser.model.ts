/**
 * Bed Browser models.
 * Re-exports existing project models and adds new interfaces for the Bed Browser feature.
 */

// ── Re-export existing models (DO NOT duplicate) ──
export { BedmasterModel, BedstatusModel, BedSearchModel } from '../../../models/bedmaster-model';
export { BedclassModel } from '../../../models/bedclass-model';
export { WardmasterModel } from '../../../models/wardmaster-model';
export { RoommasterModel } from '../../../models/roommaster-model';

// ── Bed status type ──
// The backend uses uppercase strings: 'VACANT', 'OCCUPIED'.
// We extend with additional statuses for future use.
export type BedStatusType = 'VACANT' | 'OCCUPIED' | 'MAINTENANCE' | 'RESERVED' | 'HOUSEKEEPING';

// ── Filter state for the bed browser ──
export interface IBedFilter {
  hospitalId: string | null;
  wardId: string | null;
  roomId: string | null;
  bedClassId: string | null;
  status: BedStatusType | 'All';
  searchTerm: string;
}

// ── Summary counts (maps to BedStatusDto from backend) ──
export interface IBedSummary {
  total: number;
  vacant: number;
  occupied: number;
  maintenance: number;
}

// ── Default filter values ──
export const DEFAULT_BED_FILTER: IBedFilter = {
  hospitalId: null,
  wardId: null,
  roomId: null,
  bedClassId: null,
  status: 'All',
  searchTerm: ''
};
