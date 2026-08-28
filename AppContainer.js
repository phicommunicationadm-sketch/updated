import React, {PureComponent} from 'react';
import MainNavigator from './MainNavigator';
import firebase from 'react-native-firebase';
import {Platform} from 'react-native';
import {connect } from 'react-redux';
import { AUTH_STATE_CHANGED, PROFILE_INFO_CHANGED, APP_CONFIG_FETCHED } from './actions/types';
import FCMHandler from './components/FCMHandler';
import NotificationsCount from './components/NotificationsCount';
import UserUpdates from './components/UserUpdates';
import AppVersionManager from './components/AppVersionManager';
import Orientation from 'react-native-orientation-locker';
import * as Sentry from "@sentry/react-native";

__DEV__ && firebase.config().enableDeveloperMode();
__DEV__ ? console.disableYellowBox = true : null;

__DEV__ && firebase.firestore.setLogLevel('debug');

class AppContainer extends PureComponent {

    state = {
        ready: false,
        configReady: Platform.OS === 'android'
    };
    
    constructor() {
        super();
        this.onAuthStateChanged = this.onAuthStateChanged.bind(this);
        this.db = firebase.firestore();
        this.checkConfig = this.checkConfig.bind(this);
    }

    componentDidMount() {
        this.unsubscribe = firebase.auth().onAuthStateChanged(this.onAuthStateChanged);

        this.checkConfig().catch(err => {
            if(Platform.OS === 'ios') {
                this.setState({
                    configReady: true
                });
            }
            __DEV__ ? console.log(err) : Sentry.captureException(err);
        });

        // lock orientation
        // to portrait
        Orientation.lockToPortrait();

        // subscribe to all_devices topic
        firebase.messaging().subscribeToTopic('all_devices');
        __DEV__ && firebase.messaging().subscribeToTopic('test');
    }

    checkConfig() {
        const {dispatch} = this.props;
        return new Promise((resolve, reject) => {
            const ti = setTimeout(() => reject("timed out"), 5000);  
            firebase.config().fetch(0)
                .then(() => {
                    return firebase.config().activateFetched();
                })
                .then(activated => {
                    if(!activated) {
                        // already fetched
                    }
                    return firebase.config().getValues(["fb_auth_allowed"]);
                })
                .then(snapshot => {
                    clearTimeout(ti);
                    dispatch({
                        type: APP_CONFIG_FETCHED,
                        payload: snapshot
                    });
                    resolve(true);
                })
                .catch(err => {
                    clearTimeout(ti);
                    reject(err);
                });
        });
    }

    componentWillUnmount() {
        if (this.unsubscribe) {
            this.unsubscribe();
        }
        if(this.listener) {
            this.listener();
        }
    }

    onAuthStateChanged(user) {
        const {dispatch} = this.props;

        dispatch({
            type: AUTH_STATE_CHANGED,
            payload: user
        });

        // set user context
        firebase.analytics().setUserId(user ? user.uid : null);

        // Sentry context
        Sentry.setUser(user ? user.uid : null);

        this.setState({
            ready: true,
        });
    }

    componentDidUpdate(prevProps) {
        const {configFetched} = this.props;
        if(configFetched && Platform.OS === 'ios') {
            this.setState({
                configReady: true
            });
        }
    }

    render() {
        const {ready, configReady} = this.state;
        return ready && configReady && (
            <React.Fragment>
                <MainNavigator />
                <FCMHandler />
                <NotificationsCount />
                <UserUpdates />
                <AppVersionManager />
            </React.Fragment>
        );
    }
}

const mapStateToProps = state => {
    return {
        user: state.user.user,
        registrationCompleted: state.user.registrationCompleted,
        configFetched: state.app.configFetched,
    };
};

export default connect(mapStateToProps)(AppContainer);