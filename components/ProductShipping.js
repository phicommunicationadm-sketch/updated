import React from 'react';
import { View, Text, Dimensions } from "react-native";
import { Divider } from "react-native-elements";
import { moneyFormat } from "../helpers";
import AS from '../styles';
import TouchableItem from './common/TouchableItem';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const VOYAGES_CATEGORY_ID = 'VBY2zqMinIooRjQlBB2C';
const REQUIRES_SHIPPING = ['UsMelCspyiMNUfSzKJ4z', 'rHSKScPPC1OScayolUh1'];

export default function ProductShipping({product, quantity = 1, navigation}) {

    let shippingTotal = 0;

    if(product.shippingAvailable) {
        shippingTotal = product.freeShipping ? 0 
                            : (product.shippingRule === 'per_item' ? (parseFloat(product.shippingPrice) * quantity) : parseFloat(product.shippingPrice));
    }

    return REQUIRES_SHIPPING.includes(product.category) && (
        <View style={styles.encard}>
            <Text style={styles.title}>Livraison</Text>
            <Divider />
            {product.shippingAvailable ? (
                <View style={styles.shipping}>
                    <Text style={styles.info}>{`Délais entre ${product.shippingRange[0]} et ${product.shippingRange[1]} jours`}</Text>
                    <Text style={styles.price}>{product.freeShipping ? 'Gratuite' : `DA ${moneyFormat(shippingTotal)}`}</Text>
                </View>
            ) : (
                <View style={styles.shipping}>
                    <View>
                        <Text style={[styles.info, {maxWidth: Dimensions.get('window').width - 20}]}>Le produit doit être récupéré à l'adresse suivante</Text>
                        <TouchableItem onPress={() => navigation.navigate('Location', {placeId: product.storeAddress.placeId})}>
                            <Text style={[styles.address, {maxWidth: Dimensions.get('window').width - 60}]}>{product.storeAddress.name}</Text>
                        </TouchableItem>
                    </View>
                </View>
            )}
        </View>
    );
}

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
        marginBottom: 5,
    },
    shipping: {
        ...AS.flexRowBetween,
        marginTop: 15
    },
    info: {
        ...AS.regular,
    },
    price: {
        fontFamily: AS.fonts.bold,
        color: AS.colors.primary,
        fontSize: 15,
        marginTop: 5
    },
    address: {
        ...AS.regular,
        color: AS.colors.link
    },
    button: {
        backgroundColor: AS.colors.primary,
        borderRadius: 30,
        width: 40,
        height: 40,
        marginRight: 15,
        ...AS.centered
    }
};