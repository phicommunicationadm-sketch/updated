import React from 'react';
import {Text, View} from 'react-native';
import TouchableItem from './TouchableItem';
import AS from '../../styles';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const RestrictedInput = ({label, onPress, placeholder, style}) => {
    const isEmpty = (label === "" || !label);
    return (
        <TouchableItem onPress={onPress}>
            <View style={[styles.container, style]}>
                <Text style={[styles.label, isEmpty ? {color: AS.colors.gray} : {}]} numberOfLines={1} ellipsizeMode="tail">{isEmpty ? placeholder : label}</Text>
                <Icon name="menu-down" size={18} color={AS.colors.regular} style={styles.icon} />
            </View>
        </TouchableItem>
    );
};

export default RestrictedInput;

const styles = {
    container: {
        backgroundColor: AS.colors.grayLight,
        borderRadius: 3,
        paddingLeft: 10,
        paddingVertical: 13,
        paddingRight: 30,
    },
    label: {
        fontFamily: AS.fonts.regular,
        fontSize: 16,
        color: AS.colors.regular,
    },
    icon: {
        position: 'absolute',
        right: 10,
        top: 15
    }
};