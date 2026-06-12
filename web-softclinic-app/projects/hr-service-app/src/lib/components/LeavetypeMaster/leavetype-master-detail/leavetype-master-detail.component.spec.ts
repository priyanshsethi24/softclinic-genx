import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LeavetypeMasterDetailComponent } from './leavetype-master-detail.component';

describe('LeavetypeMasterDetailComponent', () => {
  let component: LeavetypeMasterDetailComponent;
  let fixture: ComponentFixture<LeavetypeMasterDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LeavetypeMasterDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LeavetypeMasterDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
