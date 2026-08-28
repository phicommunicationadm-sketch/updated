import React from 'react';
import { View, ScrollView, Text } from 'react-native';
import AS from '../styles';
import firebase from 'react-native-firebase';
import Loading from './common/Loading';
import ProductItem from './common/ProductItem';

export default function ProductRelated({navigation, product}) {
    const [fetching, setFetching] = React.useState(true);
    const [products, setProducts] = React.useState([]);

    const fetchProducts = () => {
        const callable = firebase.app().functions('europe-west1').httpsCallable('products');
        callable({filters: {
            availability: true,
            published: true,
            category: product.category,
            subCategory: product.subCategory || null
        }}).then(response => {
            if(response.data.length > 0) {
                setProducts(
                    response.data.filter(k => k.id !== product.id)
                );
            }
            setFetching(false);
        }).catch(err => {
            __DEV__ ? console.error(err) : null;
            setFetching(false);
        });
    };

    React.useEffect(() => {
        fetchProducts();
    }, []);

    return (fetching || products.length > 0) && (
        <View style={styles.encard}>
            {fetching ? (
                <Loading />
            ) : (products.length > 0 ? (
                <React.Fragment>
                    <Text style={styles.title}>Autres produits</Text>
                    <ScrollView 
                        horizontal={true}
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={{paddingLeft: 0, paddingRight: 15}}>
                        {products.map((item, key) => (
                            <ProductItem 
                                product={item} 
                                navigation={navigation}
                                key={key} 
                                size={200} />
                        ))}
                    </ScrollView>
                </React.Fragment>
            ) : null)}
        </View>
    );
}; 

const styles = {
    encard: {
        backgroundColor: 'white',
        paddingVertical: 15,
        marginBottom: 10,
        elevation: 1
    },
    title: {
        ...AS.title,
        marginBottom: 15,
        paddingLeft: 15
    }
};