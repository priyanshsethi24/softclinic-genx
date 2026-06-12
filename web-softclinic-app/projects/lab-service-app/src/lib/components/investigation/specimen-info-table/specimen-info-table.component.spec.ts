import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SpecimenInfoTableComponent } from './specimen-info-table.component';

describe('SpecimenInfoTableComponent', () => {
  let component: SpecimenInfoTableComponent;
  let fixture: ComponentFixture<SpecimenInfoTableComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SpecimenInfoTableComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SpecimenInfoTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
