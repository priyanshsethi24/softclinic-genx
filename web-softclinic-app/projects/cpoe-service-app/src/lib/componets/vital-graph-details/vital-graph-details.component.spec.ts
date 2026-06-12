import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

import { VitalGraphDetailsComponent } from './vital-graph-details.component';

describe('VitalGraphDetailsComponent', () => {
  let component: VitalGraphDetailsComponent;
  let fixture: ComponentFixture<VitalGraphDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ VitalGraphDetailsComponent ]
    ,
      providers: [
        { provide: NgbActiveModal, useValue: { dismiss: () => undefined } }
      ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(VitalGraphDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
