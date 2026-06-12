import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ColorcodeConfigurationSchedularslotComponent } from './colorcode-configuration-schedularslot.component';

describe('ColorcodeConfigurationSchedularslotComponent', () => {
  let component: ColorcodeConfigurationSchedularslotComponent;
  let fixture: ComponentFixture<ColorcodeConfigurationSchedularslotComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ColorcodeConfigurationSchedularslotComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ColorcodeConfigurationSchedularslotComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
