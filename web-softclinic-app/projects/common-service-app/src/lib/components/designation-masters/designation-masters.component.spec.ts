import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DesignationMastersComponent } from './designation-masters.component';

describe('DesignationMastersComponent', () => {
  let component: DesignationMastersComponent;
  let fixture: ComponentFixture<DesignationMastersComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DesignationMastersComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DesignationMastersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
