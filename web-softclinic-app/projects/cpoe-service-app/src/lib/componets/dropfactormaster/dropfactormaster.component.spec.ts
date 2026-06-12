import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DropfactormasterComponent } from './dropfactormaster.component';

describe('DropfactormasterComponent', () => {
  let component: DropfactormasterComponent;
  let fixture: ComponentFixture<DropfactormasterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DropfactormasterComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DropfactormasterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
