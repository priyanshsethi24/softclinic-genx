import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { EquipmentMastersComponent } from './equipment-masters.component';

describe('EquipmentMastersComponent', () =>
{
  let component: EquipmentMastersComponent;
  let fixture: ComponentFixture<EquipmentMastersComponent>;

  beforeEach(async(() =>
  {
    TestBed.configureTestingModule({
      declarations: [EquipmentMastersComponent]
    })
      .compileComponents();
  }));

  beforeEach(() =>
  {
    fixture = TestBed.createComponent(EquipmentMastersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () =>
  {
    expect(component).toBeTruthy();
  });
});
