import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StaticMasterCommonComponent } from './static-master-common.component';

describe('StaticMasterCommonComponent', () => {
  let component: StaticMasterCommonComponent;
  let fixture: ComponentFixture<StaticMasterCommonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ StaticMasterCommonComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(StaticMasterCommonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
