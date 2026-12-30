import type { DiagnosticResult } from '../../../shared/types';
import { Badge, Button, Text } from '../atoms';
import type { BadgeTone } from '../atoms';
import { Dialog } from '../molecules';

const STEPS: readonly (readonly [string, string])[] = [
  ['Settings', 'Add one folder for each version of your code, and the Figma files with your components and variables. Each folder can be matched to a Figma mode.'],
  ['Components', 'Scan the code, check which file was picked for each folder, and open a component.'],
  ['Variables', 'Compare every value with the code. Point a mode at another library variable, or type a value.'],
  ['Update', 'Choose a Figma branch. Only variables change, never your code. A report can be added too.'],
];

const TONE: Record<DiagnosticResult['status'], BadgeTone> = { pass: 'green', warn: 'amber', fail: 'red', skip: 'neutral' };
const WORD: Record<DiagnosticResult['status'], string> = { pass: 'Works', warn: 'Limited', fail: 'Failed', skip: 'Skipped' };

export interface HelpDialogProps {
  results: readonly DiagnosticResult[];
  running: boolean;
  onRun: () => void;
  onClose: () => void;
}

export function HelpDialog({ results, running, onRun, onClose }: HelpDialogProps): JSX.Element {
  return (
    <Dialog title="Help" description="How to match Figma to your code." onClose={onClose}>
      <ol className="flex flex-col gap-3">
        {STEPS.map(([title, text]) => (
          <li key={title} className="flex flex-col gap-0.5">
            <Text weight="medium">{title}</Text>
            <Text tone="subtle">{text}</Text>
          </li>
        ))}
      </ol>
      <div className="flex items-center justify-between gap-3 pt-4 border-t border-default">
        <Text tone="subtle">Something not working? Check what this window supports.</Text>
        <Button loading={running} onClick={onRun}>Run checks</Button>
      </div>
      {results.length > 0 && (
        <ul aria-label="Check results" className="flex flex-col gap-2">
          {results.map((r) => (
            <li key={r.id} className="flex items-start gap-2">
              <Badge tone={TONE[r.status]}>{WORD[r.status]}</Badge>
              <span className="min-w-0"><Text weight="medium">{r.label}</Text> <Text variant="caption" tone="subtle" className="block">{r.detail}</Text></span>
            </li>
          ))}
        </ul>
      )}
    </Dialog>
  );
}
