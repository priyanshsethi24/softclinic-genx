import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PatienListComponent } from './patien-list.component';

describe('PatienListComponent', () => {
  let component: PatienListComponent;
  let fixture: ComponentFixture<PatienListComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PatienListComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PatienListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
