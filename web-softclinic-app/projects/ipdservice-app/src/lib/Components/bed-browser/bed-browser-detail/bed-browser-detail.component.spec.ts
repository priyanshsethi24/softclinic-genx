import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BedBrowserDetailComponent } from './bed-browser-detail.component';

describe('BedBrowserDetailComponent', () => {
  let component: BedBrowserDetailComponent;
  let fixture: ComponentFixture<BedBrowserDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BedBrowserDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BedBrowserDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
