import React from 'react';
import {View, Text} from 'react-native';
import TouchableItem from './TouchableItem';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import AS from '../../styles';

const QuantityEditor = ({onPress, quantity, style}) => {
    return (
        <View style={[styles.optionValueStyle, style]}>
            <TouchableItem onPress={() => {
                quantity >= 2 ? onPress(-1) : null
            }}>
                <View style={styles.buttonStyle}>
                    <Icon name="minus" size={18} color={AS.colors.dark} />
                </View>
            </TouchableItem>
            <View>
                <Text style={styles.textStyle}>{quantity}</Text>
            </View>
            <TouchableItem onPress={() => onPress(1)}>
                <View style={styles.buttonStyle}>
                    <Icon name="plus" size={18} color={AS.colors.dark} />
                </View>
            </TouchableItem>
        </View>        
    );
};

export default QuantityEditor;

const styles = {
    optionValueStyle: {
        borderColor: AS.colors.gray,
        flexDirection: 'row', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginLeft: 15,
    },
    buttonStyle: {
        paddingHorizontal: 5,
        backgroundColor: AS.colors.grayLight,
        paddingVertical: 5,
        borderRadius: 20,
    },
    textStyle: {
        fontSize: 16,
        textAlign: 'center',
        fontFamily: AS.fonts.regular,
        color: AS.colors.regular,
        paddingHorizontal: 15
    }
};