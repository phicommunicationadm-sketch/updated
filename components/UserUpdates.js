import React from 'react';
import {connect} from 'react-redux';
import firebase from 'react-native-firebase';
import { PROFILE_INFO_CHANGED } from '../actions/types';

function UserUpdates({dispatch, user}) {

    const db = firebase.firestore();

    let listener;

    const listen = () => {
        listener = db.doc(`users/${user.uid}`)
            .onSnapshot(snap => {
                dispatch({
                    type: PROFILE_INFO_CHANGED,
                    payload: snap.data()
                });
            });
    };

    React.useEffect(() => {
        if(user) {
            listen();
        }
        return () => listener ? listener() : null;
    }, []);

    React.useEffect(() => {
        if(!user && listener) {
            listener();
            listener = null;
        } else if(user && !listener) {
            listen();
        }
    }, [user]);

    return null;
}

const mapStateToProps = state => {
    return {
        user: state.user.user
    }
};

export default connect(mapStateToProps)(UserUpdates);