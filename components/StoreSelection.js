import React from 'react';
import { View, Text, ScrollView } from "react-native";
import { Input, ListItem } from "react-native-elements";
import firebase from "react-native-firebase";
import Loading from "./common/Loading";
import AS from "../styles";
import AvatarComponent from "./common/Avatar";

export default function StoreSelection({onNext}) {
    const [input, setInput] = React.useState('');
    const [store, setStore] = React.useState(null);
    const [options, setOptions] = React.useState([]);
    const [fetching, setFetching] = React.useState(false);

    const db = firebase.firestore();
    function initialFetchStores() {
        if(fetching) {return;}
        setFetching(true);
       db.collection('businesses').where('type', '==', 'store').limit(10).get()
            .then(snap => {
                if(snap.size > 0) {
                    setOptions(
                        snap.docs.map(k => ({id: k.id, ...k.data()}))
                    );
                }
                setFetching(false);
            })
            .catch(err => {
                __DEV__ ? console.error(err) : null;
                setFetching(false);
            });
    }

    React.useEffect(() => {
        initialFetchStores();
    }, []);

    const select = (value) => {
        setStore(value);
    }

    React.useEffect(() => {
        if(store) {
            onNext({store});
        }
    }, [store]);

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Nouveau Bon d'achat</Text>
            </View>
            <Input 
                value={input} 
                onChangeText={value => setInput(value)}
                placeholder="Magasin ou hypermarché" />
            {fetching ? (
                <Loading />
            ) : (
                <ScrollView style={AS.container}>
                    {options.map((item, key) => (
                        <ListItem 
                            key={key} 
                            title={item.businessName}
                            subtitle={item.address}
                            titleStyle={AS.regular}
                            subtitleStyle={styles.subtitle}
                            chevron
                            onPress={() => select(item)}
                            bottomDivider
                            leftAvatar={
                                <AvatarComponent 
                                    url={item.logo} 
                                    size={40} 
                                    title={item.businessName[0]} />
                            } />
                    ))}
                </ScrollView>
            )}
        </View>
    )
}

const styles = {
    container: {
        flex: 1,
        paddingHorizontal: 15,
    },
    subtitle: {
        ...AS.regular,
        color: AS.colors.gray,
        fontSize: 14,
    },
    title: {
        fontFamily: AS.fonts.bold,
        fontSize: 30,
        color: AS.colors.dark
    },
    header: {
        paddingVertical: 15
    },
};