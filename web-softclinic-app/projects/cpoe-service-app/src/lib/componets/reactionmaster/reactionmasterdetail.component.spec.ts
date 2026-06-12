import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ReactionmasterdetailComponent } from './reactionmasterdetail.component';

describe('ReactionmasterdetailComponent', () => {
  let component: ReactionmasterdetailComponent;
  let fixture: ComponentFixture<ReactionmasterdetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ReactionmasterdetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ReactionmasterdetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
