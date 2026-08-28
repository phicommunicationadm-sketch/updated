import React from 'react';
import { View, Text, StyleSheet, ScrollView , Animated} from 'react-native';
import AS from '../styles';
import { Divider } from 'react-native-elements';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import MapView, { Circle, Marker } from 'react-native-maps';
import { placeDetails, formatPlaceDetailsResponse } from '../helpers';
import Loading from './common/Loading';

export default function StoreInfo({navigation, animatedValue}) {
    const {business} = navigation.state.params;
    const [loading, setLoading] = React.useState(false);
    const [location, setLocation] = React.useState(null);

    React.useEffect(() => {
        setLoading(true);
        placeDetails(business.storeAddress.placeId)
            .then(response => {
                if(response.ok) {
                    return response.json();
                }
                throw new Error('Request error');
            }).then(json => {
                const result = formatPlaceDetailsResponse(json);
                setLocation(result.location);
                setLoading(false);
            }).catch(err => {
                __DEV__ ? console.error(err) : null;
                setLoading(false);
            });
    }, []);

    return (
        <ScrollView 
            style={styles.container} 
            contentContainerStyle={{paddingBottom: 20, paddingTop: 210}}
            onScroll={Animated.event([{nativeEvent: {contentOffset: {y: animatedValue}}}])}>
            <View style={styles.encard}>
                <View style={styles.section}>
                    <Text style={styles.title}>À propos de {business.businessName}</Text>
                    <Text style={styles.info}>{business.about}</Text>
                </View>
                <Divider />
                <View style={styles.section}>
                    <Text style={styles.title}>Contact</Text>
                    <View style={[AS.flexRowStart, {marginTop: 10}]}>
                        <Icon name="phone-plus" size={20} color={AS.colors.regular} />
                        <Text style={[styles.info, {marginLeft: 10}]}>{business.phone}</Text>
                    </View>
                    <View style={[AS.flexRowStart, {marginTop: 10}]}>
                        <Icon name="email-outline" size={20} color={AS.colors.regular} />
                        <Text style={[styles.info, {marginLeft: 10}]}>{business.storeEmail}</Text>
                    </View>
                </View>
            </View>
            <View style={styles.encard}>
                <View style={styles.section}>
                    <Text style={styles.title}>Adresse</Text>
                    <Text style={styles.info}>{business.storeAddress.name}</Text>
                </View>
                <View style={styles.map}>
                    {loading ? (
                        <Loading />
                    ) : (location ? (
                        <MapView
                            style={styles.mapStyle}
                            region={{...location, latitudeDelta: 0.015, longitudeDelta: 0.0121}}>
                            <Circle 
                                center={location}
                                radius={1}
                                strokeColor={AS.colors.primary}
                                fillColor={AS.colors.primaryLight}
                                strokeWidth={1}
                                zIndex={10} />
                            <Marker 
                                coordinate={location} />
                        </MapView>
                    ) : null)}
                </View>
            </View>
        </ScrollView>
    )
}

const styles = StyleSheet.create({
    container: {
        flex:1,
        backgroundColor: AS.colors.grayLight
    },
    encard: {
        elevation:1,
        marginHorizontal: 15,
        marginTop: 15,
        borderRadius: 5,
        backgroundColor: 'white',
    },
    section: {
        paddingHorizontal: 20,
        paddingTop: 15,
        paddingBottom: 15,
    },
    title: {
        ...AS.title
    },
    info: {
        ...AS.regular,
        marginTop: 0
    },
    map: {
        height: 300
    },
    mapStyle: {
        ...StyleSheet.absoluteFillObject
    }
});