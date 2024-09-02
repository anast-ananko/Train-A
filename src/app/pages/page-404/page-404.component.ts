import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Location } from '@angular/common';
import { TuiButton } from '@taiga-ui/core';

@Component({
  selector: 'app-page-404',
  standalone: true,
  imports: [TuiButton],
  templateUrl: './page-404.component.html',
  styleUrl: './page-404.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Page404Component {
  constructor(private readonly location: Location) {}

  goBack(): void {
    this.location.back();
  }
}
