import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { StorageconditionsDetailComponent } from './storageconditions-detail.component';

describe('StorageconditionsDetailComponent', () => {
  let component: StorageconditionsDetailComponent;
  let fixture: ComponentFixture<StorageconditionsDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ StorageconditionsDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(StorageconditionsDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
