import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VoiceTextConversionFunctionalityComponent } from './voice-text-conversion-functionality.component';

describe('VoiceTextConversionFunctionalityComponent', () => {
  let component: VoiceTextConversionFunctionalityComponent;
  let fixture: ComponentFixture<VoiceTextConversionFunctionalityComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ VoiceTextConversionFunctionalityComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(VoiceTextConversionFunctionalityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
