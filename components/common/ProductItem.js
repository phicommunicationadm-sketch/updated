import React from 'react';
import { View, Image, Text } from 'react-native';
import {getThumb, moneyFormat} from '../../helpers';
import AS from '../../styles';
import TouchableItem from './TouchableItem';

export default function ProductItem({navigation, product, size}) {
    return (
        <TouchableItem onPress={() => navigation.push('Product', {id: product.id, placeholder: product.featuredImage})}>
            <View style={[styles.container, {width: size || 200, maxWidth: size || 200}]}>
                <View style={[styles.imageWrapper, {height: size || 200}]}>
                    <Image 
                        source={{uri: getThumb(product.featuredImage, 250)}} 
                        style={[styles.image, {height: size || 200, width: size}]} 
                        resizeMode="cover" />
                </View>
                <View style={styles.textWrapper}>
                    <Text style={styles.title}>{product.title}</Text>
                    {product.price && !product.priceRange && (
                        <Text style={styles.price}>{`DA ${moneyFormat(product.price)}`}</Text>
                    )}
                    {product.priceRange && (
                        <Text style={styles.price}>{`DA ${moneyFormat(product.priceRange.min)}`}</Text>
                    )}
                </View>
            </View>
        </TouchableItem>
    );
};

const styles = {
    container: {
        paddingTop: 15,
        flex: 1,
        marginLeft: 13
    },
    imageWrapper: {
        borderRadius: 5,
        backgroundColor: AS.colors.grayLight
    },
    image: {
        borderRadius: 5
    },
    textWrapper: {
        paddingTop: 5,
    },
    title: {
        fontSize: 14,
        fontFamily: AS.fonts.regular,
        color: AS.colors.regular
    },
    price: {
        fontSize: 13,
        marginTop: 4,
        color: AS.colors.primary,
        fontFamily: AS.fonts.bold,
    }
};