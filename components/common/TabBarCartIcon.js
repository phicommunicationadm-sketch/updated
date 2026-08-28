import React from 'react';
import {View} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {connect} from 'react-redux';
import NotificationBadge from './NotificationBadge';

const TabBarCartIcon = ({tintColor, cart}) => {
    return (
        <View>
            <Icon name="cart-outline" size={24} color={tintColor} />
            {cart.length > 0 && (
                <NotificationBadge count={cart.length} />
            )}
        </View>
    );
}; 

const mapStateToProps = state => {
    return {
        cart: state.cart.cart
    };
};

export default connect(mapStateToProps)(TabBarCartIcon);