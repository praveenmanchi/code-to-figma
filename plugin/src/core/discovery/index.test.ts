import { describe, expect, it, vi } from 'vitest';
import type { SourceFile } from '../../shared/types';
import { discoverComponents } from './index';
import * as swift from './swift';

const files: SourceFile[] = [
  { path: 'ios/Button.swift', content: 'struct AcmeButton: View { var body: some View { Text("") } }\nstruct PrimaryButtonView: View { var body: some View { EmptyView() } }' },
  { path: 'android/app/src/main/res/layout/view_button.xml', content: '<Button android:textColor="@color/brand"/>' },
  { path: 'android/app/src/main/res/values/styles.xml', content: '<resources><style name="Widget.App.Button"/></resources>' },
  { path: 'android/app/src/main/AndroidManifest.xml', content: '<manifest/>' },
  { path: 'web/src/Button.tsx', content: 'export const Button = () => <button className="bg-brand" />;' },
  { path: 'web/src/Button.stories.tsx', content: 'export const Primary = () => <Button />;' },
  { path: 'web/src/Button.test.tsx', content: 'export const Fixture = () => <Button />;' },
  { path: 'web/src/types.d.ts', content: 'export declare const Thing: () => JSX.Element;' },
  { path: 'web/src/Icon.js', content: 'export const Icon = () => <svg />;' },
  { path: 'web/src/util.ts', content: 'export const Util = () => 1;' },
  { path: 'web/src/Broken.tsx', content: 'export const = <<<' },
  { path: 'web/src/styles.css', content: '.a{}' },
];

describe('discoverComponents', () => {
  it('dispatches iOS files and keeps same-key components of one file apart, dropping only exact repeats', () => {
    const { components, issues } = discoverComponents('ios', files);
    expect(components.map((c) => c.name)).toEqual(['AcmeButton', 'PrimaryButtonView']);
    expect(new Set(components.map((c) => c.key)).size).toBe(1);
    expect(issues).toEqual([]);
    const repeated = [{ path: 'A.swift', content: 'struct AButton: View {}\nstruct AButton: View {}' }];
    expect(discoverComponents('ios', repeated).components).toHaveLength(1);
  });

  it('dispatches Android res files only', () => {
    const { components } = discoverComponents('android', files);
    expect(components.map((c) => [c.name, c.file])).toEqual([
      ['view_button', 'android/app/src/main/res/layout/view_button.xml'],
      ['Button', 'android/app/src/main/res/values/styles.xml'],
    ]);
  });

  it('dispatches web files, skipping stories/tests/d.ts, and reports parse issues', () => {
    const { components, issues } = discoverComponents('web', files);
    expect(components.map((c) => c.name)).toEqual(['Button', 'Icon']);
    expect(issues).toHaveLength(1);
    expect(issues[0]).toMatchObject({ file: 'web/src/Broken.tsx', severity: 'warning' });
  });

  it('turns unexpected per-file exceptions into issues', () => {
    const spy = vi.spyOn(swift, 'discoverSwiftComponents').mockImplementation(() => {
      throw new Error('boom');
    });
    const { components, issues } = discoverComponents('ios', files);
    expect(components).toEqual([]);
    expect(issues).toEqual([{ file: 'ios/Button.swift', message: 'Component discovery failed: boom', severity: 'error' }]);
    spy.mockImplementation(() => {
      throw 'weird';
    });
    expect(discoverComponents('ios', files).issues[0].message).toBe('Component discovery failed: unknown error');
    spy.mockRestore();
  });
});
