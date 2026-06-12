import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BaseRateTariffsComponent } from './base-rate-tariffs-detail.component';

describe('BaseRateTariffsComponent', () => {
  let component: BaseRateTariffsComponent;
  let fixture: ComponentFixture<BaseRateTariffsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BaseRateTariffsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BaseRateTariffsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
