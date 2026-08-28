import React from 'react';
import { View, Text } from 'react-native';
import AS from '../styles';
import QuantityEditor from './common/QuantityEditor';

export default function ProductQuantity({quantity, product, onPress}) {
    return (
        <View style={styles.productDetailsContainerStyle}>
            <Text style={styles.titleStyle}>Quantity</Text>
            <QuantityEditor 
                quantity={quantity} 
                onPress={onPress} />
        </View>
    );
};

const styles = {
    productDetailsContainerStyle: {
        marginBottom: 0,
        ...AS.flexRowBetween,
        paddingTop: 10,
        borderTopWidth: 1,
        borderTopColor: AS.colors.grayLight,
    },
    titleStyle: {
        fontFamily: AS.fonts.bold,
        fontSize: 15,
        color: AS.colors.dark
    }
};
