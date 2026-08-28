import React, {Component} from 'react';
import {createStore, applyMiddleware, compose} from 'redux';
import {Provider} from 'react-redux';
import {createLogger} from 'redux-logger';
import {persistStore, persistReducer} from 'redux-persist';
import createFilter from 'redux-persist-transform-filter';
import AsyncStorage from '@react-native-community/async-storage';
import {PersistGate} from 'redux-persist/integration/react';
import rootReducer from './reducers';
import AppContainer from './AppContainer';
import {ThemeProvider} from 'react-native-elements';
import Theme from './Theme';
import * as Sentry from '@sentry/react-native';
import firebase from 'react-native-firebase';

Sentry.init({ 
    dsn: 'https://c40fb24f31b24cb59c74c1d2e207c110@sentry.io/2469971', 
    environment: __DEV__ ? "development" : "production"
});

const logger = createLogger();
const _middleware = [__DEV__ && logger].filter(Boolean);

const userPersistFilter = createFilter('user', ['profile', 'registrationCompleted']);
const cartPersistFilter = createFilter('cart', ['cart']);

const persistedReducer = persistReducer(
    {
        key: 'root',
        whitelist: ['user', 'cart'],
        transforms: [userPersistFilter, cartPersistFilter],
        storage: AsyncStorage,
    },
    rootReducer,
);

const store = createStore(
    persistedReducer,
    {},
    compose(applyMiddleware(..._middleware)),
);

const persistor = persistStore(store);

firebase.firestore().settings({ persistence: false });
firebase.analytics().setAnalyticsCollectionEnabled(true);

const App = () => {
	return (
		<Provider store={store}>
			<PersistGate loading={null} persistor={persistor}>
                <ThemeProvider theme={Theme}>
				    <AppContainer />
                </ThemeProvider>
			</PersistGate>
		</Provider>
	);
};

export default App;
