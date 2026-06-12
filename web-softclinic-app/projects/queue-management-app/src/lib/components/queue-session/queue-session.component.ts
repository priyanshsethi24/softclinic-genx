import { Component, OnInit } from '@angular/core';
import { QueueSessionService } from '../../services/queue-session-service';
import { QueueSessionModel } from '../../models/queue-session-model';
import Swal from 'sweetalert2';
import { SwalLoaderUtility } from '../../utilities/swal-loader-utility';
import jwt_decode from 'jwt-decode';

@Component({
    selector: 'qm-queue-session',
    templateUrl: './queue-session.component.html',
    styleUrls: ['./queue-session.component.css']
})
export class QueueSessionComponent implements OnInit {
    currentSession: QueueSessionModel | null = null;
    doctorId: string = '';
    isLoading = false;

    constructor(private sessionService: QueueSessionService) { }

    ngOnInit(): void {
        try {
            const token = localStorage.getItem('access_token');
            if (token) {
                const decoded: any = jwt_decode(token);
                this.doctorId = decoded.UserId || '';
            }
        } catch (e) { }
        if (this.doctorId) this.loadSession();
    }

    async loadSession(): Promise<void> {
        SwalLoaderUtility.showLoader();
        try {
            this.currentSession = await this.sessionService.getCurrentSession(this.doctorId);
        } catch (error) { this.currentSession = null; } finally {
            SwalLoaderUtility.hideLoader();
        }
    }

    async openSession(): Promise<void> {
        const session: any = {
            doctorId: this.doctorId,
            queueDate: new Date()
        };
        try {
            this.currentSession = await this.sessionService.openSession(session);
            Swal.fire('Success', 'Session opened.', 'success');
        } catch (error) { Swal.fire('Error', 'Failed to open session.', 'error'); }
    }

    async closeSession(): Promise<void> {
        if (!this.currentSession) return;
        try {
            await this.sessionService.closeSession(this.currentSession.id);
            Swal.fire('Success', 'Session closed.', 'success');
            this.currentSession = null;
        } catch (error) { Swal.fire('Error', 'Failed to close session.', 'error'); }
    }

    async pauseSession(): Promise<void> {
        if (!this.currentSession) return;
        try {
            await this.sessionService.pauseSession(this.currentSession.id);
            Swal.fire('Success', 'Session paused.', 'success');
            await this.loadSession();
        } catch (error) { Swal.fire('Error', 'Failed.', 'error'); }
    }

    async resumeSession(): Promise<void> {
        if (!this.currentSession) return;
        try {
            await this.sessionService.resumeSession(this.currentSession.id);
            Swal.fire('Success', 'Session resumed.', 'success');
            await this.loadSession();
        } catch (error) { Swal.fire('Error', 'Failed.', 'error'); }
    }
}
