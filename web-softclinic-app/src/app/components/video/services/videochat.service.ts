import { connect, ConnectOptions, LocalTrack, Room } from 'twilio-video';
import { Injectable, OnDestroy } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { ReplaySubject, Observable } from 'rxjs';
import { EnvironmentService } from 'pck-api';
import { SharedService } from 'src/app/Service/shared.service';

interface AuthToken {
    accessToken: string;
}

export interface NamedRoom {
    id: string;
    name: string;
    maxParticipants?: number;
    participantCount: number;
}

export type Rooms = NamedRoom[];

@Injectable()
export class VideoChatService implements OnDestroy {
    $roomsUpdated: Observable<boolean>;

    private roomBroadcast = new ReplaySubject<boolean>();
    notificationServiceUrl: string;
    private headerCollection: HttpHeaders;
    public tokenValue: HttpHeaders;

    constructor(private readonly http: HttpClient, environmentData: EnvironmentService, private sharedService: SharedService) {
        this.$roomsUpdated = this.roomBroadcast.asObservable();
        this.notificationServiceUrl = environmentData.notificationserviceUrl + "/VideoConsultation/gettwiliotoken";
        this.headerCollection = new HttpHeaders();
    }

    ngOnDestroy(): void {
        if (this.roomBroadcast) {
            this.roomBroadcast.unsubscribe();
        }
    }

    private async getAuthToken(appointmentId, identityName) {
        const auth =
            await this.http
                .post<any>(this.notificationServiceUrl + "?appointmentid=" + appointmentId + "&identityname=" + identityName, null,
                    { headers: this.headers() })
                .toPromise();

        return auth;
    }

    protected headers(): HttpHeaders {
        var headers = this.headerCollection
            .set("Accept", "application/json")
            .set("Content-Type", "multipart/form-data")
            .set("Authorization", 'Bearer ' + this.tokenValue);
        return headers;
    }

    getAllRooms() {
        return this.http
            .get<Rooms>('api/video/rooms')
            .toPromise();
    }

    async joinOrCreateRoom(name: string, tracks: LocalTrack[]) {
        let room: Room = null;
        try {
            const token = await this.getAuthToken(name, "Patient");
            room =
                await connect(
                    token, {
                        name,
                        tracks,
                        dominantSpeaker: true
                    } as ConnectOptions);
        } catch (error) {
            console.error(`Unable to connect to Room: ${error.message}`);
        } finally {
            if (room) {
                this.roomBroadcast.next(true);
            }
        }

        return room;
    }

    nudge() {
        this.roomBroadcast.next(true);
    }
}