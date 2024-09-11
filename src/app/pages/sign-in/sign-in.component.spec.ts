import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { Router } from '@angular/router';
import { UserService } from '../../core/services/user.service';
import { Store } from '../../store/store';
import { SignInComponent } from './sign-in.component';

describe('SignInComponent', () => {
  let component: SignInComponent;
  let fixture: ComponentFixture<SignInComponent>;
  let router: Router;

  const mockUserService = {
    login: jest.fn().mockResolvedValue({ data: {} }),
    getProfile: jest.fn().mockResolvedValue({ data: {} }),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SignInComponent, ReactiveFormsModule, RouterTestingModule],
      providers: [
        { provide: UserService, useValue: mockUserService },
        { provide: Store, useValue: { updateUserData: jest.fn() } },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SignInComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call login and navigate on successful sign-in', async () => {
    const navigateSpy = jest.spyOn(router, 'navigate');

    component.signInForm.controls.email.setValue('test@example.com');
    component.signInForm.controls.password.setValue('Password123');

    await component.onSubmit();

    expect(mockUserService.login).toHaveBeenCalledWith(
      'test@example.com',
      'Password123',
    );
    expect(mockUserService.getProfile).toHaveBeenCalled();
    expect(navigateSpy).toHaveBeenCalledWith(['/']);
  });

  it('should display error message if login fails', async () => {
    mockUserService.login.mockResolvedValueOnce({
      error: { message: 'Login failed' },
    });

    component.signInForm.controls.email.setValue('test@example.com');
    component.signInForm.controls.password.setValue('Password123');

    await component.onSubmit();

    expect(component.error()).toBe('Login failed');
    expect(component.isLoading()).toBe(false);
  });

  it('should set isLoading to false if form is invalid', async () => {
    component.signInForm.controls.email.setValue('');
    component.signInForm.controls.password.setValue('');

    await component.onSubmit();

    expect(component.isLoading()).toBe(false);
  });
});
