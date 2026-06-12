import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { StorageconditionsComponent } from './storageconditions.component';

describe('StorageconditionsComponent', () => {
  let component: StorageconditionsComponent;
  let fixture: ComponentFixture<StorageconditionsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ StorageconditionsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(StorageconditionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
