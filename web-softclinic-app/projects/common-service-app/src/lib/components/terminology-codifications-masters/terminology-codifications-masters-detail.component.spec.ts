import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TerminologyCodificationsMastersDetailComponent } from './terminology-codifications-masters-detail.component';

describe('TerminologyCodificationsMastersDetailComponent', () => {
  let component: TerminologyCodificationsMastersDetailComponent;
  let fixture: ComponentFixture<TerminologyCodificationsMastersDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TerminologyCodificationsMastersDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TerminologyCodificationsMastersDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
