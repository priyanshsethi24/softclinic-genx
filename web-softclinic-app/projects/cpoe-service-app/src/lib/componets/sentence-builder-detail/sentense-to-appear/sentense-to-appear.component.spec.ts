import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SentenseToAppearComponent } from './sentense-to-appear.component';

describe('SentenseToAppearComponent', () => {
  let component: SentenseToAppearComponent;
  let fixture: ComponentFixture<SentenseToAppearComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SentenseToAppearComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SentenseToAppearComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
