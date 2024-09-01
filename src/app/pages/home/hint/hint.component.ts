import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  DestroyRef,
  ChangeDetectorRef,
} from '@angular/core';
import { NgClass } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TuiLink } from '@taiga-ui/core';
import { TuiElasticContainer } from '@taiga-ui/kit';
import { SearchHintService } from '../../admin/stations/service/searchHint.service';

@Component({
  selector: 'app-hint',
  standalone: true,
  imports: [TuiElasticContainer, TuiLink, NgClass],
  templateUrl: './hint.component.html',
  styleUrl: './hint.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HintComponent implements OnInit {
  showMore = false;
  hintContent = '';
  readonly hintFirstSentence =
    'Our stations are located in the most famous cities in the world';

  constructor(
    private readonly destroyRef: DestroyRef,
    private readonly cdRef: ChangeDetectorRef,
    private readonly searchHintService: SearchHintService,
  ) {}

  ngOnInit(): void {
    this.searchHintService.hintSubject
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((hintData) => {
        this.hintContent = hintData.join(', ');
        this.cdRef.markForCheck();
      });
    this.searchHintService.getHint();
  }

  getHintText(): string {
    if (this.showMore) {
      return this.hintContent;
    }
    let trimmedText = this.hintContent.slice(0, 240);
    const lastCommaIndex = trimmedText.lastIndexOf(',');
    if (lastCommaIndex !== -1) {
      trimmedText = trimmedText.slice(0, lastCommaIndex);
    }
    return `${trimmedText}...`;
  }

  toggle(): void {
    this.showMore = !this.showMore;
    this.cdRef.markForCheck();
  }
}
