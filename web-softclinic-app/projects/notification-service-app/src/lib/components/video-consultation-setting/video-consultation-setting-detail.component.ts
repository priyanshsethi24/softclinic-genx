import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { RejectedResponse } from 'pck-api';
import { FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { jsonModel } from '../../models/notification-model';
import { videoConsulatationList, VideoConsultationSettingModel } from '../../models/video-consultation-setting-model';
import { NotificationService } from '../../services/notification-service';
import { VideoConsultationSettingService } from '../../services/video-consultation-setting-service';

@Component({
  selector: 'noti-video-consultation-setting-detail',
  templateUrl: './video-consultation-setting-detail.component.html',
  styleUrls: ['./video-consultation-setting-detail.component.scss']
})
export class VideoConsultationSettingDetailComponent implements OnInit {

  VideoConsultationDetails: VideoConsultationSettingModel = new VideoConsultationSettingModel();
  @Input() item: VideoConsultationSettingModel[] = [];
  videoConsulatationList: videoConsulatationList = new videoConsulatationList();
  itemList: videoConsulatationList[] = [];
  jsonModelList: jsonModel[] = [];
  jsonModel: jsonModel = new jsonModel();
  submitted = false;
  IsEditMode: any;
  edititemIndex: any;
  videoconsultationList: VideoConsultationSettingModel[] = [];
  formGroup = new FormGroup({
    ApiKey: new FormControl("", Validators.required),
    accountSid: new FormControl("", Validators.required),
    apiSecret: new FormControl("", Validators.required)
  });

  constructor(private videoConsultationSettingService: VideoConsultationSettingService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public modalService: NgbModal) { }

  // ngOnInit() {
  //   this.route.params.subscribe((params) => {
  //     var id = params["id"];

  //     if(id) {
  //       this.videoConsultationSettingService.getvideoconsultation(id).then((response: any) => {
  //         this.itemList = [];
  //         response.body.forEach(element => {
  //           var item = JSON.parse(element.customJson);
  //           item.id = element.id;
  //           this.itemList.push(item);
  //         });
  //       });
  //     }
  //   });
  // }
  ngOnInit() {
    this.route.params.subscribe((params) => {
      var id = params["id"];
      if(id) {
        this.videoConsultationSettingService.getvideoconsultation(id).then((response) => {
          this.VideoConsultationDetails = response;
          this.videoConsulatationList = JSON.parse(response.customJson);
        });
      }
    });
  }

  onTextValueChange(field) {
    this.videoConsulatationList[field.text] = field.value;
  }

  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    this.item = [];
    if(this.formGroup.invalid) {
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }
    this.submitted = true;
    if(this.VideoConsultationDetails) {
      this.jsonModel = new jsonModel();

      this.jsonModel.customJson = JSON.stringify(this.videoConsulatationList);
      this.VideoConsultationDetails.customJson = JSON.stringify(this.videoConsulatationList);
      this.jsonModel.type = "videoconsultation";
      this.VideoConsultationDetails.type = "videoconsultation";
      if(this.jsonModelList && this.jsonModelList.length > 0) {
        var data = this.jsonModelList.filter(x => x.type.toLocaleLowerCase() == "videoconsultation")
        if(data.length > 0) {
          this.jsonModelList.filter(x => x.type.toLocaleLowerCase() == "videoconsultation")[0].customJson = JSON.stringify(this.videoconsultationList);
          this.jsonModelList.filter(x => x.type.toLocaleLowerCase() == "videoconsultation")[0].status = "Active";
        }
        else {
          this.jsonModel.customJson = JSON.stringify(this.videoconsultationList);
          this.jsonModelList.push(this.jsonModel);
        }
      }
      // else {
      //   this.jsonModel.customJson = JSON.stringify(this.videoconsultationList);
      //   this.jsonModelList.push(this.jsonModel);
      // }
    }
    else {
      if(this.jsonModelList && this.jsonModelList.length > 0) {
        var data = this.jsonModelList.filter(x => x.type.toLocaleLowerCase() == "videoconsultation")
        this.videoconsultationList = [];
        if(data.length > 0) {
          this.jsonModelList.filter(x => x.type.toLocaleLowerCase() == "videoconsultation")[0].status = "InActive";
        }
      }
    }

    this.item.push(this.VideoConsultationDetails);
    this.videoConsultationSettingService.create(this.item).then(
      (response) => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.SaveMsg")
        );
        this.ngOnInit();
        this.backToList();
      },
      (rejected: RejectedResponse) => {
        this.formValidationService.BindServerErrors(this.formGroup, rejected);
      }
    );
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["/notification/video-consultation-setting"]);
  }

}