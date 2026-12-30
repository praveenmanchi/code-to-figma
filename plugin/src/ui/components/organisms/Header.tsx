import { cva } from 'class-variance-authority';
import { LineIcon } from '../atoms';
import type { LineIconName } from '../atoms';
import { SizeButton } from './SizeButton';

/** The three steps the user sees. */
export type FlowStep = 1 | 2 | 3;

const STEPS: readonly { readonly step: FlowStep; readonly label: string }[] = [{ step: 1, label: 'Components' }, { step: 2, label: 'Variables' }, { step: 3, label: 'Update' }];

const item = cva('relative flex items-center justify-center gap-2 h-12 px-3 text-body whitespace-nowrap max-sm:h-10 max-sm:flex-1 max-sm:px-1', {
  variants: { state: { done: 'text-subtle hover:text-default', current: "text-default font-medium after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:bg-brand after:content-['']", upcoming: 'text-muted' } },
});
const dot = cva('inline-flex items-center justify-center w-5 h-5 rounded-round border text-caption font-medium', {
  variants: { state: { current: 'border-focus text-brand', upcoming: 'border-default text-muted' } },
});

export interface HeaderProps {
  /** Absent on Start and Settings, which are outside the steps. */
  current?: FlowStep;
  onStep: (step: FlowStep) => void;
  onHome: () => void;
  onSettings: () => void;
  onHelp: () => void;
  /** Why Settings cannot be opened now. */
  settingsBlocked?: string;
  /** Present where the window cannot be resized from outside, as in Figma. */
  onSize?: (width: number, height: number) => void;
}

function Steps({ current, onStep }: { current: FlowStep; onStep: HeaderProps['onStep'] }) {
  return (
    <nav aria-label="Steps" className="flex max-sm:order-last max-sm:-mx-4 max-sm:w-[calc(100%+2rem)] max-sm:border-t max-sm:border-default">
      <ol className="contents">
        {STEPS.map(({ step, label }) => (
          <li key={step} className="contents">
            {step < current ? (
              <button type="button" onClick={() => onStep(step)} className={item({ state: 'done' })}>
                <LineIcon name="check-circle" size={20} className="text-success" />
                {label}
              </button>
            ) : (
              <span aria-current={step === current ? 'step' : undefined} className={item({ state: step === current ? 'current' : 'upcoming' })}>
                <span className={dot({ state: step === current ? 'current' : 'upcoming' })}>{step}</span>
                {label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

interface ActionProps {
  icon: LineIconName;
  label: string;
  onClick: () => void;
  blocked?: string;
}

function Action({ icon, label, onClick, blocked }: ActionProps) {
  return (
    <button type="button" aria-label={label} title={blocked ?? label} disabled={blocked !== undefined} onClick={onClick} className="flex items-center gap-1.5 h-8 px-2.5 rounded-control text-body text-subtle enabled:hover:bg-header enabled:hover:text-default disabled:opacity-55 disabled:cursor-not-allowed">
      <LineIcon name={icon} />
      <span className="max-sm:hidden">{label}</span>
    </button>
  );
}

export function Header({ current, onStep, onHome, onSettings, onHelp, settingsBlocked, onSize }: HeaderProps): JSX.Element {
  return (
    <header className="shrink-0 flex flex-wrap items-center gap-x-4 min-h-12 px-6 max-sm:px-4 bg-surface border-b border-default">
      <div className="flex-1 flex items-center gap-2 h-12">
        <button type="button" onClick={onHome} className="flex items-center gap-2 h-8 rounded-control text-default">
          <LineIcon name="swatches" size={20} />
          <span aria-hidden="true" className="text-body font-semibold whitespace-nowrap">Code → Figma</span>
          <span className="sr-only">Code to Figma, start</span>
        </button>
        <span className="hidden lg:inline text-caption text-muted">Beta</span>
      </div>
      {current !== undefined && <Steps current={current} onStep={onStep} />}
      <div className="flex-1 flex justify-end gap-1">
        {onSize && <SizeButton onSize={onSize} />}
        <Action icon="gear" label="Settings" onClick={onSettings} blocked={settingsBlocked} />
        <Action icon="question" label="Help" onClick={onHelp} />
      </div>
    </header>
  );
}
