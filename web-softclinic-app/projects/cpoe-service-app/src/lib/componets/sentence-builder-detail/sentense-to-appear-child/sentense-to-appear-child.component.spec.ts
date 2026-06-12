import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SentenseToAppearChildComponent } from './sentense-to-appear-child.component';

describe('SentenseToAppearChildComponent', () => {
  let component: SentenseToAppearChildComponent;
  let fixture: ComponentFixture<SentenseToAppearChildComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SentenseToAppearChildComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SentenseToAppearChildComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
