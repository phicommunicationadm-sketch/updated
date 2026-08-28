import React from 'react';
import {View, Text} from 'react-native';
import AS from '../../styles';

const NotificationBadge = ({count, style}) => {
    return count > 0 && (
        <View style={[styles.container, style]}>
            <Text style={styles.text}>{count}</Text>
        </View>
    );
};

export default NotificationBadge;

const styles = {
    container: {
        backgroundColor: AS.colors.red,
        borderRadius: 22,
        position: 'absolute',
        right: -6,
        top: -6,
        elevation: 1
    },
    text: {
        fontFamily: AS.fonts.regular,
        fontSize: 13,
        color: "white",
        paddingHorizontal: 6,
    }
};