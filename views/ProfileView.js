import React from 'react';
import { View, Animated, ScrollView, Alert } from 'react-native';
import AS from '../styles';
import ProfileHeader from '../components/ProfileHeader';
import { ListItem } from 'react-native-elements';
import firebase from 'react-native-firebase';
import {connect} from 'react-redux';
import { SIGNOUT_SUCCESS } from '../actions/types';
import NotificationBadge from '../components/common/NotificationBadge';

const ProfileView = ({dispatch, user, navigation, notificationsCount}) => {
    const [animatedValue, setAnimatedValue] = React.useState(new Animated.Value(0));

    const logout = () => {
        firebase.auth().signOut()
            .then(() => {
                dispatch({
                    type: SIGNOUT_SUCCESS
                })
            })
            .catch(err => {
                __DEV__ ? console.error(err) : null;
            });
    };


    const confirmLogout = () => {
        Alert.alert(
            "Confimation", 
            "Êtes-vous sur de vouloir vous déconnecter?", 
            [
                {
                    text: "Annuler",
                    style: "cancel"
                },
                {
                    text: "Se déconnecter",
                    onPress: logout
                }
            ]
        );
    };

    React.useEffect(() => {
        if(!user) {
            navigation.navigate('Auth');
        }
    }, [user]);

    const list_a = [
        {
            title: 'Mes favoris',
            icon: 'heart-outline',
            action: () => navigation.navigate('Favorites')
        },
        {
            title: 'Notificactions',
            icon: 'bell-outline',
            action: () => navigation.navigate('Notifications'),
            right: (
                <View style={{marginRight: 10}}>
                    <NotificationBadge count={notificationsCount} />
                </View> 
            )
        },
        {
            title: 'Mon compte',
            icon: 'account-circle-outline',
            action: () => navigation.navigate('Account')
        },
        {
            title: 'Historique commandes',
            icon: 'history',
            action: () => navigation.navigate('Orders')
        },
        {
            title: 'Nous contacter',
            icon: 'message-outline',
            action: () => navigation.navigate('Contact')
        },
        /*{
            title: 'À propos de nous',
            icon: 'information-outline',
            action: () => null
        },*/
    ];

    const list_b = [
        {
            title: 'Se déconnecter',
            action: () => confirmLogout()
        },
        {
            title: 'Supprimer mon compte',
            action: () => null
        },
    ];

    return user && (
        <View style={AS.container}>
            <ProfileHeader animatedValue={animatedValue}  />
            <ScrollView 
                style={styles.container}
                onScroll={Animated.event([{nativeEvent: {contentOffset: {y: animatedValue}}}])}
                contentContainerStyle={{paddingTop: 200, paddingBottom: 15}}>
                <View style={styles.encard}>
                    {list_a.map((item, i) => (
                        <ListItem
                            key={`LA-${i}`}
                            title={item.title}
                            leftIcon={{ name: item.icon, type: 'material-community' }}
                            titleStyle={AS.regular}
                            bottomDivider
                            chevron
                            onPress={item.action}
                            rightElement={
                                item.right ? item.right : null
                            }
                        />
                    ))}
                </View>
                <View style={styles.encard}>
                    {list_b.map((item, i) => (
                        <ListItem
                            key={`LB-${i}`}
                            title={item.title}
                            titleStyle={AS.regular}
                            bottomDivider
                            chevron
                            onPress={item.action}
                        />
                    ))}
                </View>
            </ScrollView>
        </View>
    );
};

ProfileView.navigationOptions = {
    header: null
};

const mapStateToProps = state => {
    return {
        user: state.user.user,
        notificationsCount: state.user.notificationsCount
    };
};

export default connect(mapStateToProps)(ProfileView);

const styles = {
    container: {
        flex:1,
        backgroundColor: AS.colors.grayLight
    },
    encard: {
        backgroundColor: 'white',
        marginHorizontal: 20,
        marginTop: 20,
        borderRadius: 5,
        overflow: 'hidden',
        elevation: 1
    }
};