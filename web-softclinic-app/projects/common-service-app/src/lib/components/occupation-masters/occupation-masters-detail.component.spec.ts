import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { OccupationMastersDetailComponent } from './occupation-masters-detail.component';


describe('OccupationMastersDetailComponent', () => {
  let component: OccupationMastersDetailComponent;
  let fixture: ComponentFixture<OccupationMastersDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [OccupationMastersDetailComponent]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(OccupationMastersDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
