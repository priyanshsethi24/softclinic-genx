export class QueueSessionModel {
    id: string = '';
    doctorId: string = '';
    departmentId: string = '';
    counterNo: string = '';
    queueDate: Date | null = null;
    sessionStatus: string = '';
    openedAt: Date | null = null;
    closedAt: Date | null = null;
    pausedAt: Date | null = null;
}
