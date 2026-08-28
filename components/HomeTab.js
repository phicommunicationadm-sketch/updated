import React, { PureComponent } from 'react';
import { View , Text, FlatList, Dimensions, Animated, ActivityIndicator, RefreshControl} from 'react-native';
import firebase from 'react-native-firebase';
import Loading from '../components/common/Loading';
import ProductItem from '../components/common/ProductItem';
import FeaturedProducts from '../components/FeaturedProducts';
import AS from '../styles';

class HomeTab extends PureComponent {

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
        this.db = firebase.firestore();
        this.renderItem = this.renderItem.bind(this);
        this.onEndReached = this.onEndReached.bind(this);
    }

    componentDidMount() {
        const {width: availableWidth} = Dimensions.get('window');
        this.setState({itemWidth: (availableWidth / 2) - 20});

        this.fetchArrivals();
    }

    fetchArrivals(last = null, refreshing = false) {
        if(this.state.fetching) {return;}
        let query = this.db.collection('offers').where('status', '==', 'published').orderBy('createdAt', 'desc');
        if(last) {
            query = query.startAfter(last);
        } 
        query.limit(10)
            .get()
            .then(snap => {
                if(snap.size > 0) {
                    this.setState({
                        products: this.state.products.length === 0 ? snap.docs.map(k => ({id: k.id, ...k.data()})) : [...this.state.products, ...snap.docs.map(k => ({id: k.id, ...k.data()}))],
                        fetching: false,
                        error: null,
                        lastPage: snap.size < 10,
                        refreshing: false
                    });
                } else {
                    this.setState({
                        fetching: false,
                        error: null,
                        refreshing: false
                    });
                }
            })
            .catch(err => {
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
            this.fetchArrivals(
                this.state.products[this.state.products.length -1].createdAt
            );
        }
    }

    render() {
        const {fetching, products} = this.state;
        const {navigation, animatedValue} = this.props;
        return (
            <View style={AS.container}>
                {fetching && products.length === 0 ? (
                    <Loading />
                ) : (
                    <FlatList 
                        data={products}
                        keyExtractor={(item, index) => index}
                        renderItem={this.renderItem}
                        contentContainerStyle={{paddingRight: 10, paddingTop: 140}}
                        onScroll={Animated.event([{nativeEvent: {contentOffset: {y: animatedValue}}}])}
                        ListHeaderComponent={
                            <React.Fragment>
                                <FeaturedProducts navigation={navigation} />
                                <Text style={styles.title}>Quoi de neuf ?</Text>
                            </React.Fragment>
                        }
                        keyboardShouldPersistTaps="always"
                        numColumns={2}
                        onEndReached={this.onEndReached}
                        onEndReachedThreshold={0.5}
                        initialNumToRender={4}
                        windowSize={8}
                        keyExtractor={this._keyExtractor}
                        scrollEventThrottle={8}
                        removeClippedSubviews={true}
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
                                onRefresh={() => this.fetchArrivals(null, true)} />
                        }  />
                )}
            </View>
        );
    }

    _keyExtractor = (item, index) => `${index}-${item.id}`;

};

export default HomeTab;

const styles = {
    title: {
        marginTop: 20, 
        color: AS.colors.dark,
        paddingHorizontal: 15, 
        fontSize: 20,
        fontFamily: AS.fonts.bold,
    },
    loadingWrapper: {
        paddingVertical: 10,
        ...AS.centered
    }
};