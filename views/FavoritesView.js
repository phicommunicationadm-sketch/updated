import React from 'react';
import firebase from 'react-native-firebase';
import { View, Dimensions, FlatList } from 'react-native';
import AS from '../styles';
import Loading from '../components/common/Loading';
import Empty from '../components/common/Empty';
import ProductItem from '../components/common/ProductItem';

export default function FavoritesView({navigation}) {
    const [fetching, setFetching] = React.useState(true);
    const [products, setProducts] = React.useState([]);
    const [lastPage, setLastPage] = React.useState(false);

    const fetchFavorites = (last = null) => {
        const callable = firebase.app().functions('europe-west1').httpsCallable('favorites');
        callable({last})
            .then(response => {
                setProducts(
                    response.data
                );
                if(response.data.length < 10) {
                    setLastPage(true);
                }
                setFetching(false);
            }).catch(err => {
                __DEV__ ? console.error(err) : null;
                setFetching(false);
            });
    };

    const {width: availableWidth} = Dimensions.get('window');
    let itemWidth;

    React.useEffect(() => {
        fetchFavorites();
        itemWidth = (availableWidth / 2) - 20;
    }, []);

    const renderItem = ({item, index}) => {
        return <ProductItem product={item} navigation={navigation} size={itemWidth} />;
    };

    const onEndReached = () => {
        if(!lastPage && !fetching) {
            fetchFavorites(
                products[products.length-1].createdAt
            );
        }
    };

    return (
        <View style={AS.container}>
            {fetching ? (
                <Loading />
            ) : (products.length > 0 ? (
                <FlatList 
                    data={products}
                    numColumns={2}
                    renderItem={renderItem}
                    contentContainerStyle={{paddingRight: 15, paddingBottom: 15}}
                    onEndReachedThreshold={0.8}
                    onEndReached={onEndReached} />
            ) : (
                <Empty 
                    text="Aucun produit favoris pour le moment" />
            ))}
        </View>
    );
}

FavoritesView.navigationOptions = {
    title: 'Favoris',
    headerStyle: AS.header,
    headerTitleStyle: AS.headerTitleStyle,
    headerTintColor: 'white'
};

const styles = {};