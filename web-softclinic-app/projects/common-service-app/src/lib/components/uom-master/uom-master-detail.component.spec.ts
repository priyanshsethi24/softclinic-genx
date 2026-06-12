import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { UomMasterDetailComponent } from './uom-master-detail.component';

describe('UomMasterDetailComponent', () => {
  let component: UomMasterDetailComponent;
  let fixture: ComponentFixture<UomMasterDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ UomMasterDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(UomMasterDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
