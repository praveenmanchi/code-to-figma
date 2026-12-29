import { cva } from 'class-variance-authority';
import { cn } from '../../lib/cn';
import { LineIcon } from '../atoms';
import type { LineIconName } from '../atoms';

/** The three steps the user sees. */
export type FlowStep = 1 | 2 | 3;

const STEPS: readonly { readonly step: FlowStep; readonly label: string }[] = [{ step: 1, label: 'Components' }, { step: 2, label: 'Variables' }, { step: 3, label: 'Update' }];

const item = cva('flex items-center justify-center gap-2 h-8 px-2 rounded-control text-body whitespace-nowrap max-sm:flex-1', {
  variants: { state: { done: 'text-default hover:bg-header', current: 'bg-subtle text-default font-medium', upcoming: 'text-muted' } },
});
const dot = cva('inline-flex items-center justify-center w-5 h-5 rounded-pill text-caption font-medium', {
  variants: { state: { current: 'bg-strong text-on-strong', upcoming: 'bg-subtle text-muted' } },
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
}

function Steps({ current, onStep }: { current: FlowStep; onStep: HeaderProps['onStep'] }) {
  return (
    <nav aria-label="Steps" className="flex gap-1 max-sm:order-last max-sm:w-full">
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
    <button type="button" aria-label={label} title={blocked ?? label} disabled={blocked !== undefined} onClick={onClick} className="flex items-center gap-1.5 h-9 px-3 max-sm:px-2.5 rounded-control text-body font-medium text-default hover:bg-subtle disabled:opacity-40">
      <LineIcon name={icon} />
      <span className="max-sm:hidden">{label}</span>
    </button>
  );
}

export function Header({ current, onStep, onHome, onSettings, onHelp, settingsBlocked }: HeaderProps): JSX.Element {
  return (
    <header className={cn('shrink-0 flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2 bg-surface border-b border-default')}>
      <div className="flex-1 flex items-center gap-2">
        <button type="button" onClick={onHome} aria-label="Code to Figma, start" className="flex items-center gap-2 rounded-control">
          <span aria-hidden="true" className="inline-flex items-center justify-center w-6 h-6 rounded-control-sm bg-strong text-on-strong"><LineIcon name="swatches" /></span>
          <span className="text-body font-semibold text-default whitespace-nowrap">Code → Figma</span>
        </button>
        <span className="hidden lg:inline px-2 py-0.5 rounded-pill border border-dashed border-info text-caption text-info">Beta</span>
      </div>
      {current !== undefined && <Steps current={current} onStep={onStep} />}
      <div className="flex-1 flex justify-end gap-1">
        <Action icon="gear" label="Settings" onClick={onSettings} blocked={settingsBlocked} />
        <Action icon="question" label="Help" onClick={onHelp} />
      </div>
    </header>
  );
}
