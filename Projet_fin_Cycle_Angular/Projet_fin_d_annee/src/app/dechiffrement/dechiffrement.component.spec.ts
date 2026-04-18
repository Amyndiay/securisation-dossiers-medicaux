import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DechiffrementComponent } from './dechiffrement.component';

describe('DechiffrementComponent', () => {
  let component: DechiffrementComponent;
  let fixture: ComponentFixture<DechiffrementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DechiffrementComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DechiffrementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
