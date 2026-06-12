import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ObjectivePhysicalExamininationComponent } from './objective-physical-examinination.component';

describe('ObjectivePhysicalExamininationComponent', () => {
  let component: ObjectivePhysicalExamininationComponent;
  let fixture: ComponentFixture<ObjectivePhysicalExamininationComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ObjectivePhysicalExamininationComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ObjectivePhysicalExamininationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
