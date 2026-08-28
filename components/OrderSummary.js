import React from 'react';
import {connect} from 'react-redux';
import { View, Text } from 'react-native';
import { Divider } from 'react-native-elements';
import AS from '../styles';
import { moneyFormat } from '../helpers';

const TAX_RATE = 0.19;

function OrderSummary({cart, navigation}) {
    let totalItems = 0;
    let totalShipping = 0;
    cart.forEach(k => {
        totalItems = totalItems + k.variant.price;
        totalShipping = k.shipping !== null ? (totalShipping + k.shipping) : totalShipping;
    });

    const totalTax = totalItems * TAX_RATE;
    const total = totalItems + totalShipping;

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Résumé de la commande</Text>
            <Divider />
            <View style={styles.row}>
                <Text style={AS.regular}>Sous-total</Text>
                <Text style={styles.price}>{`DA ${moneyFormat(totalItems)}`}</Text>
            </View>
            <View style={styles.row}>
                <Text style={AS.regular}>Livraison</Text>
                <Text style={styles.price}>{`DA ${moneyFormat(totalShipping)}`}</Text>
            </View>
            <View style={styles.row}>
                <Text style={AS.regular}>Total</Text>
                <Text style={styles.price}>{`DA ${moneyFormat(total)}`}</Text>
            </View>
        </View>
    );
    /**
     *             <View style={styles.row}>
                <Text style={AS.regular}>{`Taxe (${TAX_RATE * 100})`}</Text>
                <Text style={styles.price}>{`DA ${moneyFormat(totalTax)}`}</Text>
            </View>
     */
}

const mapStateToProps = state => {
    return {
        cart: state.cart.cart
    }
};

export default connect(mapStateToProps)(OrderSummary);

const styles = {
    container: {
        backgroundColor: 'white',
        padding: 15,
    },
    title: {
        fontFamily: AS.fonts.bold,
        color: AS.colors.dark,
        fontSize: 14,
        lineHeight: 17,
        paddingBottom: 10,
    },
    row: {
        ...AS.flexRowBetween,
        marginVertical: 7,
    },
    price: {
        ...AS.regular
    }
};