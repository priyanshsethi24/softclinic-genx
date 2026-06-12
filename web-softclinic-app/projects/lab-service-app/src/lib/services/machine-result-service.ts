import { HttpClient } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { EnvironmentService } from "pck-api";
import { ResourceTranslationService } from "pck-general-components";
import { LabRestService } from "./base/lab-rest-service";
import {
  ConfirmMappingPayload,
  MachineResultRecord,
  MappingStats,
} from "../models/machine-result";

/**
 * Wraps the lab-service /laboratory/api/machine-results endpoints. Mirrors
 * the receive / pending / confirm-mapping / mapping-stats surface that
 * Lab.BAL exposes. Used by the Pending Machine Results screen so an operator
 * can review what the edge app pushed and either accept the auto-resolved
 * binding (BILL_CONTEXT or BILL_CONTEXT_LLM) or pick a different parameter
 * before saving to ResultEntry.
 */
@Injectable()
export class MachineResultService extends LabRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService,
  ) {
    super(http, environmentData, translationService);
  }

  /**
   * Pending records for the operator's tenant. Backend filters to status in
   * (PENDING, PARTIALLY_MAPPED) so confirmed/processed rows fall off the list.
   */
  getPending(): Promise<MachineResultRecord[]> {
    return super.get<MachineResultRecord[]>("/machine-results/pending");
  }

  /**
   * Persist the operator's mapping decisions. When all lines on the record
   * end up MAPPED, the backend writes ResultEntry rows and returns
   * status=PROCESSED. Anything still unmapped stays in PARTIALLY_MAPPED.
   */
  confirmMapping(payload: ConfirmMappingPayload): Promise<MachineResultRecord> {
    return super.post<MachineResultRecord>(
      "/machine-results/confirm-mapping",
      payload,
    );
  }

  /** Coverage / pending counters for the dashboard tile. */
  getMappingStats(): Promise<MappingStats> {
    return super.get<MappingStats>("/machine-results/mapping-stats");
  }
}
