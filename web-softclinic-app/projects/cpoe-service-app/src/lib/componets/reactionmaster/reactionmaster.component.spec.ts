import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ReactionmasterComponent } from './reactionmaster.component';

describe('ReactionmasterComponent', () => {
  let component: ReactionmasterComponent;
  let fixture: ComponentFixture<ReactionmasterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ReactionmasterComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ReactionmasterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
