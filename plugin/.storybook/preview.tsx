import type { Preview } from '@storybook/react';
import '../src/ui/styles/fonts.css';
import '../src/ui/index.css';

const preview: Preview = {
  parameters: {
    layout: 'padded',
    backgrounds: {
      default: 'canvas',
      values: [
        { name: 'canvas', value: 'oklch(17% 0.008 250)' },
        { name: 'surface', value: 'oklch(21% 0.009 250)' },
      ],
    },
    controls: { expanded: true },
    a11y: { test: 'error' },
  },
};

export default preview;
