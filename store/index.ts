import { applyMiddleware, createStore } from 'redux';
import thunk from 'redux-thunk';
import { reducer } from './reducers';

export const makeStore = () => createStore(reducer, applyMiddleware(thunk));
