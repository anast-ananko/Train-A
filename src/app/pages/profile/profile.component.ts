import { TuiInputModule, TuiInputPasswordModule } from '@taiga-ui/legacy';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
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

import { TuiConfirmService } from '@taiga-ui/kit';
import { TuiAutoFocus } from '@taiga-ui/cdk';
import { Store } from '../../store/store';
import { UserService } from '../../core/services/user.service';
import { printError } from '../../core/services/errors/responce-error';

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
      validators: [
        Validators.required,
        Validators.email,
        Validators.pattern(/^[\w\d_]+@[\w\d_]+\.\w{2,7}$/),
      ],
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

  constructor(private readonly userService: UserService) {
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
    this.userService
      .updateProfile({ ...this.store.userData(), [`${controlName}`]: newValue })
      .then((result) => this.store.updateUserData(result.data))
      .catch((error: unknown) => printError(error));
  }

  onSaveUpdatedPassword(): void {
    const newPasswordValue =
      this.passwordForm.controls.passwordEdit.value.trim();
    this.userService
      .updatePassword(newPasswordValue)
      .then(() => console.log('Password was successfully updated'))
      .catch((error: unknown) => printError(error));
    this.passwordForm.controls.passwordEdit.reset();
  }

  onLogOut(): void {
    this.userService.logout();
  }
}
