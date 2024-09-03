import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  DestroyRef,
  ChangeDetectorRef,
  output,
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
  showMoreShow = false;
  hintContent: string[] = [];
  selected = output<string>();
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
        this.hintContent = hintData;
        this.showMoreShow =
          this.hintContent.length > this.getTrimArray().length;
        this.cdRef.markForCheck();
      });
    this.searchHintService.getHint();
  }

  getHintText(): string[] {
    if (this.showMore) return this.hintContent;
    return this.getTrimArray();
  }

  private getTrimArray(): string[] {
    const trimmedText = this.hintContent.join(',').slice(0, 200);
    const lastCommaIndex = trimmedText.lastIndexOf(',');
    if (lastCommaIndex !== -1) {
      return trimmedText.slice(0, lastCommaIndex).split(',');
    }
    return this.hintContent.slice(0, 1);
  }

  toggle(): void {
    this.showMore = !this.showMore;
    this.cdRef.markForCheck();
  }

  emitSelected(event: Event): void {
    const value = (event.target as HTMLElement).textContent;
    if (value) this.selected.emit(value.trim());
  }
}
