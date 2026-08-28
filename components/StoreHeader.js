import React from 'react';
import {Animated, View, Text} from 'react-native';
import AvatarComponent from './common/Avatar';
import AS from '../styles';

const HEADER_HEIGHT = 200;

export default function StoreHeader({business, children, animatedValue}) {

    const offsetAnim = new Animated.Value(0);
    const clampedScroll = Animated.diffClamp(
            Animated.add(
                animatedValue.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, 1],
                    extrapolateLeft: 'clamp',
                }),
                offsetAnim,
            ),
            0,
            HEADER_HEIGHT,
        )

    const animatedStyles = {
        transform: [{
            translateY: clampedScroll.interpolate({
                inputRange: [0, HEADER_HEIGHT],
                outputRange: [0, -HEADER_HEIGHT],
                useNativeDriver: true
            })
        }],
    };

    const opacity = clampedScroll.interpolate({
        inputRange: [0, HEADER_HEIGHT],
        outputRange: [1, 0],
        useNativeDriver: true    
    });

    return (
        <Animated.View style={[styles.header, animatedStyles]}>
            <Animated.View style={[styles.wrapper, {opacity}]}>
                <View>
                    <AvatarComponent 
                        url={business.logo} 
                        title={business.businessName[0]}
                        size={100} />
                    <Text style={styles.title}>{business.businessName}</Text>
                </View>
            </Animated.View>
            {children}
        </Animated.View>
    );
}

const styles = {
    wrapper: {
        ...AS.centered,
        paddingBottom: 15,
    },
    title: {
        ...AS.title,
        fontSize: 20,
        textAlign: 'center',
        marginTop: 10,
    },
    header: {
        elevation: 2, 
        backgroundColor: 'white', 
        position: 'absolute', 
        top: 0,
        left: 0, 
        right: 0,
        zIndex: 100
    }
};