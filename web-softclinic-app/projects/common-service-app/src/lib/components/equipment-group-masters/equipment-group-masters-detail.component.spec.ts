import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { EquipmentGroupMastersDetailComponent } from './equipment-group-masters-detail.component';

describe('EquipmentGroupMastersDetailComponent', () =>
{
  let component: EquipmentGroupMastersDetailComponent;
  let fixture: ComponentFixture<EquipmentGroupMastersDetailComponent>;

  beforeEach(async(() =>
  {
    TestBed.configureTestingModule({
      declarations: [EquipmentGroupMastersDetailComponent]
    })
      .compileComponents();
  }));

  beforeEach(() =>
  {
    fixture = TestBed.createComponent(EquipmentGroupMastersDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () =>
  {
    expect(component).toBeTruthy();
  });
});
