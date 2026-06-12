import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BedspecificationDetailComponent } from './bedspecification-detail.component';

describe('BedspecificationDetailComponent', () => {
  let component: BedspecificationDetailComponent;
  let fixture: ComponentFixture<BedspecificationDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BedspecificationDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BedspecificationDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
