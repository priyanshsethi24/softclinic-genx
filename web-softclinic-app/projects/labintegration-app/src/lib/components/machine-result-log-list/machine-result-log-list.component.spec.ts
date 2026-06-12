import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MachineResultLogListComponent } from './machine-result-log-list.component';

describe('MachineResultLogListComponent', () => {
  let component: MachineResultLogListComponent;
  let fixture: ComponentFixture<MachineResultLogListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MachineResultLogListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MachineResultLogListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
