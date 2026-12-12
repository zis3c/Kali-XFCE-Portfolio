import { reducer } from '../index';

describe('root reducer', () => {
  it('builds the initial state from child reducers', () => {
    const state = reducer(undefined, { type: '@@INIT' });

    expect(state.ui.theme).toBe('dark');
    expect(state.windows.activeWorkspace).toBe(1);
  });
});
