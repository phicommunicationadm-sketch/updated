import React from 'react';
import firebase from 'react-native-firebase';
import { View, Image, Text } from 'react-native';
import AS from '../styles';
import Loading from '../components/common/Loading';
import { ScrollView } from 'react-native-gesture-handler';
import LinearGradient from 'react-native-linear-gradient';
import TouchableItem from '../components/common/TouchableItem';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const CollectionsView = ({navigation}) => {
    const [fetching, setFetching] = React.useState(true);
    const [collections, setCollections] = React.useState([]);

    const db = firebase.firestore();
    function fetchCollections() {
        db.collection('collections').get()
            .then(snap => {
                setCollections(
                    snap.docs.map(k => ({id: k.id, ...k.data()}))
                );
            })
            .catch(err => {
                __DEV__ ? console.error(err) : null;
                setFetching(false);
            });
    }

    React.useEffect(() => {
        fetchCollections();
    }, []);

    React.useEffect(() => {
        if(collections && collections.length > 0) {
            setFetching(false);
        }
    }, [collections]);

    return (
        <View style={AS.container}>
            {fetching ? (
                <Loading />
            ) : (
                <ScrollView 
                    style={AS.container} 
                    contentContainerStyle={styles.container}
                    showsVerticalScrollIndicator={false}>
                    {collections.map((item, key) => (
                        <View key={key} style={styles.item}>
                            <Image source={{uri: item.thumb}} style={styles.image} resizeMode="cover" />
                            <TouchableItem onPress={() => 
                                navigation.navigate('CollectionProducts', {
                                    collectionId: item.id, 
                                    title: item.title,
                                    subCategories: item.tags || []
                                })
                            }>
                                <LinearGradient 
                                    colors={['transparent', 'rgba(0, 0, 0, 0.6)']} 
                                    style={styles.gradient}>
                                    <Text style={styles.title}>{item.title}</Text>
                                    <Icon name="chevron-right" color="white" size={30} style={styles.icon} />
                                </LinearGradient>
                            </TouchableItem>
                        </View>
                    ))}
                </ScrollView>
            )}
        </View>
    );
};

CollectionsView.navigationOptions = {
    title: 'Catégories',
    headerStyle: AS.header,
    headerTitleStyle: AS.headerTitleStyle
};

export default CollectionsView;

const styles = {
    container: {
        paddingBottom: 15,
    },
    item: {
        marginTop: 15,
        backgroundColor: AS.colors.grayLight,
        borderRadius: 10,
        minHeight: 150,
        overflow: 'hidden',
        marginHorizontal: 15,
    },
    gradient: {
        position: 'absolute',
        left: 0,
        top: 0,
        right: 0,
        bottom: 0,
        paddingHorizontal: 15,
        paddingVertical: 15,
        ...AS.flexRowBetween
    },
    title: {
        fontFamily: AS.fonts.black,
        color: 'white',
        fontSize: 20
    },
    chevron: {
    },
    image: {
        height: 150,
        width: '100%'
    }
};