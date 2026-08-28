import React from 'react';
import { View, FlatList, Dimensions, ScrollView, Animated, Text } from "react-native";
import AS from '../styles';
import firebase from 'react-native-firebase';
import Loading from "../components/common/Loading";
import Error from '../components/common/Error';
import Empty from '../components/common/Empty';
import ProductItem from '../components/common/ProductItem';
import FilterBar from '../components/common/FilterBar';
import BottomSheet from '../components/common/BottomSheet';
import TouchableItem from '../components/common/TouchableItem';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import SortBottomSheet from '../components/SortBottomSheet';

const SORT_KEYS = [
    {key: 'createdAt', title: 'Plus récents'},
    {key: 'price_asc', title: 'Prix croissant'},
    {key: 'price_desc', title: 'Prix décroissant'},
];

function usePrevious(value) {
    const ref = React.useRef();
    React.useEffect(() => {
      ref.current = JSON.stringify(value);
    });
    return ref.current;
}

const CollectionProductsView = ({navigation}) => {
    const {collectionId, subCategories} = navigation.state.params;

    const initial_filters = {
        category: collectionId,
        published: true,
        sort: 'createdAt',
        sortDirection: 'desc',
        availability: true
    };

    const [fetching, setFetching] = React.useState(false);
    const [products, setProducts] = React.useState([]);
    const [page, setPage] = React.useState(0);
    const [error, setError] = React.useState(null);
    const [animatedValue, setAnimatedValue] = React.useState(new Animated.Value(0));
    const [filterVisible, setFilterVisible] = React.useState(false);
    const [sortOpen, setSortOpen] = React.useState(false);
    const [firstMount, setFirstMount] = React.useState(true);
    const [filters, setFilters] = React.useState(initial_filters);

    const fetchProducts = (last = null) => {
        if(fetching) {return;}
        setFetching(true);
        const callable = firebase.functions('europe-west1').httpsCallable('products');
        callable({filters})
            .then(response => {
                setProducts(
                    products => !last ? response.data : [...products, ...response.data]
                );
                firstMount ? setFirstMount(false) : null;
                setFetching(false);
            })
            .catch(err => {
                __DEV__ ? console.error(err) : null;
                setError(err);
                setFetching(false);
            });
    };

    const onResetPress = () => {
        setFilters(initial_filters);
    };

    React.useEffect(() => {
        fetchProducts();
        setTimeout(
            () =>
                navigation.setParams({
                    onResetPress: onResetPress,
                }),
            100,
        );
    }, []);

    const {width: availableWidth} = Dimensions.get('window');
    const itemWidth = (availableWidth / 2) - 20;

    function listItem({item}) {
        return <ProductItem product={item} size={itemWidth} navigation={navigation} />
    }

    let sortSheet = React.useRef();

    const onFilterPress = () => {
        setFilterVisible(true);
    };

    const onSortPress = () => {
        setSortOpen(true);
    };

    const onFilterSelected = (value) => {
        setFilters(filters => ({
            ...filters, subCategory: value
        }));
    };

    const onSortSelected = (value) => {
    };

    React.useEffect(() => {
        if(!fetching && !firstMount) {
            fetchProducts();
            setFilterVisible(false);
        }
    }, [filters]);

    return (
        <View style={AS.container}>
            {fetching && page === 0 ? (
                <Loading />
            ) : (
                <React.Fragment>
                    {products.length > 0 ? (
                        <FlatList 
                            data={products}
                            numColumns={2}
                            renderItem={listItem}
                            contentContainerStyle={{paddingTop: 50}}
                            onScroll={Animated.event([{nativeEvent: {contentOffset: {y: animatedValue}}}])} />
                    ) : (
                        <Empty label="produit" />
                    )}
                    <FilterBar 
                        animatedValue={animatedValue} 
                        cells={[
                            {text: filters.subCategory || "Tout", icon: "tune", action: () => onFilterPress(), type: 'button'},
                            {text: SORT_KEYS.find(k => k.key === filters.sort).title, icon: "sort-variant", action: () => onSortPress(), type: 'button'}
                        ]} />
                </React.Fragment>
            )}
            <BottomSheet
                ref={sortSheet}
                isOpen={sortOpen}
                height={320}
                cancellable={true}
                title="Ordonner les résultats"
                onClose={() => setSortOpen(false)}>
                <SortBottomSheet
                    list={SORT_KEYS}
                    selected={filters.sort}
                    onSortKeyPress={key => onSortSelected(key)}
                />
            </BottomSheet>
            <BottomSheet
                isOpen={filterVisible}
                height={320}
                cancellable={true}
                title="Filtrer les résultats"
                onClose={() => setFilterVisible(false)}>
                <ScrollView style={AS.container}>
                    {subCategories.map((k, key) => {
                        const isSelected = filters.subCategory === k;
                        return (
                            <TouchableItem key={key} onPress={() => onFilterSelected(k)}>
                                <View style={styles.itemWrapperStyle}>
                                    <Text style={[styles.itemTextStyle, isSelected ? {color: AS.colors.primary} : {}]}>{k}</Text>
                                    <Icon name={isSelected ? "checkbox-marked-circle" : "chevron-right"} size={20} color={isSelected ? AS.colors.primary : AS.colors.gray} />
                                </View>
                            </TouchableItem>
                        );
                    })}
                </ScrollView>
            </BottomSheet>
        </View>
    );
};

CollectionProductsView.navigationOptions = ({navigation}) => ({
    title: navigation.state.params.title,
    headerStyle: {...AS.header, ...AS.noShadow},
    headerTitleStyle: AS.headerTitleStyle,
    headerTintColor: 'white',
    headerRight: (
        <View style={AS.flexRowStart}>
            {navigation.state.params && navigation.state.params.onResetPress && (
                <TouchableItem
                    onPress={() => navigation.state.params.onResetPress()}>
                    <View style={AS.headerRightButtonContainer}>
                        <Icon name="restart" size={25} color="white" />
                    </View>
                </TouchableItem>
            )}
        </View>
    ),
});

export default CollectionProductsView;

const styles = {
    itemWrapperStyle: {
        paddingVertical: 13,
        paddingHorizontal: 20,
        ...AS.flexRowStart
    },
    itemTextStyle: {
        fontSize: 16,
        flex: 2,
        fontFamily: AS.fonts.regular,
        color: AS.colors.regular
    }
};