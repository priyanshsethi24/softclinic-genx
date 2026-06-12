import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TamplatesectionblockdetailComponent } from './tamplatesectionblockdetail.component';

describe('TamplatesectionblockdetailComponent', () => {
  let component: TamplatesectionblockdetailComponent;
  let fixture: ComponentFixture<TamplatesectionblockdetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TamplatesectionblockdetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TamplatesectionblockdetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
