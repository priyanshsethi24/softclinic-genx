import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LeavetypeMasterComponent } from './leavetype-master.component';

describe('LeavetypeMasterComponent', () => {
  let component: LeavetypeMasterComponent;
  let fixture: ComponentFixture<LeavetypeMasterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LeavetypeMasterComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LeavetypeMasterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
