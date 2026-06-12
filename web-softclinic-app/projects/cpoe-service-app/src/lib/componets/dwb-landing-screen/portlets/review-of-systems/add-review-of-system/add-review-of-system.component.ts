import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ResourceTranslationService } from 'pck-general-components';

@Component({
  selector: 'cpoe-add-review-of-system',
  templateUrl: './add-review-of-system.component.html',
  styleUrls: ['./add-review-of-system.component.scss']
})
export class AddReviewOfSystemComponent implements OnInit {
  reviewOfSystemHeader: string;
  reviewOfSystemListHeader: string;
  @Input() hide: boolean;
  @Output() onCancelClick = new EventEmitter();
  constructor(public translationService: ResourceTranslationService) { }

  ngOnInit() {
    this.reviewOfSystemHeader = this.translationService.translate("DWB.ReviewOfSystemHeader");
    this.reviewOfSystemListHeader = this.translationService.translate("DWB.ReviewOfSystemListHeader");
  }
  onCloseClick() {
    this.onCancelClick.emit();
  }
}
