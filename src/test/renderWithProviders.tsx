import { render, type RenderOptions } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactElement } from 'react';
import { Provider } from 'react-redux';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { makeStore, type RootState } from '../app/store';
import { routes } from '../app/routes';

interface Options extends Omit<RenderOptions, 'wrapper'> {
  preloadedState?: Partial<RootState>;
}

/** Renders a UI element inside a fresh store. */
export function renderWithStore(ui: ReactElement, { preloadedState, ...options }: Options = {}) {
  const store = makeStore(preloadedState);
  return {
    store,
    user: userEvent.setup(),
    ...render(<Provider store={store}>{ui}</Provider>, options),
  };
}

/** Renders the full app at a route, with the real router and a fresh store. */
export function renderRoute(path: string, { preloadedState }: Options = {}) {
  const store = makeStore(preloadedState);
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  return {
    store,
    router,
    user: userEvent.setup(),
    ...render(
      <Provider store={store}>
        <RouterProvider router={router} />
      </Provider>,
    ),
  };
}
