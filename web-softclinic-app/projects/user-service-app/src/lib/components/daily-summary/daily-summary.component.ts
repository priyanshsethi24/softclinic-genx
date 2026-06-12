import { DatePipe } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { CommonMethod, ResourceTranslationService } from 'pck-general-components';

@Component({
  selector: 'user-daily-summary',
  templateUrl: './daily-summary.component.html',
  styleUrls: ['./daily-summary.component.scss']
})
export class DailySummaryComponent implements OnInit {
  @Input() item: any;

  @Input() currentDate: any;
  @Input() endDate: any;
  constructor(private datepipe: DatePipe, private commonmethod: CommonMethod, public translationService: ResourceTranslationService) { }

  ngOnInit() {
  }

}
