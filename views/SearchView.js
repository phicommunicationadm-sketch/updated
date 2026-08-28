import React from 'react';
import AS from '../styles';
import { View, FlatList, Dimensions } from 'react-native';
import firebase from 'react-native-firebase';
import { stemm } from '../helpers';
import Loading from '../components/common/Loading';
import ProductItem from '../components/common/ProductItem';

export default function SearchView({navigation}) {
    let query = navigation.state.params.query.toLowerCase();
    query = stemm(query);

    const [fetching, setFetching] = React.useState(false);
    const [products, setProducts] = React.useState([]);
    const [filters, setFilters] = React.useState({
        availability: true,
        published: true,
    });
    const [error, setError] = React.useState(null);

    const functions = firebase.app().functions('europe-west1');

    const fetchProducts = () => {
        if(fetching) {return;}
        setFetching(true);
        functions.httpsCallable('products')({filters, query})
            .then(response => {
                setProducts(products => [...products, ...response.data]);
                setFetching(false);
            })
            .catch(err => {
                __DEV__ ? console.error(err) : null;
                setFetching(false);
            });
    };

    React.useEffect(() => {
        fetchProducts();
    }, []);

    let availableWidth = Dimensions.get('window').width;
    const itemWidth = (availableWidth / 2) - 20;

    function renderItem({item, index}) {
        return <ProductItem product={item} navigation={navigation} size={itemWidth} />
    }

    return (
        <View style={AS.container}>
            {fetching && products.length === 0 ? (
                <Loading />
            ) : (products.length > 0 ? (
                <FlatList 
                    data={products}
                    renderItem={renderItem} />
            ) : null)}
        </View>
    );
}

SearchView.navigationOptions = ({navigation}) => ({
    title: 'Recherche',
    headerTintColor: 'white',
    headerTitleStyle: AS.headerTitleStyle,
    headerStyle: AS.header
});

const styles = {};