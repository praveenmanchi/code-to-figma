// Smoke test: every Storybook story renders without throwing and without React errors.
import { composeStories } from '@storybook/react';
import type { Meta, StoryFn } from '@storybook/react';
import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

type StoryModule = { default: Meta } & Record<string, unknown>;

const modules = import.meta.glob<StoryModule>('./**/*.stories.tsx', { eager: true });

describe.each(Object.entries(modules))('%s', (_path, mod) => {
  const stories = Object.entries(composeStories(mod)) as [string, StoryFn & { run?: () => Promise<void> }][];

  it.each(stories)('%s renders', (_name, Story) => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const { container } = render(<Story />);
    expect(container.firstChild).not.toBeNull();
    expect(errors).not.toHaveBeenCalled();
    errors.mockRestore();
  });
});
