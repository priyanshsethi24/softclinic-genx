import { Component, OnInit, Input } from '@angular/core';
import { WidgetModel } from '../../model/dashboard-model';

/** ng2-charts v3 / Chart.js 3 — color config shape (replaces removed ng2-charts `Color` export). */
type ChartColorConfig = {
  backgroundColor?: string;
  borderColor?: string;
  borderCapStyle?: string;
  borderDash?: number[];
  borderWidth?: number;
  borderDashOffset?: number;
  borderJoinStyle?: string;
  pointBorderColor?: string;
  pointBackgroundColor?: string;
  pointHoverBorderWidth?: number;
  pointRadius?: number;
  pointBorderWidth?: number;
  pointHoverRadius?: number;
  pointHitRadius?: number;
  pointHoverBackgroundColor?: string;
  pointHoverBorderColor?: string;
};

@Component({
  selector: 'widget-column-graph',
  templateUrl: './widget-column-graph.component.html',
  styleUrls: ['./widget-column-graph.component.scss']
})
export class WidgetColumnGraphComponent implements OnInit
{
  @Input()
  widgets: WidgetModel;
  constructor() { }

  slideConfig6 = {
    className: 'center',
    infinite: true,
    slidesToShow: 1,
    speed: 500,
    adaptiveHeight: true,
    dots: true,
  };

  public lineChartColors: ChartColorConfig[] = [
    { // dark grey
      backgroundColor: 'rgba(247, 185, 36, 0.2)',
      borderColor: '#f7b924',
      borderCapStyle: 'round',
      borderDash: [],
      borderWidth: 4,
      borderDashOffset: 0.0,
      borderJoinStyle: 'round',
      pointBorderColor: '#f7b924',
      pointBackgroundColor: '#fff',
      pointHoverBorderWidth: 4,
      pointRadius: 6,
      pointBorderWidth: 5,
      pointHoverRadius: 8,
      pointHitRadius: 10,
      pointHoverBackgroundColor: '#fff',
      pointHoverBorderColor: '#f7b924',
    },
  ];


  public options = {
    layout: {
      padding: {
        left: 0,
        right: 8,
        top: 0,
        bottom: 0
      }
    },
    scales: {
      yAxes: [{
        ticks: {
          display: false,
          beginAtZero: true
        },
        gridLines: {
          display: false
        }
      }],
      xAxes: [{
        ticks: {
          display: false
        },
        gridLines: {
          display: false
        }
      }]
    },
    legend: {
      display: false
    },
    responsive: true,
    maintainAspectRatio: false
  };

  ngOnInit() {
  }

}
