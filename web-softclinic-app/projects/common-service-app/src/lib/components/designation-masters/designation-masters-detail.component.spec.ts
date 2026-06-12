import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DesignationMastersDetailComponent } from './designation-masters-detail.component';

describe('DesignationMastersDetailComponent', () => {
  let component: DesignationMastersDetailComponent;
  let fixture: ComponentFixture<DesignationMastersDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DesignationMastersDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DesignationMastersDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
