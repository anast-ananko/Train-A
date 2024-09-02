import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SearchComponent } from './search/search.component';
import { ResultsComponent } from './results/results.component';
import { HintComponent } from './hint/hint.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [SearchComponent, ResultsComponent, HintComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent {}
