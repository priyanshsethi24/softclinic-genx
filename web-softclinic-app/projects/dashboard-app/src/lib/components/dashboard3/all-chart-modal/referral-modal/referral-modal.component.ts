import { Component, HostListener, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'widget-referral-modal',
  templateUrl: './referral-modal.component.html',
  styleUrls: ['./referral-modal.component.css']
})
export class ReferralModalComponent implements OnInit {

  RefferelsData: any[];
  RefferalsName;
  @Input() data: any;
  componentKey: number = 0;
  barPadding = 5;
  groupPadding = 5;
  noDataMessage = 'Data Not Found';
  legendTitle = 'Legend';
  legendPosition = 'left';
  showLegend = true;
  showXAxis = true;
  showYAxis = true;
  xAxisLabel = 'name';
  yAxisLabel = 'value';
  autoScale = true;
  view: any[] = [600, 400];
  chartWidth = 600;
  chartHeight = 400;
  pieChartColorScheme = {
    domain:
      ['#EA728A', '#8AD1AA', '#FFC966', '#BEA9E9', '#FFA191', '#79D1CC', '#FFFF66', '#CEFF82', '#8CECE3']
  };


  @HostListener('window:resize', ['$event'])
  onResize() {
    const width = window.innerWidth;
    if (width <= 600) {
      this.chartWidth = 250;
      this.chartHeight = 300;
    } else if (width <= 992) {
      this.chartWidth = 550;
      this.chartHeight = 400;
    } else {
      this.chartWidth = 600;
      this.chartHeight = 400;
    }
  }


  constructor(public activeModal: NgbActiveModal) { }

  ngOnInit() {
    this.onResize();
    this.RefferelsData = this.data.RefferelsData;
    this.RefferalsName = this.data.RefferalsName;
  }

  hasChartData(chartData: any[]): boolean {
    if (!chartData || !chartData.length) return false;
    return chartData.some(item =>
      item?.series?.some(s => s?.value > 0)
    );
  }

  closeModal() {
    this.activeModal.close();
  }

}
