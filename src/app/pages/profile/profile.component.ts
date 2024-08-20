import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TuiInputModule, TuiInputPasswordModule } from '@taiga-ui/legacy';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
} from '@angular/core';
import {
  TuiLink,
  TuiTitle,
  TuiIcon,
  TuiButton,
  TuiHint,
  TuiTextfield,
  TuiDialog,
} from '@taiga-ui/core';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { TuiConfirmService } from '@taiga-ui/kit';
import { TuiAutoFocus } from '@taiga-ui/cdk';
import { Store } from '../../store/store';
import { ProfileService } from '../../core/services/profile.service';

type UserControlsName = 'name' | 'email';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    TuiButton,
    TuiTitle,
    TuiLink,
    TuiIcon,
    ReactiveFormsModule,
    TuiHint,
    TuiTextfield,
    TuiInputModule,
    FormsModule,
    TuiAutoFocus,
    TuiDialog,
    TuiInputPasswordModule,
  ],
  providers: [TuiConfirmService],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfileComponent {
  readonly store = inject(Store);

  readonly userData = computed(() => this.store.userData());

  isEditing = {
    name: false,
    email: false,
  };

  protected open = false;

  protected readonly editForm = new FormGroup({
    nameEdit: new FormControl('', {
      validators: [Validators.required, Validators.maxLength(20)],
      nonNullable: true,
    }),
    emailEdit: new FormControl('', {
      validators: [Validators.required, Validators.email],
      nonNullable: true,
    }),
  });

  protected readonly passwordForm = new FormGroup({
    passwordEdit: new FormControl('', {
      validators: [Validators.required, Validators.minLength(8)],
      nonNullable: true,
    }),
  });

  private toggleEditIsClicked(controlName: UserControlsName): void {
    this.isEditing[controlName] = !this.isEditing[controlName];
  }

  constructor(
    private readonly destroyRef: DestroyRef,
    private readonly router: Router,
    private readonly profileService: ProfileService,
  ) {
    effect(() => {
      if (this.userData().name) {
        this.editForm.controls.nameEdit.setValue(this.userData().name || '');
      }
      if (this.userData().email) {
        this.editForm.controls.emailEdit.setValue(this.userData().email || '');
      }
    });
  }

  protected showDialog(): void {
    this.open = true;
  }

  onEditClick(controlName: UserControlsName): void {
    this.toggleEditIsClicked(controlName);
  }

  onEditSave(controlName: UserControlsName): void {
    this.toggleEditIsClicked(controlName);
    const newValue = this.editForm.controls[`${controlName}Edit`].value.trim();
    this.profileService
      .updateUserData({
        ...this.store.userData(),
        [`${controlName}`]: newValue,
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((response) => this.store.updateUserData(response));
  }

  onSaveUpdatedPassword(): void {
    const newPasswordValue =
      this.passwordForm.controls.passwordEdit.value.trim();
    this.profileService
      .updatePassword(newPasswordValue)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((response) => console.log(response));
    this.passwordForm.controls.passwordEdit.reset();
  }

  onLogOut(): void {
    this.profileService.logOut();
    localStorage.clear();
    this.store.updateStateOnLogout();
    this.router.navigate(['']);
  }
}
