import { Component, OnInit, ViewChild } from '@angular/core';
import { TableComponent, } from "pck-general-components";


@Component({
  selector: 'cmn-coming-soon',
  templateUrl: './coming-soon.component.html',
  styleUrls: ['./coming-soon.component.css']
})
export class ComingSoonComponent implements OnInit {
  @ViewChild('listTable', { static: true })
  private tableComponent: TableComponent;

  ngOnInit() { }

}
