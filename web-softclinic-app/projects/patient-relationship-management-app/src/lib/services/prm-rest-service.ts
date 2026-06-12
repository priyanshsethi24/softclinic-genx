import { HttpClient, HttpHeaders, HttpResponse } from '@angular/common/http';
import { RestService, EnvironmentService } from 'pck-api';
import { CommonDropdownModel, ResourceTranslationService } from 'pck-general-components';
import { prmSeed } from './prm-seed-store';

export class PrmRestService extends RestService {
  public http: HttpClient;
  public environmentData: EnvironmentService;
  public translationService: ResourceTranslationService;
  private _mockEnabled: boolean | null = null;

  constructor(
    http: HttpClient,
    environmentData: EnvironmentService,
    translationService: ResourceTranslationService
  ) {
    super(http, PrmRestService.getPrmBaseUrl(environmentData));
    this.http = http;
    this.environmentData = environmentData;
    this.translationService = translationService;
  }

  private static getPrmBaseUrl(environmentData: EnvironmentService): string {
    const fromEnvironment = environmentData.patientRelationshipManagementServiceUrl;
    const fromWindow =
      typeof window !== 'undefined'
        ? (window as any)?.appdata?.patientRelationshipManagementServiceUrl
        : null;
    return fromEnvironment || fromWindow || '';
  }

  private get isMockEnabled(): boolean {
    if (this._mockEnabled !== null) return this._mockEnabled;
    const baseUrl = PrmRestService.getPrmBaseUrl(this.environmentData);
    const flagFromEnv = (this.environmentData as any)?.mockPrm === true;
    const flagFromWindow =
      typeof window !== 'undefined' ? (window as any)?.appdata?.mockPrm === true : false;
    // Auto-enable when PRM base URL missing (common in UI-only/demo environments).
    this._mockEnabled = flagFromEnv || flagFromWindow || !baseUrl;
    return this._mockEnabled;
  }

  protected fetch_Odata(entityRoute: string, filter: string, selector: string, skipDeleted = true): Promise<any> {
    const prmOdata =
      this.environmentData.patientRelationshipManagementServiceODataUrl ||
      (typeof window !== 'undefined'
        ? (window as any)?.appdata?.patientRelationshipManagementServiceODataUrl
        : null) ||
      '';
    if (this.isMockEnabled || !prmOdata) {
      // No OData usage currently in PRM UI except facility list (handled in PrmSharedService).
      return Promise.resolve({ value: [] });
    }
    return super.FETCH_ODATA(prmOdata, entityRoute, filter, selector, skipDeleted);
  }

  public fetch_Enum(enumType: string): Promise<CommonDropdownModel[]> {
    const path = `/general/enumsbytype/${enumType}`;
    if (this.isMockEnabled) {
      const base: CommonDropdownModel[] = [
        { id: 'ACTIVE', displayName: 'Active' } as any,
        { id: 'INACTIVE', displayName: 'Inactive' } as any,
      ];
      return Promise.resolve(
        base.map((item) => ({
          ...item,
          displayName: this.translationService.translate('Enum.Paitent.' + item.id),
        }))
      );
    }
    return super.GETWITHRESOLVER<CommonDropdownModel[], CommonDropdownModel[]>(path, (response) => {
      response.forEach(item => {
        item.displayName = this.translationService.translate('Enum.Paitent.' + item.id);
      });
      return response;
    });
  }

  /** New modules (Interaction, Lead, Patient360) always use real backend — no mock. */
  private shouldBypassMock(path: string): boolean {
    const p = (path || '').toLowerCase();
    return p.startsWith('/patientinteraction') || p.startsWith('/lead') || p.startsWith('/patient360');
  }

  protected get<T>(path: string): Promise<T> {
    if (this.isMockEnabled && !this.shouldBypassMock(path)) {
      const p = (path || '').toLowerCase();
      // Feedback forms
      if (p.startsWith('/feedbackform/')) {
        const id = path.split('/').pop() || '';
        const form = prmSeed.getFeedbackForm(id);
        return Promise.resolve((form as any) ?? (null as any));
      }
      // Trigger event detail
      if (p.startsWith('/feedbacktriggerevent/')) {
        const id = path.split('/').pop() || '';
        const item = prmSeed.getTriggerEvent(id);
        return Promise.resolve((item as any) ?? (null as any));
      }
      // Analytics — doctor-wise and NPS-trends before the generic analytics route
      if (p.startsWith('/feedbackanalytics/by-doctor')) {
        return Promise.resolve((prmSeed.doctorSummaries() as any) ?? ([] as any));
      }
      if (p.startsWith('/feedbackanalytics/nps-trends')) {
        return Promise.resolve((prmSeed.npsTrends() as any) ?? ([] as any));
      }
      if (p.startsWith('/feedbackanalytics')) {
        return Promise.resolve(prmSeed.analytics() as any);
      }
      // Campaign detail
      if (p.startsWith('/feedbackcampaign/')) {
        const id = path.split('/').pop() || '';
        const item = prmSeed.getCampaign(id);
        return Promise.resolve((item as any) ?? (null as any));
      }
      // Patient complaints
      if (p.startsWith('/patientcomplaint/metrics')) {
        return Promise.resolve(
          ({
            total: 12,
            open: 5,
            closed: 4,
            escalated: 3,
            breached: 2,
            byPriority: { HIGH: 4, MEDIUM: 6, LOW: 2 },
            byStatus: { REGISTERED: 3, ASSIGNED: 2, IN_PROGRESS: 3, RESOLVED: 2, CLOSED: 2 },
          } as any)
        );
      }
      if (p.startsWith('/patientcomplaint/nabh-report')) {
        return Promise.resolve(
          ({
            period: { from: new Date().toISOString(), to: new Date().toISOString() },
            rows: [
              { code: 'CMP-0001', date: isoDateOnly(-12), status: 'REGISTERED', department: 'General Medicine', priority: 'HIGH' },
              { code: 'CMP-0002', date: isoDateOnly(-10), status: 'ASSIGNED', department: 'Billing', priority: 'MEDIUM' },
            ],
          } as any)
        );
      }
      if (p.startsWith('/patientcomplaint/')) {
        const id = path.split('/')[2] || '';
        const item = prmSeed.getComplaint(id);
        return Promise.resolve((item as any) ?? (null as any));
      }
      // Reminders calendar list
      if (p.startsWith('/feedbackreminder/calendar')) {
        // Component expects ReminderModel[] directly
        return Promise.resolve((prmSeed.listReminders().body || []) as any);
      }
      return Promise.resolve((null as any) as T);
    }
    return new Promise<T>((resolve, reject) => {
      super.GET<T>(path).then(resolve, reject);
    });
  }

  protected getResponse<T>(path: string): Promise<HttpResponse<T>> {
    if (this.isMockEnabled && !this.shouldBypassMock(path)) {
      const p = (path || '').toLowerCase();
      if (p.startsWith('/feedbackform?')) {
        return Promise.resolve(prmSeed.listFeedbackForms() as any);
      }
      if (p === '/feedbackform') {
        return Promise.resolve(prmSeed.listFeedbackForms() as any);
      }
      if (p.startsWith('/feedbacktriggerevent')) {
        return Promise.resolve(prmSeed.listTriggerEvents() as any);
      }
      if (p.startsWith('/feedbacksent')) {
        return Promise.resolve(prmSeed.listFeedbackSent() as any);
      }
      if (p.startsWith('/feedbackcampaign')) {
        return Promise.resolve(prmSeed.listCampaigns() as any);
      }
      if (p.startsWith('/feedbackreminder')) {
        return Promise.resolve(prmSeed.listReminders() as any);
      }
      if (p.startsWith('/engagementmessage')) {
        return Promise.resolve(prmSeed.listEngagementMessages() as any);
      }
      if (p.startsWith('/patientcomplaint')) {
        return Promise.resolve(prmSeed.listComplaints() as any);
      }
      return Promise.resolve(
        new HttpResponse<any>({
          status: 200,
          body: [] as any,
          headers: new HttpHeaders({ TotalCount: '0' }),
        }) as any
      );
    }
    return new Promise<HttpResponse<T>>((resolve, reject) => {
      super.GETRESPONSE<T>(path).then((response: any) => resolve(response), reject);
    });
  }

  protected post<T>(path: string, request: any): Promise<T> {
    if (this.isMockEnabled && !this.shouldBypassMock(path)) {
      const p = (path || '').toLowerCase();
      if (p === '/feedbacktriggerevent') {
        return Promise.resolve(prmSeed.upsertTriggerEvent(request) as any);
      }
      if (p === '/feedbacktriggerevent/schedule') {
        return Promise.resolve({ ok: true } as any);
      }
      if (p === '/feedbackform') {
        prmSeed.upsertFeedbackForm(request);
        return Promise.resolve(undefined as any);
      }
      if (p === '/feedbackcampaign') {
        return Promise.resolve(prmSeed.upsertCampaign(request) as any);
      }
      if (p === '/engagementmessage') {
        return Promise.resolve(prmSeed.addEngagementMessage(request) as any);
      }
      if (p === '/feedbackreminder') {
        // Simulate save: echo back request with a generated id
        const saved = { ...request, id: request?.id || String(Date.now()) };
        return Promise.resolve(saved as any);
      }
      if (p === '/feedbackresponse') {
        // Simulate submission success
        return Promise.resolve(undefined as any);
      }
      if (p === '/patientcomplaint') {
        return Promise.resolve(prmSeed.registerComplaint(request) as any);
      }
      // complaint actions
      const m = p.match(/^\/patientcomplaint\/([^\/]+)\/(categorize|assign|investigation-notes|resolution-actions|propose-resolution|resolve|close|reopen)$/);
      if (m) {
        const id = m[1];
        const action = m[2];
        if (action === 'categorize') {
          return Promise.resolve(prmSeed.complaintAction(id, { categoryId: request?.categoryId, subcategoryId: request?.subcategoryId }, 'CATEGORIZED') as any);
        }
        if (action === 'assign') {
          return Promise.resolve(prmSeed.complaintAction(id, { departmentId: request?.departmentId, assignedUserId: request?.assignedUserId, complaintStatus: 'ASSIGNED' }, 'ASSIGNED') as any);
        }
        if (action === 'investigation-notes') {
          const cur: any = prmSeed.getComplaint(id) || {};
          const notes = [...(cur.investigationNotes || []), { at: new Date().toISOString(), by: 'MockUser', noteText: request?.noteText || '' }];
          return Promise.resolve(prmSeed.complaintAction(id, { investigationNotes: notes }, 'INVESTIGATION_NOTE') as any);
        }
        if (action === 'resolution-actions') {
          const cur: any = prmSeed.getComplaint(id) || {};
          const acts = [...(cur.resolutionActions || []), { at: new Date().toISOString(), by: 'MockUser', actionText: request?.actionText || '' }];
          return Promise.resolve(prmSeed.complaintAction(id, { resolutionActions: acts, complaintStatus: 'IN_PROGRESS' }, 'RESOLUTION_ACTION') as any);
        }
        if (action === 'propose-resolution') {
          return Promise.resolve(prmSeed.complaintAction(id, { complaintStatus: 'RESOLVED' }, 'PROPOSED_RESOLUTION') as any);
        }
        if (action === 'resolve') {
          return Promise.resolve(prmSeed.complaintAction(id, { resolutionSummary: request?.resolutionSummary || '', rootCause: request?.rootCause || '', complaintStatus: 'RESOLVED', closedAt: '' }, 'RESOLVED') as any);
        }
        if (action === 'close') {
          return Promise.resolve(prmSeed.complaintAction(id, { complaintStatus: 'CLOSED', closedAt: new Date().toISOString(), closedBy: 'MockUser' }, 'CLOSED') as any);
        }
        if (action === 'reopen') {
          return Promise.resolve(prmSeed.complaintAction(id, { complaintStatus: 'REOPENED', reopenReason: request?.reason || '' }, 'REOPENED') as any);
        }
      }
      return Promise.resolve(undefined as any);
    }
    return new Promise<T>((resolve, reject) => {
      super.POST<T>(path, request).then(resolve, reject);
    });
  }

  protected put(path: string, request: any): Promise<void> {
    if (this.isMockEnabled && !this.shouldBypassMock(path)) {
      const p = (path || '').toLowerCase();
      if (p.startsWith('/feedbacktriggerevent/')) {
        prmSeed.upsertTriggerEvent(request);
        return Promise.resolve();
      }
      if (p.startsWith('/feedbackform/')) {
        prmSeed.upsertFeedbackForm(request);
        return Promise.resolve();
      }
      if (p.startsWith('/feedbackcampaign/')) {
        prmSeed.upsertCampaign(request);
        return Promise.resolve();
      }
      if (p.startsWith('/feedbackreminder/')) {
        // Simulate update success (reminders live only in the list mock)
        return Promise.resolve();
      }
      if (p.startsWith('/patientcomplaint/')) {
        const id = path.split('/')[2] || '';
        prmSeed.updateComplaint(id, request);
        return Promise.resolve();
      }
      return Promise.resolve();
    }
    return new Promise<void>((resolve, reject) => {
      super.PUT<void>(path, request).then(() => resolve(), reject);
    });
  }

  protected delete(path: string, request: any): Promise<void> {
    if (this.isMockEnabled && !this.shouldBypassMock(path)) {
      const p = (path || '').toLowerCase();
      if (p.startsWith('/feedbacktriggerevent/')) {
        const id = path.split('/').pop() || '';
        prmSeed.deleteTriggerEvent(id);
        return Promise.resolve();
      }
      if (p.startsWith('/feedbackform/')) {
        const id = path.split('/').pop() || '';
        prmSeed.deleteFeedbackForm(id);
        return Promise.resolve();
      }
      if (p.startsWith('/feedbackcampaign/')) {
        const id = path.split('/').pop() || '';
        prmSeed.deleteCampaign(id);
        return Promise.resolve();
      }
      return Promise.resolve();
    }
    return new Promise<void>((resolve, reject) => {
      super.DELETE<void>(path, request).then(() => resolve(), reject);
    });
  }
}

function isoDateOnly(daysOffset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + Number(daysOffset || 0));
  return d.toISOString().slice(0, 10);
}
