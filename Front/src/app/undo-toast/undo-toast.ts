import { Component, inject } from '@angular/core';
import { PollutionDeletion, UNDO_DELAY_MS } from '../../services/pollution-deletion';
import { Notifier } from '../../services/notifier';

/**
 * Notice of a deletion, with a button to undo it until it is sent.
 * The bar empties over the time left. Also reports a deletion that failed,
 * and otherwise shows the {@link Notifier} notice.
 */
@Component({
  selector: 'app-undo-toast',
  styleUrl: './undo-toast.scss',
  templateUrl: './undo-toast.html',
})
export class UndoToast {
  protected readonly deletion = inject(PollutionDeletion);
  protected readonly delayMs = UNDO_DELAY_MS;
  protected readonly notifier = inject(Notifier);
}
