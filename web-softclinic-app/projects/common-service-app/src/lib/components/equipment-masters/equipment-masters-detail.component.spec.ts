import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { EquipmentMastersDetailComponent } from './equipment-masters-detail.component';

describe('EquipmentMastersDetailComponent', () =>
{
  let component: EquipmentMastersDetailComponent;
  let fixture: ComponentFixture<EquipmentMastersDetailComponent>;

  beforeEach(async(() =>
  {
    TestBed.configureTestingModule({
      declarations: [EquipmentMastersDetailComponent]
    })
      .compileComponents();
  }));

  beforeEach(() =>
  {
    fixture = TestBed.createComponent(EquipmentMastersDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () =>
  {
    expect(component).toBeTruthy();
  });
});
