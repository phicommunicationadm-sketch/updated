import React from 'react';
import {View} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {connect} from 'react-redux';
import NotificationBadge from './common/NotificationBadge';

const TabBarProfileIcon = ({tintColor, notificationsCount}) => {
    return (
        <View>
            <Icon name="account-outline" size={24} color={tintColor} />
            {notificationsCount > 0 && (
                <NotificationBadge count={notificationsCount} />
            )}
        </View>
    );
}; 

const mapStateToProps = state => {
    return {
        notificationsCount: state.user.notificationsCount
    };
};

export default connect(mapStateToProps)(TabBarProfileIcon);