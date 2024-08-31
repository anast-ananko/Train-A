import { ChangeDetectionStrategy, Component } from '@angular/core';
import { UserService } from '../../core/services/user.service';
import { HintComponent } from './hint/hint.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [HintComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent {
  constructor(private readonly userService: UserService) {}

  login(): void {
    this.userService.login('admin@admin.com', 'my-password');
  }
}
