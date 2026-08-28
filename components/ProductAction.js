import React from 'react';
import { View, Text } from 'react-native';
import AS from '../styles';
import { moneyFormat } from '../helpers';
import { Button } from 'react-native-elements';
import { TRAVEL, HEALTH_BEAUTY, LOISIRS, MARKET } from '../Const';

function ProductAction({product, price, onATCPress, processing}) {
    let buttonText;
    switch(product.category) {
        case TRAVEL:
            buttonText = 'Réserver maintenant';
            break;
        case HEALTH_BEAUTY:
            buttonText = 'Réserver maintenant';
            break;
        case LOISIRS:
            buttonText = 'Réserver maintenant';
            break;
        default:
            buttonText = 'Ajouter au panier';
            break;
    };

    return product.category !== MARKET && (
        <View style={styles.container}>
            <View style={styles.col}>
                <Text style={styles.price}>{price ? `DA ${moneyFormat(price)}` : ''}</Text>
            </View>
            <View style={styles.col}>
                <Button 
                    onPress={onATCPress} 
                    loading={processing} 
                    title={buttonText} 
                    {...AS.buttonProps} />
            </View>
        </View>
    );
}

export default ProductAction;

const styles = {
    container: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: 'white',
        flexDirection: 'row',
        justifyContent: 'flex-start',
        alignItems: 'center',
        elevation: 20,
        borderTopColor: '#eee',
        borderTopWidth: 1,
        shadowColor: 'black',
		shadowOffset: {
			height: -1
		},
		shadowRadius: 1,
        shadowOpacity: 0.07,
        padding: 10
    },
    col: {
        flex:1
    },
    price: {
        fontFamily: AS.fonts.bold,
        color: AS.colors.primary,
        fontSize: 22,
        textAlign: 'center'
    }
};