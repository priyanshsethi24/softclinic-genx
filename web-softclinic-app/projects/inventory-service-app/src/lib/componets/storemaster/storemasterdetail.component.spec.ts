import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StoremasterdetailComponent } from './storemasterdetail.component';

describe('StoremasterdetailComponent', () => {
  let component: StoremasterdetailComponent;
  let fixture: ComponentFixture<StoremasterdetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ StoremasterdetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(StoremasterdetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
