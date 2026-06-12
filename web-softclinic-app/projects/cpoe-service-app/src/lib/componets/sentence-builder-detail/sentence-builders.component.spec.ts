import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SentenceBuildersComponent } from './sentence-builders.component';

describe('SentenceBuildersComponent', () => {
  let component: SentenceBuildersComponent;
  let fixture: ComponentFixture<SentenceBuildersComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SentenceBuildersComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SentenceBuildersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
