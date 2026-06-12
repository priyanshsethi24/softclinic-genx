import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ReligionssComponent } from './religions.component';

describe('ReligionssComponent', () =>
{
  let component: ReligionsComponent;
  let fixture: ComponentFixture<ReligionsComponent>;

  beforeEach(async(() =>
  {
    TestBed.configureTestingModule({
      declarations: [ReligionsComponent]
    })
      .compileComponents();
  }));

  beforeEach(() =>
  {
    fixture = TestBed.createComponent(ReligionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () =>
  {
    expect(component).toBeTruthy();
  });
});
