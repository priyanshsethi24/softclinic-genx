import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DWBHistoriesComponent } from './dwb-histories.component';

describe('DWBHistoriesComponent', () => {
  let component: DWBHistoriesComponent;
  let fixture: ComponentFixture<DWBHistoriesComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DWBHistoriesComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DWBHistoriesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
