// Runs one (id-substituted) change op against the Figma API and maps failures to friendly reasons.
import type { ChangeOp } from '../../shared/spec';
import { errorMessage } from '../router';
import { ENTERPRISE_REQUIRED_MESSAGE, friendlyExtendError } from '../handlers/library';
import { bindVariable } from './bindOps';
import { createMode, friendlyModeError } from './modeOps';
import { createExtension, createVariable, setCodeSyntax, setOverride, setValue } from './variableOps';
import type { WriteOptions } from './writeContext';

/** Executes the op. Resolves to the real id of whatever it created (create ops), otherwise undefined. */
export function executeOp(op: ChangeOp, opts: WriteOptions = { opacity: false }): Promise<string | undefined> {
  switch (op.op) {
    case 'create-extension':
      return createExtension(op);
    case 'create-mode':
      return createMode(op);
    case 'create-variable':
      return createVariable(op, opts);
    case 'set-override':
      return setOverride(op, opts);
    case 'set-value':
      return setValue(op, opts);
    case 'bind':
      return bindVariable(op);
    case 'set-code-syntax':
      return setCodeSyntax(op);
  }
}

const VERBS: Record<ChangeOp['op'], string> = {
  'create-extension': 'create the extension',
  'create-mode': 'create the mode',
  'create-variable': 'create the variable',
  'set-override': 'write the override',
  'set-value': 'set the value',
  bind: 'bind the variable',
  'set-code-syntax': 'set the code syntax',
};

/** User-facing reason for a failed op. Plan-limit errors get the same wording as the library screen. */
export function friendlyOpError(op: ChangeOp, error: unknown): string {
  if (op.op === 'create-extension') return friendlyExtendError(error);
  const message = errorMessage(error);
  if (op.op === 'create-mode') return friendlyModeError(op.name, message);
  if (/outside of enterprise plan/i.test(message)) return ENTERPRISE_REQUIRED_MESSAGE;
  return `Could not ${VERBS[op.op]}: ${message}`;
}
