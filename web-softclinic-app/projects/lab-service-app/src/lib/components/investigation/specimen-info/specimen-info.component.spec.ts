import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SpecimenInfoComponent } from './specimen-info.component';

describe('SpecimenInfoComponent', () => {
  let component: SpecimenInfoComponent;
  let fixture: ComponentFixture<SpecimenInfoComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SpecimenInfoComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SpecimenInfoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
