import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DistrictsDetailComponent } from './districts-detail.component';

describe('DistrictsDetailComponent', () => {
  let component: DistrictsDetailComponent;
  let fixture: ComponentFixture<DistrictsDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DistrictsDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DistrictsDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
