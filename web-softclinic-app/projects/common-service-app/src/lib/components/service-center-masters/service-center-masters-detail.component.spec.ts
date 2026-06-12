import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { ServiceCenterMastersDetailComponent } from './service-center-masters-detail.component';

describe('ServiceCenterMastersDetailComponent', () =>
{
  let component: ServiceCenterMastersDetailComponent;
  let fixture: ComponentFixture<ServiceCenterMastersDetailComponent>;

  beforeEach(async(() =>
  {
    TestBed.configureTestingModule({
      declarations: [ServiceCenterMastersDetailComponent]
    })
      .compileComponents();
  }));

  beforeEach(() =>
  {
    fixture = TestBed.createComponent(ServiceCenterMastersDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () =>
  {
    expect(component).toBeTruthy();
  });
});
