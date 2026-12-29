// Regression tests for review findings 26 (CSV formula injection via '-') and 28 (Markdown code-span breakout).
import { describe, expect, it } from 'vitest';
import { csvCell } from './csv';
import { codeSpan, toMarkdown } from './markdown';
import { catalog, iosTarget } from '../recommend/fixtures';
import type { ChangeSet } from '../../shared/spec';

describe('csvCell — leading minus', () => {
  it('neutralises formula-like cells that start with "-"', () => {
    expect(csvCell("-2+3+cmd|' /C calc'!A0")).toBe("'-2+3+cmd|' /C calc'!A0");
    expect(csvCell('-1+1')).toBe("'-1+1");
    expect(csvCell('--color-x')).toBe("'--color-x");
  });
  it('leaves plain negative numbers alone', () => {
    expect(csvCell('-4')).toBe('-4');
    expect(csvCell('-0.25')).toBe('-0.25');
  });
});

describe('Markdown code spans', () => {
  it('codeSpan cannot be closed or split by the value', () => {
    expect(codeSpan('a`b')).toBe('``a`b``');
    expect(codeSpan('`x`')).toBe('`` `x` ``');
    expect(codeSpan('x\n\n[click](javascript:alert(1))')).toBe('`x [click](javascript:alert(1))`');
  });

  it('a hostile code-syntax value and createdAt stay inert in the review doc', () => {
    const evil = 'x`\n\n[click](javascript:alert(1)) <b>hi</b>';
    const cs: ChangeSet = {
      version: 1, createdAt: '2026\n\n<img src="https://evil/x">', fileName: 'F', targets: [iosTarget], pairs: [],
      ops: [{ op: 'set-code-syntax', variableId: 'v-primary', platform: 'iOS', value: evil }],
    };
    const md = toMarkdown(cs, catalog);
    const opLine = md.split('\n').find((l) => l.startsWith('1. '));
    expect(opLine).toBe('1. Set iOS code syntax of **brand/primary** to ``x` [click](javascript:alert(1)) <b>hi</b>``');
    expect(md).not.toContain('\n<img');
    expect(md).toContain('- **Created:** 2026  \\<img src="https://evil/x"\\>');
  });
});
