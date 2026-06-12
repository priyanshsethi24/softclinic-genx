import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BedBrowserComponent } from './bed-browser.component';

describe('BedBrowserComponent', () => {
  let component: BedBrowserComponent;
  let fixture: ComponentFixture<BedBrowserComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BedBrowserComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BedBrowserComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
