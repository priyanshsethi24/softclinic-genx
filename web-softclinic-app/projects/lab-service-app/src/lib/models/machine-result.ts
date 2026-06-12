export class MappingSuggestion {
    investigationCode: string;
    parameterId: string;
    parameterName: string;
    confidence: number;
    matchReason: string;
    preSelected: boolean;
}

export class MachineResultLineStatus {
    code: string;
    name: string;
    loinc: string;
    value: string;
    unit: string;
    flag: string;
    status: string;
    investigationCode: string;
    parameterId: string;
    parameterName: string;
    confidence: number;
    suggestions: MappingSuggestion[];
}

export class LoincStats {
    receivedFromMachine: number;
    enrichedInMaster: number;
    alreadyPresent: number;
}

/** Matches Lab.Domain.DTO.MachineResult.MachineResultIngestResponseDTO */
export class MachineResultRecord {
    recordId: string;
    sampleId: string;
    status: string;
    totalLines: number;
    mappedLines: number;
    unmappedLines: number;
    message: string;
    loincStats: LoincStats;
    lines: MachineResultLineStatus[] = [];
}

/** Matches Lab.Domain.DTO.MachineResult.ConfirmMappingDTO */
export class ConfirmMappingPayload {
    recordId: string;
    mappings: ConfirmMappingLine[] = [];
}

export class ConfirmMappingLine {
    code: string;
    selectedInvestigationCode: string;
    selectedParameterId: string;
    loinc: string;
}

/** Matches Lab.Domain.DTO.MachineResult.MappingStatsDTO */
export class MappingStats {
    totalUniqueCodes: number;
    totalUniqueParameters: number;
    pendingReview: number;
    coveragePercent: number;
}
