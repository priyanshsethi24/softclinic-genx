import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WardWiseDischargeListComponent } from './ward-wise-discharge-list.component';

describe('WardWiseDischargeListComponent', () => {
  let component: WardWiseDischargeListComponent;
  let fixture: ComponentFixture<WardWiseDischargeListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ WardWiseDischargeListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WardWiseDischargeListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
