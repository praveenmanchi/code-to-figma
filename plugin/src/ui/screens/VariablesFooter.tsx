// The bar under the Variables screen: what is changed, what still differs in every variant, and one step back.
import { forwardRef } from 'react';
import type { RefObject } from 'react';
import { cn } from '../lib/cn';
import { Button, FooterBar, LineIcon } from '../components';
import { useViewSize } from '../hooks/useViewSize';
import { plural } from '../lib/diffFormat';
import { usePictures } from '../render/pictures';
import type { VariablesApi, VariantCoverage, VariantOption, VariablesView } from '../workflow/types';
import { variantName } from '../workflow/variables/variants';
import { columnStatus, RUNNING } from './columnStatus';
import { footerText, shortText } from './coverageText';

export { footerText } from './coverageText';

interface TextButtonProps {
  onClick: () => void;
  /** When the visible words are too few on their own. */
  label?: string;
  className?: string;
  children: string;
}

const TextButton = forwardRef<HTMLButtonElement, TextButtonProps>(function TextButton({ onClick, label, className, children }, ref) {
  return <button ref={ref} type="button" aria-label={label} title={label} onClick={onClick} className={cn('min-h-6 text-left text-default underline underline-offset-2 hover:text-subtle', className)}>{children}</button>;
});

const Check = () => <LineIcon key="done" name="check-circle" size={20} className="text-success transition-opacity duration-200 starting:opacity-0 motion-reduce:transition-none" />;

interface StatusProps extends Pick<VariablesFooterProps, 'api' | 'undoRef' | 'onUndo' | 'onVariant'> {
  view: VariablesView;
  coverage: VariantCoverage;
  /** Everything matches, and no preview says otherwise. */
  sure: boolean;
}

const softer = (text: string, sure: boolean): string => (sure ? text : text.replace('Everything matches', 'All values match'));
const goTo = (next: VariantOption): string => `Go to ${variantName(next)}`;

/** Screen readers hear the whole sentence; there is room for one short line. */
function ShortStatus({ api, view, coverage, sure, undoRef, onUndo, onVariant }: StatusProps) {
  const variant = variantName(view.variant);
  const { text, next } = shortText(view.counts, coverage, variant);
  return (
    <span className="flex items-center gap-x-3 whitespace-nowrap">
      <span className="min-w-0 flex items-center gap-1">
        <span role="status" className="min-w-0 flex items-center gap-2">
          {sure && <Check />}
          <span className="sr-only">{softer(footerText(view.counts, coverage, variant, api.lastStep).text, sure).replace(/^0 values changed\. /, '')}</span>
          <span aria-hidden="true" className="truncate">{softer(text, sure)}</span>
        </span>
        {next && <TextButton label={goTo(next)} className="min-w-0 truncate" onClick={() => onVariant(next.id)}>{variantName(next)}</TextButton>}
      </span>
      {api.lastStep && <TextButton ref={undoRef} label={api.lastStep.kind === 'matched' ? 'Undo match' : 'Undo'} className="shrink-0" onClick={onUndo}>Undo</TextButton>}
    </span>
  );
}

function FullStatus({ api, view, coverage, sure, undoRef, onUndo, onVariant }: StatusProps) {
  const { text } = footerText(view.counts, coverage, variantName(view.variant), api.lastStep);
  const { next } = coverage;
  return (
    <span className="flex flex-wrap items-center gap-x-3">
      <span role="status" className="flex items-center gap-2">
        {sure && <Check />}
        <span>{softer(text, sure)}</span>
      </span>
      {api.lastStep && <TextButton ref={undoRef} onClick={onUndo}>{api.lastStep.kind === 'matched' ? 'Undo match' : 'Undo'}</TextButton>}
      {next && <TextButton onClick={() => onVariant(next.id)}>{goTo(next)}</TextButton>}
    </span>
  );
}

export interface VariablesFooterProps {
  api: VariablesApi;
  undoRef: RefObject<HTMLButtonElement>;
  updateRef: RefObject<HTMLButtonElement>;
  onDiscard: () => void;
  onUndo: () => void;
  onVariant: (id: string) => void;
  onUpdate: () => void;
}

export function VariablesFooter({ api, updateRef, onDiscard, onUpdate, ...rest }: VariablesFooterProps): JSX.Element | null {
  const picture = usePictures();
  const small = useViewSize() === 'S';
  const coverage = api.coverage();
  if (api.view.status !== 'ready' || !coverage) return null;
  const view = api.view.value;
  const { changed } = view.counts;
  const { done } = footerText(view.counts, coverage, variantName(view.variant));
  // Not while a preview still says that something is off, such as the height of a component that was run, nor on a variant no folder has.
  const sure = done && !coverage.shownAbsent && view.columns.map((c) => columnStatus(c, picture(c))).every((s) => s !== RUNNING && s.tone !== 'warning');
  const Status = small ? ShortStatus : FullStatus;
  return (
    <FooterBar message={<Status api={api} view={view} coverage={coverage} sure={sure} {...rest} />}>
      <Button disabled={changed === 0} onClick={onDiscard}>{changed === 0 ? 'Discard' : `Discard ${plural(changed, 'change')}`}</Button>
      <Button ref={updateRef} variant="primary" disabled={changed === 0} onClick={onUpdate}>Update variables</Button>
    </FooterBar>
  );
}
