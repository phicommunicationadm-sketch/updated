import React from 'react';
import { View, Dimensions, Image, Text } from "react-native";
import AS from '../styles';
import Carousel from 'react-native-snap-carousel';
import firebase from 'react-native-firebase';
import { getThumb, moneyFormat } from "../helpers";
import LinearGradient from 'react-native-linear-gradient';
import TouchableItem from './common/TouchableItem';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const SLIDE_HEIGHT = 230;

export default function FeaturedProducts({navigation}) {
    const [fetching, setFetching] = React.useState(true);
    const [products, setProducts] = React.useState([]);
    const [error, setError] = React.useState(null);

    const fetchProducts = () => {
        const callable = firebase.functions('europe-west1').httpsCallable('featured');
        callable()
            .then(response => {
                setProducts(response.data);
                setFetching(false);
            })
            .catch(err => {
                __DEV__ ? console.error(err) : null;
                setFetching(false);
                setError(err);
            });
    };

    React.useEffect(() => {
        fetchProducts();
    }, []);

    function renderItem({item}) {
        return (
            <TouchableItem onPress={() => navigation.push('Product', {id: item.id, placeholder: item.featuredImage})}>
                <View style={styles.item}>
                    {item.placholder ? (
                        <View style={styles.placholder}></View>
                    ) : (
                        <React.Fragment>
                            <Image 
                                source={{uri: getThumb(item.featuredImage, 600)}} 
                                resizeMode="cover"
                                style={styles.image} />
                            <LinearGradient 
                                colors={['rgba(0, 0, 0, 0)', 'rgba(0, 0, 0, 0.7)']}
                                style={styles.gradient}>
                                <View>
                                    <Text style={styles.itemTitle}>{item.title}</Text>
                                    {item.price && (
                                        <Text style={styles.price}>{`DA ${moneyFormat(item.price)}`}</Text>
                                    )}
                                    {item.priceRange && (
                                        <Text style={styles.price}>{`DA ${moneyFormat(item.priceRange.min)}`}</Text>
                                    )}
                                </View>
                                <Icon name="chevron-right" color="white" size={30} />
                            </LinearGradient>
                        </React.Fragment>
                    )}
                </View>
            </TouchableItem>
        );
    }

    const sliderWidth = Dimensions.get('window').width;
    const itemWidth = sliderWidth - 80;
    const data = fetching ? (new Array(3)).fill({placholder: true}) : products;

    return !error && (
        <View style={styles.wrapper}>
            <Carousel
                data={data}
                firstItem={data.length >= 3 ? 1 : 0}
                renderItem={renderItem}
                itemWidth={itemWidth}
                sliderWidth={sliderWidth}
                itemHeight={SLIDE_HEIGHT}
                inactiveSlideScale={1} />
        </View>
    );
};

const styles = {
    wrapper: {
        marginVertical: 15,
    },
    image: {
        height: SLIDE_HEIGHT,
        width: '100%',
        borderRadius: 5
    },
    item: {
        flex: 1,
        height: SLIDE_HEIGHT,
        overflow: 'hidden',
        marginHorizontal: 7,
        backgroundColor: AS.colors.grayLight
    },
    placholder: {
        flex: 1,
        backgroundColor: AS.colors.grayLight
    },
    gradient: {
        paddingHorizontal: 15,
        paddingVertical: 10,
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        borderBottomLeftRadius: 5,
        borderBottomRightRadius: 5,
        ...AS.flexRowBetween
    },
    itemTitle: {
        color: 'white',
        fontFamily: AS.fonts.bold,
        fontSize: 18,
        fontFamily: AS.fonts.bold,
        lineHeight: 22
    },
    label: {
        color: 'white', 
        fontSize: 10, 
        opacity: 0.8,
        fontFamily: AS.fonts.regular
    },
    price: {
        fontSize: 13,
        color: "#45B2A8",
        fontFamily: AS.fonts.bold,
    }
};