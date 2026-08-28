import React from 'react';
import { View, Text } from "react-native";
import AS from '../styles';
import Fav from './common/Fav';
import firebase from 'react-native-firebase';

const ProductHeader = ({product, navigation}) => {
    const [isFavorite, setIsFavorite] = React.useState(false);
    const [fetching, setFetching] = React.useState(false);

    const db = firebase.firestore();

    const checkFavorite = () => {
        setFetching(true);
        db.collection('favorites').where('userId', '==', firebase.auth().currentUser.uid)
            .where('productId', '==', product.id)
            .limit(1)
            .get()
            .then(snap => {
                if(snap.size > 0) {
                    setIsFavorite(snap.docs[0].id);
                }
                setFetching(false);
            })
            .catch(err => {
                __DEV__ ? console.error(err) : null;
                setFetching(false);
            });
    };

    React.useEffect(() => {
        checkFavorite();
    }, []);

    return (
        <View>
            <Text style={styles.title}>{product.title}</Text>
            <View style={styles.favWrapper}>
                <Fav 
                    size={35} 
                    fetching={fetching} 
                    favoriteId={isFavorite ? isFavorite : false} 
                    product={product} 
                    color={AS.colors.regular} 
                    style={styles.fav}
                    navigation={navigation} />
            </View>
        </View>
    );
};

export default ProductHeader;

const styles = {
    title: {
        fontSize: 20,
        fontFamily: AS.fonts.bold,
        color: AS.colors.dark
    },
    favWrapper: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: "white",
        elevation: 3,
        position: 'absolute',
        right: 15,
        top: -45,
        ...AS.centered,
        shadowColor: 'black',
		shadowOffset: {
			height: 1
		},
		shadowRadius: 2,
		shadowOpacity: 0.2
    },
    fav: {
        position: 'relative'
    }
};