import React, { PureComponent } from 'react';
import firebase from 'react-native-firebase';
import {connect} from 'react-redux'; 
import { DEVICE_TOKEN_CHANGED } from '../actions/types';
import * as Sentry from "@sentry/react-native";
import NavigationService from '../NavigationService';

class FCMHandler extends PureComponent {

    constructor() {
        super();
        this.db = firebase.firestore();
        this.showLocalNotification = this.showLocalNotification.bind(this);
        this._handleNotificationPress = this._handleNotificationPress.bind(this);
    }

    async getToken() {
        const {deviceToken, dispatch, user} = this.props;
        if(!deviceToken) {
            fcmToken = await firebase.messaging().getToken();
            if(user) {
                this.db.collection('users').doc(firebase.auth().currentUser.uid)
                    .update({
                        deviceToken: fcmToken
                    })
                    .catch(err => {
                        __DEV__ ? console.log(err) : Sentry.captureException(err);
                    });
            }
            dispatch({
                type: DEVICE_TOKEN_CHANGED,
                payload: fcmToken
            });
        }
    }

    async checkPermission() {
        const enabled = await firebase.messaging().hasPermission();
        if (enabled) {
            this.getToken();
        } else {
            this.requestPermission();
        }
    }

    async requestPermission() {
        try {
            await firebase.messaging().requestPermission();
            this.getToken();
        } catch (error) {
            __DEV__ & console.log(error);
        }
    }

    async createNotificationListeners() {
        firebase.notifications().onNotification(notification => {
            notification.android.setChannelId('main').setSound('default');
            this.showLocalNotification(notification, true);
        });
    }

    showLocalNotification(notifiactionData, foreground = true) {
        const notification = new firebase.notifications.Notification({
                show_in_foreground: foreground,
            })
            .setNotificationId(notifiactionData.notificationId)
            .setTitle(notifiactionData.title)
            .setSubtitle(notifiactionData.subtitle)
            .setBody(notifiactionData.body)
            .setSound("default")
            .setData({
                ...notifiactionData.data
            });
        Platform.OS === 'android' ? 
            notification.android.setChannelId('main') 
                        .android.setPriority(firebase.notifications.Android.Priority.High)
                        .android.setSmallIcon('ic_push')
            : null;

        if(Platform.OS === 'android' && notifiactionData.data.image){
            notification.android.setLargeIcon(notifiactionData.data.image);
            notification.android.setBigPicture(notifiactionData.data.image);
        }

        firebase.notifications()
            .displayNotification(notification)
            .catch(err => __DEV__ & console.log(err));
    }

    componentDidMount() {
        const {user} = this.props;
        const channel = new firebase.notifications.Android.Channel('main', 'main channel', firebase.notifications.Android.Importance.Max)
        firebase.notifications().android.createChannel(channel);
        this.checkPermission();
        this.createNotificationListeners();
        this.onTokenRefreshListener = firebase.messaging().onTokenRefresh(fcmToken => {
            if(user) {
                this.db.collection('users').doc(firebase.auth().currentUser.uid)
                    .update({
                        deviceToken: fcmToken
                    })
                    .catch(err => {
                        __DEV__ ? console.log(err) : Sentry.captureException(err);
                    });
            }
        });

        // inital notification
        firebase.notifications().getInitialNotification()
            .then(initialNotification => {
                if (initialNotification) {
                    this._handleNotificationPress(initialNotification);
                }
            }).catch(err => {
                __DEV__ && console.log(err);
            });

        // on notification press
        this.notificationOpenedListener = firebase.notifications().onNotificationOpened(notificationOpen => this._handleNotificationPress(notificationOpen));
    }

    _handleNotificationPress(notificationOpen) {
        const {data} = notificationOpen.notification;
        if(data && data.navigation) {
            if(data.navigation === 'Product') {}
        }
        // clear notification
        notificationOpen.notification._notificationId ? 
            firebase.notifications().removeDeliveredNotification(notificationOpen.notification.notificationId) : null;
    }

    componentWillUnmount() {
        this.onTokenRefreshListener();
        this.notificationOpenedListener();
    }

    render() {
        return null;
    }
};

const mapStateToProps = state => {
    return {
        user: state.user.user,
        deviceToken: state.user.deviceToken
    };
};

export default connect(mapStateToProps)(FCMHandler);