import React from 'react';
import firebase from 'react-native-firebase';
import { View, FlatList, Text } from 'react-native';
import AS from '../styles';
import Loading from '../components/common/Loading';
import Empty from '../components/common/Empty';
import { ListItem } from 'react-native-elements';
import { NOTIFICATIONS_COUNT_CHANGED } from '../actions/types';
import moment from 'moment';
import 'moment/locale/fr';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {connect } from 'react-redux';

function NotificationsView({navigation, dispatch}) {
    const [fetching, setFetching] = React.useState(true);
    const [notifications, setNotifications] = React.useState([]);
    const [lastPage, setLastPage] = React.useState(false);
    const [updated, setUpdated] = React.useState([]);

    const db = firebase.firestore();

    const fetchNotifications = (last = null) => {
        db.collection('notifications').where('userId', '==', firebase.auth().currentUser.uid)
            .orderBy('createdAt', 'desc')
            .limit(10)
            .get()
            .then(snap => {
                if(snap.size > 0) {
                    setNotifications(
                        snap.docs.map(k => ({id: k.id, ...k.data()}))
                    );
                }
                if(snap.size < 10) {
                    setLastPage(true);
                }
                setFetching(false);
            }).catch(err => {
                __DEV__ ? console.error(err) : null;
                setFetching(false);
            });
    };

    React.useEffect(() => {
        fetchNotifications();
    }, []);

    React.useEffect(() => {
        const _new = notifications.filter(k => k.status === "new").filter(k => !updated.includes(k.id)).map(k => k.id);
        if(_new.length > 0) {
            setSeen(_new);
        }
    }, [notifications]);

    const setSeen = (ids) => {
        const batch = db.batch();
        ids.map(k => {
            const ref = db.collection('notifications').doc(k);
            batch.update(ref, {status: "seen"});
        });
        batch.commit()
            .then(() => {
                setUpdated(updated => [...updated, ids]);
                dispatch({
                    type: NOTIFICATIONS_COUNT_CHANGED,
                    payload: 0
                });
            })
            .catch(err => {
                __DEV__ && console.log(err);
            });
    };

    const renderItem = ({item, index}) => {
        return (
            <ListItem 
                title={item.title}
                subtitle={(
                    <React.Fragment>
                        <Text style={styles.subtitle}>{item.body}</Text>
                        <View style={AS.flexRowStart}>
                            <Icon name="clock-outline" size={15} color={AS.colors.gray} />
                            <Text style={styles.date}>{moment(new Date(item.createdAt.seconds*1000)).fromNow()}</Text>
                        </View>
                    </React.Fragment>
                )}
                titleStyle={AS.regular}
                containerStyle={{backgroundColor: 'white'}}
                onPress={() => null}
                bottomDivider />
        );
    };

    return (
        <View style={styles.container}>
            {fetching ? (
                <Loading />
            ) : (notifications.length > 0 ? (
                <FlatList 
                    data={notifications}
                    renderItem={renderItem} />
            ) : (
                <Empty 
                    text="Aucune nouvelle notification pour le moment" />
            ))}
        </View>
    );
}

NotificationsView.navigationOptions = {
    title: 'Notifications',
    headerStyle: AS.header,
    headerTitleStyle: AS.headerTitleStyle,
    headerTintColor: 'white'
};

export default connect()(NotificationsView);

const styles = {
    subtitle: {
        ...AS.regular,
        color: AS.colors.grayDark,
        marginBottom: 5
    },
    container: {
        flex: 1,
        backgroundColor: AS.colors.grayLight
    },
    date: {
        ...AS.regular,
        color: AS.colors.gray,
        marginLeft: 10
    }
};