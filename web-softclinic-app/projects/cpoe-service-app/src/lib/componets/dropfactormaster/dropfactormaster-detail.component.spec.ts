import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DropfactormasterDetailComponent } from './dropfactormaster-detail.component';

describe('DropfactormasterDetailComponent', () => {
  let component: DropfactormasterDetailComponent;
  let fixture: ComponentFixture<DropfactormasterDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DropfactormasterDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DropfactormasterDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
