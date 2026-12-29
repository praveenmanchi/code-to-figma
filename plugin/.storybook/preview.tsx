import type { Preview } from '@storybook/react';
import '../src/ui/index.css';

const preview: Preview = {
  parameters: {
    layout: 'padded',
    backgrounds: {
      default: 'canvas',
      values: [
        { name: 'canvas', value: '#fafafa' },
        { name: 'surface', value: '#ffffff' },
      ],
    },
    controls: { expanded: true },
    a11y: { test: 'error' },
  },
};

export default preview;
