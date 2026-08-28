import React, { PureComponent } from 'react';
import { View , FlatList, Dimensions, Animated, ActivityIndicator, RefreshControl} from 'react-native';
import firebase from 'react-native-firebase';
import Loading from '../components/common/Loading';
import ProductItem from '../components/common/ProductItem';
import AS from '../styles';
import Empty from './common/Empty';
import Error from './common/Error';

class CustomTab extends PureComponent {

    state = {
        fetching: false,
        products: [],
        error: null,
        page: 0,
        lastPage: false,
        refreshing: false
    };

    constructor() {
        super();
        this.renderItem = this.renderItem.bind(this);
        this.fetchProducts = this.fetchProducts.bind(this);
        this.onEndReached = this.onEndReached.bind(this);
    }

    componentDidMount() {
        const {width: availableWidth} = Dimensions.get('window');
        this.setState({itemWidth: (availableWidth / 2) - 20});

        this.fetchProducts();
    }

    fetchProducts(last = null, refreshing = false) {
        if(this.state.fetching) {return;}
        const {category} = this.props;
        const functions = firebase.app().functions('europe-west1');
        functions.httpsCallable('products')({filters: {
            published: true,
            availability: true,
            category,
            last
        }}).then(response => {
            this.setState({
                products: this.state.products.length === 0 ? [...response.data] : [...this.state.products, ...response.data],
                fetching: false,
                error: null,
                lastPage: response.data.length < 10,
                refreshing: false
            });
        }).catch(err => {
            __DEV__ ? console.error(err) : null;
            this.setState({
                fetching: false,
                error: err,
                refreshing: false
            });            
        });
        this.setState({
            fetching: !refreshing ? true : false,
            refreshing: refreshing
        });
    };

    renderItem({item}) {
        const {navigation} = this.props;
        return <ProductItem navigation={navigation} product={item} size={this.state.itemWidth} />;
    }

    onEndReached() {
        if(!this.state.fetching && !this.state.lastPage) {
            this.fetchProducts(
                this.state.products[this.state.products.length -1].createdAt
            );
        }
    }

    render() {
        const {fetching, products, error, page} = this.state;
        const {navigation, animatedValue} = this.props;
        return (
            <View style={AS.container}>
                {fetching && products.length === 0 ? (
                    <Loading />
                ) : (products.length > 0 ? (
                    <FlatList 
                        data={products}
                        keyExtractor={(item, index) => index}
                        renderItem={this.renderItem}
                        contentContainerStyle={{paddingRight: 10, paddingTop: 140}}
                        onScroll={Animated.event([{nativeEvent: {contentOffset: {y: animatedValue}}}])}
                        numColumns={2}
                        onEndReached={this.onEndReached}
                        onEndReachedThreshold={0.9}
                        initialNumToRender={4}
                        windowSize={8}
                        keyExtractor={this._keyExtractor}
                        removeClippedSubviews={true}
                        scrollEventThrottle={8}
                        ListFooterComponent={
                            this.state.fetching ? (
                                <View style={styles.loadingWrapper}>
                                    <ActivityIndicator animating={true} size="small" color={AS.colors.primary} />
                                </View>
                            ) : null
                        } 
                        refreshControl={
                            <RefreshControl
                                progressViewOffset={120}
                                refreshing={this.state.refreshing}
                                colors={[AS.colors.primary]}
                                onRefresh={() => this.fetchProducts(null, true)} />
                        }  />
                ) : (this.state.error && page === 0 ? (
                    <Error action={this.fetchProducts} />
                ) : (
                    <Empty text="Aucun produit pour cette catégorie pour le moment" />
                )))}
            </View>
        );
    }

    _keyExtractor = (item, index) => `${index}-${item.id}`;

};

export default CustomTab;

const styles = {
    loadingWrapper: {
        paddingVertical: 10,
        ...AS.centered
    }
};