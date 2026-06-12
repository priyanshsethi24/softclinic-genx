import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TenantcodeComponent } from './tenantcode.component';

describe('TenantcodeComponent', () => {
  let component: TenantcodeComponent;
  let fixture: ComponentFixture<TenantcodeComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [TenantcodeComponent]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TenantcodeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
