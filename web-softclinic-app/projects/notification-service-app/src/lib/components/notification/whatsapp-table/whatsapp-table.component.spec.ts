import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WhatsappTableComponent } from './whatsapp-table.component';

describe('WhatsappTableComponent', () => {
  let component: WhatsappTableComponent;
  let fixture: ComponentFixture<WhatsappTableComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ WhatsappTableComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WhatsappTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
