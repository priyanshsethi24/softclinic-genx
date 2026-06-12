import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { ServiceCenterMastersComponent } from './service-center-masters.component';


describe('ServiceCenterMastersComponent', () =>
{
  let component: ServiceCenterMastersComponent;
  let fixture: ComponentFixture<ServiceCenterMastersComponent>;

  beforeEach(async(() =>
  {
    TestBed.configureTestingModule({
      declarations: [ServiceCenterMastersComponent]
    })
      .compileComponents();
  }));

  beforeEach(() =>
  {
    fixture = TestBed.createComponent(ServiceCenterMastersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () =>
  {
    expect(component).toBeTruthy();
  });
});
