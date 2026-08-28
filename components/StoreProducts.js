import React from 'react';
import AS from '../styles';
import {View, ScrollView, FlatList, Dimensions, Animated} from 'react-native';
import firebase from 'react-native-firebase';
import Loading from './common/Loading';
import ProductItem from './common/ProductItem';

export default function StoreProducts({navigation, animatedValue}) {
    const {params} = navigation.state;
    const [fetching, setFetching] = React.useState(false);
    const [products, setProducts] = React.useState([]);
    const [lastPage, setLastPage] = React.useState(false);

    const functions = firebase.app().functions('europe-west1');

    const fetchProducts = (last = null) => {
        if(fetching) {return;}
        setFetching(true);
        const callable = functions.httpsCallable('products');
        callable({filters: {
            storeId: params.business.id,
            published: true,
            availability: true,
            last
        }}).then(response => {
            setProducts(products =>  [...products, ...response.data]);
            response.data.length < 10 ? setLastPage(true) : null; 
            setFetching(false);
        }).catch(err => {
            __DEV__ ? console.error(err) : null;
            setFetching(false);
        });
    };

    let availableWidth = Dimensions.get('window').width;
    const itemWidth = (availableWidth / 2) - 20;

    function renderItem({item, index}) {
        return (
            <ProductItem product={item} size={itemWidth} navigation={navigation} />
        );
    }

    React.useEffect(() => {
        fetchProducts();
    }, []);

    function onEndReached() {
        if(!lastPage && !fetching) {
            fetchProducts(products[products.length-1].createdAt);
        }
    }

    return (
        <View style={styles.container}>
            {fetching ? (
                <Loading />
            ) : (
                <FlatList 
                    onScroll={Animated.event([{nativeEvent: {contentOffset: {y: animatedValue}}}])}
                    contentContainerStyle={{paddingTop: 210, paddingBottom: 20}}
                    data={products}
                    renderItem={renderItem}
                    numColumns={2}
                    onEndReached={onEndReached}
                    onEndReachedThreshold={0.8}
                />
            )}
        </View>
    );
}

const styles = {
    container: {
        flex: 1,
        backgroundColor: AS.colors.grayLight,
    }
};