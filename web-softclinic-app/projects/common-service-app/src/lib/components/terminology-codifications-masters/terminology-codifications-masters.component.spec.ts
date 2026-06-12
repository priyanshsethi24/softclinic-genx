import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TerminologyCodificationsMastersComponent } from './terminology-codifications-masters.component';

describe('TerminologyCodificationsMastersComponent', () => {
  let component: TerminologyCodificationsMastersComponent;
  let fixture: ComponentFixture<TerminologyCodificationsMastersComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TerminologyCodificationsMastersComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TerminologyCodificationsMastersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
