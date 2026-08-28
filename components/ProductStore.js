import React from 'react';
import { View, Text } from 'react-native';
import AS from '../styles';
import firebase from 'react-native-firebase';
import { Divider } from 'react-native-elements';
import AvatarComponent from './common/Avatar';
import TouchableItem from './common/TouchableItem';
import Loading from './common/Loading';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

export default function ProductStore({product, navigation}) {
    const [fetching, setFetching] = React.useState(false);
    const [business, setBusiness] = React.useState(null);

    const db = firebase.firestore();

    React.useEffect(() => {
        db.doc(`businesses/${product.businessId}`).get()
            .then(snap => {
                if(snap.exists) {
                    setBusiness({id: snap.id, ...snap.data()});
                }
                setFetching(false);
            })
            .catch(err => {
                __DEV__ ? console.error(err) : null;
                setFetching(false);
            });
    }, []);

    return (
        <View style={styles.encard}>
            {fetching ? (
                <Loading />
            ) : (business ? (
                <React.Fragment>
                    <TouchableItem onPress={() => navigation.navigate('Store', {business})}>
                        <View style={styles.wrapper}>
                            <AvatarComponent 
                                size={100} 
                                url={business.logo} 
                                title={business.businessName[0]} />
                            <View style={styles.textWrapper}>
                                <View>
                                    <Text style={[AS.regular, {color: AS.colors.grayDark, fontSize: 13}]}>VENDU PAR</Text>
                                    <Text style={[AS.title, {fontSize: 20}]}>{business.businessName}</Text>
                                </View>
                                <Icon name="chevron-right" size={26} color={AS.colors.gray} />
                            </View>
                        </View>
                    </TouchableItem>
                </React.Fragment>
            ) : null)}
        </View>
    );
}

const styles = {
    title: {
        fontFamily: AS.fonts.bold,
        color: AS.colors.dark,
        fontSize: 14,
        lineHeight: 17,
        paddingBottom: 10,
    },
    encard: {
        backgroundColor: 'white',
        paddingHorizontal: 20,
        paddingVertical: 15,
        marginBottom: 10,
        elevation: 1
    },
    wrapper: {
        marginTop: 10,
        ...AS.flexRowStart
    },
    textWrapper: {
        flexGrow: 1,
        paddingLeft: 15,
        ...AS.flexRowBetween
    }
};