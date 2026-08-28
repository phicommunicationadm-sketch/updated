import React from 'react';
import { View, ScrollView, Alert } from 'react-native';
import AS from '../styles';
import {connect} from 'react-redux';
import firebase from 'react-native-firebase';
import { CART_FETCH_SUCCESS, PAYMENT_SUCCESS } from '../actions/types';
import Loading from '../components/common/Loading';
import CartItem from '../components/CartItem';
import OrderSummary from '../components/OrderSummary';
import { Button } from 'react-native-elements';
import OrderShipping from '../components/OrderShipping';
import SuccessOverlay from '../components/common/SuccessOverlay';
import Empty from '../components/common/Empty';

const CartView = ({navigation, dispatch, cart, user, profile}) => {
    const [fetching, setFetching] = React.useState(false);
    const [processing, setProcessing] = React.useState(false);
    const [success, setSuccess] = React.useState(false);
    const [error, setError] = React.useState(null);

    const fetchCart = () => {
        if(fetching) {return;}
        setFetching(true);
        const callable = firebase.functions('europe-west1').httpsCallable('cart');
        callable()
            .then(response => {
                dispatch({
                    type: CART_FETCH_SUCCESS,
                    payload: response.data
                });
                setFetching(false);
            })
            .catch(err => {
                __DEV__ ? console.error(err) : null;
                setFetching(false);
            });
    };

    React.useEffect(() => {
        fetchCart();
    }, []);

    const calcTotal = () => {
        let totalItems = 0;
        let totalShipping = 0;
        cart.forEach(k => {
            totalItems = totalItems + (k.variant.price * k.quantity);
            totalShipping = k.shipping !== null ? (totalShipping + k.shipping) : totalShipping;
        });

        return totalShipping + totalItems;
    };

    let requiresShppingAddress = false;
    if(cart.length > 0) {
        cart.forEach(k => {
            if(k.shipping !== null) {
                requiresShppingAddress = true;
                return false;
            }
        })
    }

    const db = firebase.firestore();
    const checkout = () => {
        if(processing) {return;}
        if(!profile.shippingAddress && requiresShppingAddress) {
            Alert.alert("Aucune adresse", "Veuillez spécifier une adresse de livraison avant de finaliser le paiement")
            return;
        }
        setProcessing(true);
        db.collection('mainOrders').add({
            items: cart.map(k => ({
                variant: k.variant,
                productId: k.productId,
                businessId: k.businessId,
                quantity: k.quantity,
                shipping: k.shipping,
                amount: parseFloat(k.variant.price * k.quantity) + (k.shipping !== null ? k.shipping : 0)
            })),
            shippingAddress: profile.shippingAddress,
            userId: firebase.auth().currentUser.uid,
            amount: calcTotal(),
            createdAt: firebase.firestore.Timestamp.now()
        }).then(ref => {
            setProcessing(false);
            setSuccess(true);
            dispatch({
                type: PAYMENT_SUCCESS
            });
        }).catch(err => {
            __DEV__ ? console.error(err) : null;
            setProcessing(false);
            setError(err);
        });
    }; 

    return user && (
        <View style={AS.container}>
            {fetching ? (
                <Loading />
            ) : (cart.length > 0 ? (
                <React.Fragment>
                    <ScrollView style={styles.container}>
                        <View style={styles.encard}>
                            {cart.map((item, key) => (
                                <CartItem 
                                    item={item} 
                                    key={key} 
                                    navigation={navigation} />
                            ))}
                        </View>
                        {requiresShppingAddress && (
                            <OrderShipping 
                                navigation={navigation} />
                        )}
                        <OrderSummary 
                            navigation={navigation} />
                    </ScrollView>
                    <View style={styles.checkoutWrapper}>
                        <Button 
                            loading={processing}
                            title="Payer maintenant"
                            {...AS.buttonProps}
                            onPress={checkout} />
                    </View>
                </React.Fragment>
            ) : (cart.length === 0 ? (
                <React.Fragment>
                    <Empty text="Votre panier est vide. Ajoutez des produits à votre panier et compléter votre achat ici" />
                </React.Fragment>
            ) : null))}
            {success && (
                <SuccessOverlay 
                    text="Paiement effectuée" 
                    onClose={() => {
                        setSuccess(false);
                        navigation.goBack();
                    }}
                    action={() => {
                        setSuccess(false);
                        navigation.goBack();
                    }} 
                    buttonTitle="Ok"/>
            )}
        </View>
    );
};

CartView.navigationOptions = {
    title: 'Panier',
    headerStyle: AS.header,
    headerTitleStyle: AS.headerTitleStyle,
    headerTintColor: 'white'
};

const mapStateToProps = state => {
    return {
        profile: state.user.profile,
        user: state.user.user,
        cart: state.cart.cart
    };
};

export default connect(mapStateToProps)(CartView);

const styles = {
    encard: {
        backgroundColor: 'white',
        paddingHorizontal: 20,
        paddingVertical: 15,
        marginBottom: 10,
        elevation: 1
    },
    container:{
        backgroundColor: AS.colors.grayLight,
        flex:1,
        flexGrow: 2,
    },
    checkoutWrapper: {
        padding: 10
    }
};