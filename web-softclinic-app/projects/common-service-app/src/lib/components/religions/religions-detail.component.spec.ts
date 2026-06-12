import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ReligionsDetailComponent } from './religions-detail.component';

describe('ReligionsDetailComponent', () =>
{
  let component: ReligionsDetailComponent;
  let fixture: ComponentFixture<ReligionsDetailComponent>;

  beforeEach(async(() =>
  {
    TestBed.configureTestingModule({
      declarations: [ReligionsDetailComponent]
    })
      .compileComponents();
  }));

  beforeEach(() =>
  {
    fixture = TestBed.createComponent(ReligionsDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () =>
  {
    expect(component).toBeTruthy();
  });
});
