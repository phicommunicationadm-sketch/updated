import React from 'react';
import { View, Text } from 'react-native';
import AS from '../styles';

const ProductDescription = ({product}) => {
    return (
        <View style={styles.encard}>
            <Text style={styles.title}>Description</Text>
            <Text style={AS.regular}>{product.description}</Text>
        </View>
    )
};

export default ProductDescription;

const styles = {
    encard: {
        backgroundColor: 'white',
        paddingHorizontal: 20,
        paddingVertical: 15,
        marginBottom: 10,
        elevation: 1
    },
    title: {
        fontFamily: AS.fonts.bold,
        color: AS.colors.dark,
        fontSize: 15, 
        marginBottom: 10,
    },
};