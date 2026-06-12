import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ResourceTranslationService } from 'pck-general-components';

@Component({
  selector: 'cpoe-add-illness-history',
  templateUrl: './add-illness-history.component.html',
  styleUrls: ['./add-illness-history.component.scss']
})
export class AddIllnessHistoryComponent implements OnInit {
  presentingIllnessHeader: string;
  presentingIllnessListHeader: string;
  @Input() hide: boolean;
  @Output() onCancelClick = new EventEmitter();
  constructor(public translationService: ResourceTranslationService) { }

  ngOnInit() {
    this.presentingIllnessHeader = this.translationService.translate("DWB.PresentingIllnessHeader");
    this.presentingIllnessListHeader = this.translationService.translate("DWB.PresentingIllnessListHeader");
  }
  onCloseClick() {
    this.onCancelClick.emit();
  }
}
