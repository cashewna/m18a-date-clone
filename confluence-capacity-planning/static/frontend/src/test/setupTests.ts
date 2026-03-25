import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';

vi.mock('@atlaskit/platform-feature-flags', async () => {
  const actual = await vi.importActual<object>('@atlaskit/platform-feature-flags');

  return {
    ...actual,
    fg: () => false,
  };
});

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string): MediaQueryList => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  } as MediaQueryList),
});
