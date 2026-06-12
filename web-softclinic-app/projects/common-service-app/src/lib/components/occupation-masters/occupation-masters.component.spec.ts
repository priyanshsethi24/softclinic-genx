import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { OccupationMastersComponent } from './occupation-masters.component';

describe('OccupationMastersComponent', () => {
  let component: OccupationMastersComponent;
  let fixture: ComponentFixture<OccupationMastersComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [OccupationMastersComponent]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(OccupationMastersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
