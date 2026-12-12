import { AnyAction, combineReducers, Reducer } from 'redux';
import { UIstate } from '../../types/redux/ui-reducer-types';
import { uiReducer } from './uiReducer';
import { windowsReducer } from './windowsReducer';
import { WindowsState } from '../../types/redux/windows-reducer-types';

export type State = {
  ui: UIstate;
  windows: WindowsState;
};

export const reducer: Reducer<State, AnyAction> = combineReducers({
  ui: uiReducer,
  windows: windowsReducer,
});

export type RootState = State;
export type LocalRootState = RootState;
