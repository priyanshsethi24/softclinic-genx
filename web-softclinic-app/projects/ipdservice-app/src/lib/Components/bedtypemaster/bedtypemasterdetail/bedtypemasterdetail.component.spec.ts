import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BedtypemasterdetailComponent } from './bedtypemasterdetail.component';

describe('BedtypemasterdetailComponent', () => {
  let component: BedtypemasterdetailComponent;
  let fixture: ComponentFixture<BedtypemasterdetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BedtypemasterdetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BedtypemasterdetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
