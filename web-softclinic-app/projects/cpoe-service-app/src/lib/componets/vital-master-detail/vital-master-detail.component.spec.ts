import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { VitalMasterDetailComponent } from './vital-master-detail.component';

describe('VitalMasterDetailComponent', () => {
  let component: VitalMasterDetailComponent;
  let fixture: ComponentFixture<VitalMasterDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ VitalMasterDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(VitalMasterDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
