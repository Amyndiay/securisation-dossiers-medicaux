import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChiffrementComponent } from './chiffrement.component';

describe('ChiffrementComponent', () => {
  let component: ChiffrementComponent;
  let fixture: ComponentFixture<ChiffrementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChiffrementComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ChiffrementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
