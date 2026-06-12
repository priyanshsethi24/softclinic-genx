import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RatePalnStandardTariffsComponent } from './rate-paln-standard-tariffs.component';

describe('RatePalnStandardTariffsComponent', () => {
  let component: RatePalnStandardTariffsComponent;
  let fixture: ComponentFixture<RatePalnStandardTariffsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RatePalnStandardTariffsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RatePalnStandardTariffsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
