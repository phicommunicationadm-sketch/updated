import React, {PureComponent} from 'react';
import { View, ScrollView , Animated, SafeAreaView, Alert} from 'react-native';
import firebase from 'react-native-firebase';
import AS from '../styles';
import ProductImages from '../components/ProductImages';
import Loading from '../components/common/Loading';
import ProductHeader from '../components/ProductHeader';
import ProductDescription from '../components/ProductDescription';
import ProductOptions from '../components/ProductOptions';
import ProductAction from '../components/ProductAction';
import ProductQuantity from '../components/ProductQuantity';
import {connect} from 'react-redux';
import { ADD_TO_CART } from '../actions/types';
import SuccessOverlay from '../components/common/SuccessOverlay';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import CartIcon from '../components/common/CartIcon';
import TouchableItem from '../components/common/TouchableItem';
import ProductShipping from '../components/ProductShipping';
import ProductStore from '../components/ProductStore';
import { TRAVEL, LOISIRS, HEALTH_BEAUTY } from '../Const';
import ProductRelated from '../components/ProductRelated';
import Error from '../components/common/Error';
import Empty from '../components/common/Empty';

const HEADER_HEIGHT = 60;

class ProductView extends PureComponent {

    static navigationOptions = ({navigation}) => { 
        const {params} = navigation.state;
        const AnimatedIcon = Animated.createAnimatedComponent(Icon);
        const leftIconSize = Platform.OS === 'ios' ? 36 : 26;
        const leftIcon = Platform.OS === 'ios' ? "chevron-left" : "arrow-left";
        return ({
            title: '',
            tabBarVisible: false,
            headerBackTitle: 'Retour',
            header: (
                <View style={styles.header}>
                    <SafeAreaView style={AS.container}>
                        <Animated.View style={{backgroundColor: params.backgroundColor || 'transparent', height: params.headerHeight || HEADER_HEIGHT, overflow: 'hidden', ...AS.flexRowBetween}}>
                            <TouchableItem onPress={() => navigation.goBack()}>
                                <View style={styles.icon}>
                                    <AnimatedIcon name={leftIcon} style={{color: params.tintColor || "white"}} size={leftIconSize} />
                                </View>
                            </TouchableItem>
                            <View style={AS.flexRowStart}>
                                {params && params.product ? (
                                    <CartIcon color={params.tintColor} navigation={navigation} />
                                ) : null}
                            </View> 
                        </Animated.View>
                    </SafeAreaView>
                </View>
            )
        })
    };

    state = {
        product: null,
        fetching: true,
        error: null,
        selectedOptions: null,
        selectedVariant: null,
        quantity: 1,
        selectedImage: null,
        price: null,
        processing: false,
        atcError: null,
        atcSuccessOpen: false
    };

    constructor() {
        super();
        this.db = firebase.firestore();
        this.matchVariant = this.matchVariant.bind(this);
        this.updateOptions = this.updateOptions.bind(this);
        this.atcPress = this.atcPress.bind(this);
        this.animatedValue = new Animated.Value(0);
        this.calcShipping = this.calcShipping.bind(this);
        this.book = this.book.bind(this);
    }

    componentDidMount() {
        this.fetchProduct();
        this.offsetAnim = new Animated.Value(0);
        this._clampedScroll = Animated.diffClamp(
            Animated.add(
                this.animatedValue.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, 1],
                    extrapolateLeft: 'clamp',
                }),
                this.offsetAnim,
            ),
            0,
            HEADER_HEIGHT,
        );
        this.headerHeight = this._clampedScroll.interpolate({
            inputRange: [0, HEADER_HEIGHT],
            outputRange: [HEADER_HEIGHT, 0],
            extrapolate: "clamp"
        });
        this.headerBackgroundColor = this.animatedValue.interpolate({
            inputRange: [0, 300, 305],
            outputRange: ['rgba(255, 255, 255, 0)', 'rgba(255, 255, 255, 0)', 'rgba(255, 255, 255, 1)'],
            extrapolateLeft: 'clamp',            
        });
        this.headerTintColor = this.animatedValue.interpolate({
            inputRange: [0, 300, 305],
            outputRange: ['rgba(255, 255, 255, 1)', 'rgba(255, 255, 255, 1)', 'rgba(102, 102, 102, 1)'],
            extrapolateLeft: 'clamp',            
        });
        this.props.navigation.setParams({
            headerHeight: this.headerHeight,
            backgroundColor: this.headerBackgroundColor,
            tintColor: this.headerTintColor,
        });
    }

    fetchProduct() {
        const {params} = this.props.navigation.state;
        this.db.doc(`offers/${params.id}`).get()
            .then(snap => {
                if(snap.exists) {
                    this.setState({
                        product: {id: snap.id, ...snap.data()},
                        fetching: false,
                        error: null
                    });
                } else {
                    this.setState({
                        product: null,
                        fetching: false,
                        error: null
                    });
                }
            })
            .catch(err => {
                __DEV__ ? console.error(err) : null;
                this.setState({
                    error: err,
                    fetching: false
                });
            });
    }

    componentDidUpdate(prevProps, prevState) {
        const {navigation} = this.props;
        if(!prevState.product && this.state.product) {
            let price;
            if(this.state.product.price && (!this.state.product.variants || this.state.product.variants.length === 0)) {
                this.setState({
                    selectedVariant: {default: true, price: this.state.product.price},
                    price: this.state.product.price,
                    unitPrice: this.state.product.price
                });
                price = this.state.product.price;
            } else {
                this.setState({
                    selectedVariant: this.state.product.variants[0],
                    selectedOptions: this.state.product.variants[0].options,
                    price: this.state.product.variants[0].price,
                    unitPrice: this.state.product.variants[0].price,
                });
                price = this.state.product.variants[0].price;
            }
            navigation.setParams({
                product: this.state.product
            });
            // log Event
            firebase.analytics().logEvent('view_item', {
                item_id: this.state.product.id,
                currency: 'DZD',
                price: parseFloat(price),
                item_name: this.state.product.title
            });
        }
    }

    matchVariant(selected, productData) {
        const selectedOptions = selected || this.state.selectedOptions;
        const product = productData || this.state.product;
        const selectedVariant = product.variants.find(k => {
            return (JSON.stringify(k.options) === JSON.stringify(selectedOptions) || JSON.stringify(k.options) === JSON.stringify(selectedOptions.reverse()));
        });
        return selectedVariant;
    }

    updateOptions(option, value) {
        const selectedOptions = [
            ...this.state.selectedOptions.filter(k => k.name !== option), 
            {value, name: option}
        ];
        const variant = this.matchVariant(selectedOptions);
        this.setState({
            selectedOptions,
            selectedVariant: variant,
            selectedImage: variant && variant.image ? variant.image : null,
            unitPrice: variant.price,
            price: variant.price * this.state.quantity
        });
    }

    calcShipping() {
        const {shippingAvailable, freeShipping, shippingPrice, shippingRule} = this.state.product;
        if(shippingAvailable) {
            return freeShipping ? 0 
                    : (shippingRule === 'per_item' 
                        ? (shippingPrice * this.state.quantity) : shippingPrice);
        }
        return null;
    }

    atcPress() {
        if(this.state.processing) {return;}
        const {profile, dispatch} = this.props;
        // check user credit
        if(profile.credit && profile.credit >= this.state.price) {
            this.setState({
                processing: true
            });
            this.db.collection('carts').add({
                variant: this.state.selectedVariant,
                shipping: this.calcShipping(),
                quantity: this.state.quantity,
                productId: this.state.product.id,
                businessId: this.state.product.businessId,
                userId: firebase.auth().currentUser.uid,
                createdAt: firebase.firestore.Timestamp.now(),
                status: 'pending'
            }).then(ref => {
                dispatch({
                    type: ADD_TO_CART,
                    payload: {
                        id: ref.id,
                        variant: this.state.selectedVariant,
                        quantity: this.state.quantity,
                        shipping: this.calcShipping(),
                        product: {id: this.state.product.id, title: this.state.product.title, featuredImage: this.state.product.featuredImage}
                    }
                });
                this.setState({
                    processing: false,
                    atcSuccessOpen: true,
                    atcError: null
                });
            }).catch(err => {
                __DEV__ ? console.error(err) : null;
                this.setState({
                    processing: false,
                    atcError: err
                });
            });
        } else {
            Alert.alert("Information", "Vous ne disposez pas d'un crédit suffisant pour effectuer cet achat");
        }
    }

    book() {
        if(this.state.processing) {return;}
        const {profile, dispatch, navigation} = this.props;
        // check user credit
        if(profile.credit && profile.credit >= this.state.price) {
            navigation.navigate('Documents', {order: {
                variant: this.state.selectedVariant,
                quantity: this.state.quantity,
                businessId: this.state.product.businessId,
                product: {
                    id: this.state.product.id, 
                    title: this.state.product.title, 
                    featuredImage: this.state.product.featuredImage,
                    category: this.state.product.category
                }
            }});
        } else {
            Alert.alert(
                "Information", 
                "Vous ne disposez pas d'un crédit suffisant pour effectuer cette réservation"
            );
        }
    }

    render() {
        const {navigation} = this.props;
        return (
            <React.Fragment>
                <SafeAreaView style={{flex: 0, backgroundColor: 'black'}} />
                <SafeAreaView style={{flex:1, backgroundColor: 'white'}}>
                    <View style={styles.container}>
                        <ScrollView 
                            style={AS.container} 
                            contentContainerStyle={{paddingBottom: 60}}
                            onScroll={Animated.event([{nativeEvent: {contentOffset: {y: this.animatedValue}}}])}
                            removeClippedSubviews={true}
                            scrollEventThrottle={8}>
                            {this.state.fetching ? (
                                <React.Fragment>
                                    <ProductImages navigation={navigation} />
                                    <Loading />
                                </React.Fragment>
                            ) : ((!this.state.fetching && this.state.error) ? (
                                <View style={[styles.container, AS.centered]}>
                                    <Error text="Impossible d'afficher ce produit pour le moment, veuillez réessayer dans un moment" />
                                </View>
                            ) : ((!this.state.fetching && !this.state.product) || (this.state.product && !this.state.product.availability) ? (
                                <View style={[styles.container, AS.centered]}>
                                    <Error text="Ce produit n'est plus disponible" />
                                </View>
                            ) : (
                                <React.Fragment>
                                    <ProductImages 
                                        navigation={navigation} 
                                        product={this.state.product}
                                        selectedImage={this.state.selectedImage} />
                                    <View style={styles.encard}>
                                        <ProductHeader 
                                            product={this.state.product} />
                                        <ProductOptions 
                                            product={this.state.product}
                                            selectedOptions={this.state.selectedOptions}
                                            onOptionUpdate={(option, value) => this.updateOptions(option, value)}/>
                                        <ProductQuantity 
                                            product={this.state.product}
                                            quantity={this.state.quantity}
                                            onPress={(inc) => this.setState({
                                                quantity: this.state.quantity + inc,
                                                price: this.state.unitPrice * (this.state.quantity + inc)
                                            })} />
                                    </View>
                                    <ProductShipping 
                                        product={this.state.product}
                                        quantity={this.state.quantity}
                                        navigation={navigation} />
                                    <ProductDescription 
                                        product={this.state.product} />
                                    <ProductStore 
                                        product={this.state.product} 
                                        navigation={navigation} />
                                    <ProductRelated 
                                        product={this.state.product} 
                                        navigation={navigation} />
                                </React.Fragment>
                            )))}
                        </ScrollView>
                        {this.state.product && (
                            <ProductAction 
                                processing={this.state.processing}
                                price={this.state.price}
                                product={this.state.product}
                                onATCPress={() => {
                                    if([TRAVEL, LOISIRS, HEALTH_BEAUTY].includes(this.state.product.category)) {
                                        this.book();
                                    } else {
                                        this.atcPress();
                                    }
                                }} />
                        )}
                        {this.state.atcSuccessOpen && (
                            <SuccessOverlay 
                                action={() => {
                                    this.setState({atcSuccessOpen: false});
                                    navigation.navigate('Cart');
                                }}
                                onClose={() => this.setState({atcSuccessOpen: false})} />
                        )}
                    </View>
                </SafeAreaView>
            </React.Fragment>
        );
    }
};

const mapStateToProps = state => {
    return {
        profile: state.user.profile,
        cart: state.cart.cart
    };
};

export default connect(mapStateToProps)(ProductView);

const styles = {
    container: {
        flex: 1,
        backgroundColor: AS.colors.grayLight
    },
    encard: {
        backgroundColor: 'white',
        paddingHorizontal: 20,
        paddingVertical: 15,
        marginBottom: 10,
        elevation: 1
    },
    header: {
        position: 'absolute', 
        left: 0, 
        top: 0, 
        right: 0
    },
    icon: {
        width: 56, 
        height: 56, 
        alignItems: 'center', 
        justifyContent: 'center', 
    }
};