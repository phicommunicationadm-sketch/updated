import React from 'react';
import {View, Animated} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { connect } from 'react-redux';
import TouchableItem from './TouchableItem';
import NotificationBadge from './NotificationBadge';

const CartIcon = ({navigation, color, cart}) => {
    const AnimatedIcon = Animated.createAnimatedComponent(Icon);
    return (
        <TouchableItem onPress={() => navigation.navigate('Cart')}>
            <View style={styles.wrapper}>
                <AnimatedIcon name="cart-outline" style={{color}} size={26} />
                {cart.length > 0 && (
                    <NotificationBadge count={cart.length} style={{top: 8, right: 8}} />
                )}
            </View>
        </TouchableItem>
    );
};

const mapStateToProps = state => {
    return {
        cart: state.cart.cart
    }
};

export default connect(mapStateToProps)(CartIcon);

const styles = {
    wrapper: {
        width: 56, 
        height: 56, 
        alignItems: 'center', 
        justifyContent: 'center', 
    }
};