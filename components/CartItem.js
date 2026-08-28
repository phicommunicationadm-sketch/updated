import React from 'react';
import {connect} from 'react-redux';
import { View, Image, Text } from 'react-native';
import TouchableItem from './common/TouchableItem';
import AS from '../styles';
import { getThumb, moneyFormat } from '../helpers';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { CART_DEL_ITEM } from '../actions/types';
import firebase from 'react-native-firebase';

const IMAGE_WIDTH = 90;
const IMAGE_HEIGHT = 90;

const REQUIRES_SHIPPING = ['UsMelCspyiMNUfSzKJ4z', 'rHSKScPPC1OScayolUh1'];

function CartItem({item, navigation, dispatch}) {
    const [quantiyEditVisible, setQuantiyEditVisible] = React.useState(false);
    const [deleting, setDeleting] = React.useState(false);

    const db = firebase.firestore();

    const remove = () => {
        if(deleting) {return;}
        setDeleting(true);
        db.doc(`carts/${item.id}`).delete()
            .then(() => {
                dispatch({
                    type: CART_DEL_ITEM,
                    payload: item.id
                });
                setDeleting(false);
            })
            .catch(err => {
                __DEV__ ? console.error(err) : null; 
                setDeleting(false);
            }); 
    };

    return (
        <View style={styles.listItemContainerStyle}>
            <View style={styles.imageWrapper}>
                <TouchableItem onPress={() => navigation.navigate('Product', {id: item.productId, placeholder: item.product.featuredImage})}>
                    <Image source={{uri: getThumb(item.product.featuredImage, 250)}} style={styles.image} />
                </TouchableItem>
            </View>
            <View style={styles.itemTextWrapper}>
                <Text style={styles.title} numberOfLines={2} ellipsizeMode="tail">{item.product.title}</Text>
                <View style={AS.flexRowBetween}>
                    <Text style={styles.variantTitle}>{item.variant.title}</Text>
                    <Text style={styles.variantTitle}>{`DA ${moneyFormat(item.variant.price)}`}</Text>
                </View>
                <View style={AS.flexRowBetween}>
                    <View style={AS.flexRowStart}>
                        <Text style={styles.variantTitle}>Quantité</Text>
                    </View>
                    <Text style={styles.variantTitle}>{item.quantity}</Text>
                </View>
                <View style={AS.flexRowBetween}>
                    <Text style={styles.variantTitle}>Livraison</Text>
                    {(item.shipping !== null && item.shipping !== undefined) ? (
                        <Text style={styles.variantTitle}>{item.shipping === 0 ? 'Gratuite' : `DA ${moneyFormat(item.shipping)}`}</Text>
                    ) : (item.shippingAvailable === false ? (
                        <Text style={styles.variantTitle}>À récupérer sur place</Text>
                    ) : (
                        <Text style={styles.variantTitle}>NA</Text>
                    ))}
                </View>
            </View>
            <TouchableItem onPress={remove}>
                <View style={styles.remove}>
                    <Icon name="close" size={18} color={AS.colors.regular} />
                </View>
            </TouchableItem>
        </View>
    );
}

export default connect()(CartItem);

const styles = {
    listItemContainerStyle: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'flex-start',
        backgroundColor: 'white',
        paddingVertical: 10,
    },
    itemTextWrapper: {
        flex: 2,
        paddingLeft: 5,
        paddingRight: 0,
        paddingTop: 5,
    },
    title: {
        fontFamily: AS.fonts.bold,
        fontSize: 14,
        lineHeight: 17,
        color: AS.colors.dark
    },
    variantTitle: {
        ...AS.regular,
        marginTop: 0,
        fontSize: 15
    },
    image: {
        width: IMAGE_WIDTH, 
        height: IMAGE_HEIGHT, 
        borderRadius: 5
    },
    imageWrapper: {
        marginRight: 10,
        width: IMAGE_WIDTH, 
        height: IMAGE_HEIGHT, 
        borderRadius: 5,      
    },
    timerWrapper: {
        position: 'absolute',
        bottom: -1,
        left: 0,
        right: 0,
        backgroundColor: AS.colors.dark,
        paddingVertical: 7,
        paddingLeft: 3,
        ...AS.centered,
        borderBottomLeftRadius: 5,
        borderBottomRightRadius: 5
    },
    shippingWrapper: {
        ...AS.flexRowBetween,
    },
    edit: {
        fontFamily: AS.fonts.regular,
        fontSize: 15,
        color: AS.colors.link,
        marginLeft: 10,
        textDecorationLine: 'underline',
        marginTop: 5,
    },
    itemWrapperStyle: {
        paddingVertical: 13,
        paddingHorizontal: 20,
        ...AS.flexRowBetween
    },
    remove: {
        position:'absolute', 
        top: 0, 
        left: IMAGE_WIDTH - 15, 
        width: 25, 
        height: 25, 
        borderRadius: 13, 
        backgroundColor: AS.colors.border, 
        elevation: 2, 
        ...AS.centered
    },
    overlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(255, 255, 255, 0.7)'
    }
};