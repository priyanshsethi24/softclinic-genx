import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TenantcodeFacilityComponent } from './tenantcode-facility.component';

describe('TenantcodeFacilityComponent', () => {
  let component: TenantcodeFacilityComponent;
  let fixture: ComponentFixture<TenantcodeFacilityComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TenantcodeFacilityComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TenantcodeFacilityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
