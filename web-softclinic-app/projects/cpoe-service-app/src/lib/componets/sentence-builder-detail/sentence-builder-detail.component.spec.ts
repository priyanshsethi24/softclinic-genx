import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SentenceBuilderDetailComponent } from './sentence-builder-detail.component';

describe('SentenceBuilderDetailComponent', () => {
  let component: SentenceBuilderDetailComponent;
  let fixture: ComponentFixture<SentenceBuilderDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SentenceBuilderDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SentenceBuilderDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
