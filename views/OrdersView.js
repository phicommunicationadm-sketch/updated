import React from 'react';
import { View, FlatList, Image, Text } from 'react-native';
import AS from '../styles';
import firebase from 'react-native-firebase';
import Loading from '../components/common/Loading';
import Error from '../components/common/Error';
import Empty from '../components/common/Empty';
import { Divider } from 'react-native-elements';
import { getThumb, moneyFormat } from '../helpers';
import TouchableItem from '../components/common/TouchableItem';

const IMAGE_WIDTH = 90;
const IMAGE_HEIGHT = 90;

export default function OrdersView({navigation}) {
    const [orders, setOrders] = React.useState([]);
    const [fetching, setFetching] = React.useState(false);
    const [error, setError] = React.useState(null);
    const [lastPage, setLastPage] = React.useState(false);
  
    const fetchOrders = (last = null) => {
        if(!fetching) {setFetching(true);}
        const functions = firebase.app().functions('europe-west1');
        const callable = functions.httpsCallable('orders');
        callable({last})
            .then(response => {
                setOrders(
                    orders => !last ? response.data : [...orders, ...response.data]
                );
                if(response.data.length < 10) {
                    setLastPage(true);
                }
                setFetching(false);
            }).catch(err => {
                __DEV__ ? console.error(err) : null;
                setFetching(false);
                setError(err);
            });
    };

    React.useEffect(() => {
        fetchOrders();
    }, []);

    function renderItem({item, index}) {
        let total = (item.variant.price * item.quantity) + (item.shipping ? item.shipping : 0); 
        return (
            <View style={styles.wrapper}>
                <View style={styles.orderHeader}>
                    <Text style={AS.regular}>{`#${item.number}`}</Text>
                </View>
                <Divider />
                <View style={styles.listItemContainerStyle}>
                    <View style={styles.imageWrapper}>
                        <TouchableItem onPress={() => navigation.navigate('Product', {id: item.productId, placeholder: item.product.featuredImage})}>
                            <Image source={{uri: getThumb(item.product.featuredImage, 250)}} style={styles.image} />
                        </TouchableItem>
                    </View>
                    <View style={styles.itemTextWrapper}>
                        <Text style={styles.title} numberOfLines={2} ellipsizeMode="tail">{item.product.title}</Text>
                        <View style={AS.flexRowBetween}>
                            <Text style={styles.variantTitle}>{item.variant.title ? item.variant.title : 'Standard'}</Text>
                            <Text style={styles.variantTitle}>{`DA ${moneyFormat(item.variant.price)}`}</Text>
                        </View>
                        <View style={AS.flexRowBetween}>
                            <View style={AS.flexRowStart}>
                                <Text style={styles.variantTitle}>Quantité</Text>
                            </View>
                            <Text style={styles.variantTitle}>{item.quantity}</Text>
                        </View>
                        {item.type === "standard" && (
                            <View style={AS.flexRowBetween}>
                                <Text style={styles.variantTitle}>Livraison</Text>
                                {(item.shipping !== null && item.shipping !== undefined) ? (
                                    <Text style={styles.variantTitle}>{item.shipping === 0 ? 'Gratuite' : `DA ${moneyFormat(item.shipping)}`}</Text>
                                ) : (
                                    <Text style={styles.variantTitle}>À récupérer sur place</Text>
                                )}
                            </View>
                        )}
                        <View style={[AS.flexRowBetween, {marginTop: 2}]}>
                            <Text style={[styles.variantTitle, {fontFamily: AS.fonts.bold, color: AS.colors.dark}]}>Total</Text>
                            <Text style={[styles.variantTitle, {color: AS.colors.primary}]}>{`DA ${moneyFormat(total)}`}</Text>
                        </View>
                    </View>
                </View>
            </View>
        );
    }

    function onEndReached() {
        if(!fetching && !lastPage) {
            fetchOrders();
        }
    }

    return (
        <View style={styles.container}>
            {fetching ? (
                <Loading />
            ) : (!fetching && error ? (
                <Error />
            ) : (!fetching && orders.length === 0 ? (
                <Empty 
                    label="commande" />
            ) : (
                <FlatList 
                    data={orders} 
                    renderItem={renderItem} 
                    onEndReachedThreshold={0.95}
                    keyExtractor={(item, index) => item.id}
                    onEndReached={onEndReached} />
            )))}
        </View>
    );
}

OrdersView.navigationOptions = {
    title: 'Historique commandes',
    headerStyle: AS.header,
    headerTitleStyle: AS.headerTitleStyle,
    headerTintColor: 'white'
};

const styles = {
    container: {
        flex:1,
        backgroundColor: AS.colors.grayLight
    },
    wrapper: {
        paddingVertical: 10,
        paddingHorizontal: 15,
        backgroundColor: 'white',
        elevation: 1,
        marginBottom: 15
    },
    orderHeader: {
        ...AS.flexRowStart,
        paddingBottom: 10
    },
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
    shippingWrapper: {
        ...AS.flexRowBetween,
    },
};