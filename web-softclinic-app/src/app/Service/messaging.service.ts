import { Injectable } from '@angular/core';
import { AngularFireMessaging } from '@angular/fire/compat/messaging';
import { BehaviorSubject, Subject } from 'rxjs'
import { SharedService } from './shared.service';
import { Router } from '@angular/router';
import { CsvExportService } from 'pck-general-components';

@Injectable({
    providedIn: 'root'
})
export class MessagingService {

    currentMessage = new BehaviorSubject(null);
    alertCtrl: any;
    notificationArray = [];
    mainArray = [];

    constructor(
        private router: Router,
        private angularFireMessaging: AngularFireMessaging,
        private CsvExportService: CsvExportService,
        private sharedService: SharedService) {
        navigator.serviceWorker.addEventListener('message', this.receiveMessage.bind(this));
    }

    requestPermission(data: any) {
        this.angularFireMessaging.requestToken.subscribe(
            (token) => {
                data.deviceToken = token;
                this.sharedService.sendWebToken(data);
            },
            (err) => {
                console.error('Unable to get permission to notify.', err);
            }
        );
    }

    /**
     * hook method when new notification received in foreground
     */
    receiveMessage() {

        /*this.angularFireMessaging.messages.subscribe(
            (_messaging: any) => {
                // _messaging.onMessage = _messaging.onMessage.bind(_messaging);
                _messaging._next = (payload: any) => {
                    console.log(payload);
                };
                //_messaging.onTokenRefresh = _messaging.onTokenRefresh.bind(_messaging);
                _messaging.onBackgroundMessage = _messaging.onBackgroundMessage.bind(_messaging);
            }
        );*/

        this.angularFireMessaging.messages.subscribe(
            (payload) => {
                console.log("new message received. ", payload);

                var parsedData = JSON.stringify(payload);
                var parsedAll = JSON.parse(parsedData);
                this.currentMessage.next(payload);

                var pushArray = {};
                pushArray['title'] = parsedAll['notification']['title'];
                pushArray['body'] = parsedAll['notification']['body'];
                pushArray['click'] = parsedAll['data']['click'];
                pushArray['fcmid'] = parsedAll['fcmMessageId'];

                if (sessionStorage.getItem('notification') && sessionStorage.getItem('notification') != '') {
                    var localData = JSON.parse(sessionStorage.getItem('notification'));
                    var checkUser = localData.find(({ userid }) => userid === parsedAll['data']['userid']);

                    if (checkUser) {
                        checkUser['info'].push(pushArray);
                        console.log(localData);

                        var notificationJSON = JSON.stringify(localData);
                    } else {
                        var userArray = {};
                        userArray['userid'] = parsedAll['data']['userid'];
                        userArray['info'] = [];
                        userArray['info'].push(pushArray);
                        localData.push(userArray);
                        var notificationJSON = JSON.stringify(localData);
                    }
                } else {
                    var userArray = {};
                    userArray['userid'] = parsedAll['data']['userid'];
                    userArray['info'] = [];
                    userArray['info'].push(pushArray);
                    this.notificationArray.push(userArray);
                    var notificationJSON = JSON.stringify(this.notificationArray);
                }

                //console.log(notificationJSON);
                sessionStorage.setItem('notification', notificationJSON);

                if (this.router.url == '/dashboard') {
                    console.log('dashboard')
                    this.CsvExportService.autoRefresh.next(undefined);
                }
                /*if (this.router.url == '/appointment/appointment') {
                    console.log('appointment')
                    this.autoRefresh.next(undefined);
                }*/
                /*Swal.fire({
                    title: parsedAll['notification']['title'],
                    text: parsedAll['notification']['body'],
                    icon: 'success',
                    iconHtml: '<i class="pe-7s-bell"></i>',
                    cancelButtonText: "<label>Cancel</label>",
                    showCancelButton: true,
                    confirmButtonColor: '#d33',
                    cancelButtonColor: '#3085d6',
                    confirmButtonText: "Navigate",
                    timer: 3000
                }).then((result) => {
                    if (result.value && parsedAll['data']['click'] != '') {
                        window.location.href = parsedAll['data']['click'];
                    }
                });*/
            })
    }
}