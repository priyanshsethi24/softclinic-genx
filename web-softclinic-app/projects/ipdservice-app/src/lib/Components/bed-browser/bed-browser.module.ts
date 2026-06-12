import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { MatTooltipModule } from '@angular/material/tooltip';
import { PckGeneralComponentsModule } from 'pck-general-components';
import { PckApiModule } from 'pck-api';
import { NgSelectModule } from '@ng-select/ng-select';

import { BedBrowserContainerComponent } from './bed-browser-container.component';
import { BedCardComponent } from './components/bed-card/bed-card.component';
import { BedFilterBarComponent } from './components/bed-filter-bar/bed-filter-bar.component';
import { BedSummaryBarComponent } from './components/bed-summary-bar/bed-summary-bar.component';
import { BedBrowserService } from './services/bed-browser.service';
import { BedBrowserDialogComponent } from './bed-browser-dialog.component';

@NgModule({
  declarations: [
    BedBrowserContainerComponent,
    BedCardComponent,
    BedFilterBarComponent,
    BedSummaryBarComponent,
    BedBrowserDialogComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    ScrollingModule,
    MatTooltipModule,
    PckGeneralComponentsModule.forChild(),
    PckApiModule.forChild(),
    NgSelectModule
  ],
  providers: [
    BedBrowserService
  ],
  entryComponents: [
    BedBrowserDialogComponent
  ],
  exports: [
    BedBrowserContainerComponent
  ]
})
export class BedBrowserModule {}
