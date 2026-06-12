import { Component, ViewChild, OnInit, AfterViewInit } from '@angular/core';
import { createLocalAudioTrack, Room, LocalTrack, LocalVideoTrack, LocalAudioTrack, RemoteParticipant } from 'twilio-video';
import { RoomsComponent } from '../rooms/rooms.component';
import { CameraComponent } from '../camera/camera.component';
import { SettingsComponent } from '../settings/settings.component';
import { ParticipantsComponent } from '../participants/participants.component';
import { VideoChatService } from '../services/videochat.service';
import { HubConnection, HubConnectionBuilder, LogLevel } from '@microsoft/signalr';
import { ActivatedRoute } from '@angular/router';
import { SharedService } from 'src/app/Service/shared.service';
import { EnvironmentService } from 'pck-api';

@Component({
    selector: 'app-home',
    styleUrls: ['./home.component.scss'],
    templateUrl: './home.component.html',
})
export class HomeComponent implements OnInit, AfterViewInit {
    @ViewChild('rooms') rooms: RoomsComponent;
    @ViewChild('camera') camera: CameraComponent;
    @ViewChild('settings') settings: SettingsComponent;
    @ViewChild('participants') participants: ParticipantsComponent;

    activeRoom: Room;

    private notificationHub: HubConnection;

    constructor(
        private readonly videoChatService: VideoChatService,
        private route: ActivatedRoute,
        private sharedService: SharedService,
        private loginenvironmentData: EnvironmentService
    ) { }

    async ngOnInit() {
        const builder =
            new HubConnectionBuilder()
                .configureLogging(LogLevel.Information)
                .withUrl(`${location.origin}/notificationHub`);

        this.notificationHub = builder.build();
        this.notificationHub.on('RoomsUpdated', async updated => {
            if (updated) {
                await this.rooms.updateRooms();
            }
        });
        await this.notificationHub.start();
    }

    ngAfterViewInit(): void {
        this.validateUser("00000000-0000-0000-0000-000000000000").then((userresponce) => {
            if(userresponce) {
                this.videoChatService.tokenValue = userresponce;

                this.route.params.subscribe((params) => {
                    params["appointmentid"]
                    setTimeout(() => {
                        this.onRoomChanged(params["appointmentid"]);
                    }, 1000);
                });
            }
        });
    }

    async onSettingsChanged(deviceInfo?: MediaDeviceInfo) {
        await this.camera.initializePreview(deviceInfo.deviceId);
        if(this.settings.isPreviewing) {
            const track = await this.settings.showPreviewCamera();
            if(this.activeRoom) {
                const localParticipant = this.activeRoom.localParticipant;
                localParticipant.videoTracks.forEach(publication => publication.unpublish());
                await localParticipant.publishTrack(track);
            }
        }
    }
    async onLeaveRoom(_: boolean) {
        if(this.activeRoom) {
            this.activeRoom.disconnect();
            this.activeRoom = null;
        }

        const videoDevice = this.settings.hidePreviewCamera();
        await this.camera.initializePreview(videoDevice && videoDevice.deviceId);

        this.participants.clear();
    }

    async onRoomChanged(roomName: string) {
        if(roomName) {
            if(this.activeRoom) {
                this.activeRoom.disconnect();
            }

            this.camera.finalizePreview();

            const tracks = await Promise.all([
                createLocalAudioTrack(),
                this.settings.showPreviewCamera()
            ]);

            this.activeRoom =
                await this.videoChatService
                    .joinOrCreateRoom(roomName, tracks);

            this.participants.initialize(this.activeRoom.participants);
            this.registerRoomEvents();

            this.notificationHub.send('RoomsUpdated', true);
        }
    }

    onParticipantsChanged(_: boolean) {
        this.videoChatService.nudge();
    }

    private registerRoomEvents() {
        this.activeRoom
            .on('disconnected',
                (room: Room) => room.localParticipant.tracks.forEach(publication => this.detachLocalTrack(publication.track)))
            .on('participantConnected',
                (participant: RemoteParticipant) => this.participants.add(participant))
            .on('participantDisconnected',
                (participant: RemoteParticipant) => this.participants.remove(participant))
            .on('dominantSpeakerChanged',
                (dominantSpeaker: RemoteParticipant) => this.participants.loudest(dominantSpeaker));
    }

    private detachLocalTrack(track: LocalTrack) {
        if (this.isDetachable(track)) {
            track.detach().forEach(el => el.remove());
        }
    }

    private isDetachable(track: LocalTrack): track is LocalAudioTrack | LocalVideoTrack {
        return !!track
            && ((track as LocalAudioTrack).detach !== undefined
                || (track as LocalVideoTrack).detach !== undefined);
    }

    private validateUser(tenantId: any): Promise<any> {
        return new Promise((resolve, reject) => {
            var formdata = new FormData();
            formdata.append("TenantId", tenantId);
            formdata.append("grant_type", this.loginenvironmentData.GrantTypePassWord);
            formdata.append("client_id", this.loginenvironmentData.ClientId);
            formdata.append("client_secret", this.loginenvironmentData.ClientSecret);

            this.sharedService.getUserDetail(formdata).subscribe(loginresponse => {
                if (loginresponse.status.toLowerCase() === 'success'.toLowerCase()) {
                    resolve(loginresponse.Accesstoken);
                }
                else {
                    resolve('');
                }
            }, error => {
                console.error(error);
            });
        });
    }
}