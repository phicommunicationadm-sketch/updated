import React, {useEffect} from 'react';
import {connect} from 'react-redux';
import firebase, { notifications } from 'react-native-firebase';
import { NOTIFICATIONS_COUNT_CHANGED } from '../actions/types';
import * as Sentry from "@sentry/react-native"; 

const NotificationsCount = ({user, dispatch}) => {
    if(!user) {
        return null;
    }
    const db = firebase.firestore();
    const fetch = () => {
        db.collection('notifications')
            .where('userId', '==', firebase.auth().currentUser.uid)
            .where('status', '==', "new")
            .get()
            .then(snap => {
                dispatch({
                    type: NOTIFICATIONS_COUNT_CHANGED,
                    payload: snap.size
                });
            })
            .catch(err => {
                __DEV__ ? console.log(err) : Sentry.captureException(err);
            })
    };

    React.useEffect(() => {
        fetch();
    }, []);

    useEffect(() => {
        if(user) {
            fetch();
        }
    }, [user]);

    return null;
};

const mapStateToProps = (state) => {
    return {
        user: state.user.user
    };
};

export default connect(mapStateToProps)(NotificationsCount);