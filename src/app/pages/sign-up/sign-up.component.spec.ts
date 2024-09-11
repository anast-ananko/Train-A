import { TestBed, ComponentFixture } from '@angular/core/testing';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { Router } from '@angular/router';
import { UserService } from '../../core/services/user.service';
import { SignUpComponent } from './sign-up.component';
import { SignInComponent } from '../sign-in/sign-in.component';

describe('SignUpComponent', () => {
  let component: SignUpComponent;
  let fixture: ComponentFixture<SignUpComponent>;
  let router: Router;

  const mockUserService = {
    signup: jest.fn().mockResolvedValue({}),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        SignUpComponent,
        ReactiveFormsModule,
        RouterTestingModule.withRoutes([
          { path: 'signin', component: SignInComponent },
        ]),
      ],
      providers: [
        FormBuilder,
        { provide: UserService, useValue: mockUserService },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SignUpComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  it('should initialize the form with default values', () => {
    const form = component.signUpForm;

    expect(form).toBeDefined();
    expect(form.controls.email.value).toBe('');
    expect(form.controls.password.value).toBe('');
    expect(form.controls.repeatPassword.value).toBe('');
  });

  it('should set error to undefined when form value changes', () => {
    const spy = jest.spyOn(component.error, 'set');
    component.signUpForm.controls.email.setValue('test@example.com');

    expect(spy).toHaveBeenCalledWith(undefined);
  });

  it('should mark form as submitted and show loading on submit', async () => {
    await component.onSubmit();

    expect(component.submitted).toBe(true);
    expect(component.isLoading()).toBe(false);
  });

  it('should call userService.signup when form is valid', async () => {
    component.signUpForm.controls.email.setValue('test@example.com');
    component.signUpForm.controls.password.setValue('password123');
    component.signUpForm.controls.repeatPassword.setValue('password123');
    const navigateSpy = jest.spyOn(router, 'navigate');

    await component.onSubmit();

    expect(mockUserService.signup).toHaveBeenCalledWith(
      'test@example.com',
      'password123',
    );
    expect(navigateSpy).toHaveBeenCalledWith(['/signin']);
  });

  it('should set error and stop loading if signup fails', async () => {
    mockUserService.signup.mockResolvedValueOnce({
      error: { message: 'Signup failed' },
    });

    component.signUpForm.controls.email.setValue('test@example.com');
    component.signUpForm.controls.password.setValue('password123');
    component.signUpForm.controls.repeatPassword.setValue('password123');

    await component.onSubmit();

    expect(component.error()).toBe('Signup failed');
    expect(component.isLoading()).toBe(false);
  });
});
