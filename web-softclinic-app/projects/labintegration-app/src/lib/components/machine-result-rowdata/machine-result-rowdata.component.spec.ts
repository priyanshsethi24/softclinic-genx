import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MachineResultRowdataComponent } from './machine-result-rowdata.component';

describe('MachineResultRowdataComponent', () => {
  let component: MachineResultRowdataComponent;
  let fixture: ComponentFixture<MachineResultRowdataComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MachineResultRowdataComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MachineResultRowdataComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
