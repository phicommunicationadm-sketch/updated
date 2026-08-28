import React from 'react';
import { View, StyleSheet } from 'react-native';
import AS from '../styles';
import MapView, { Circle, Marker } from 'react-native-maps';
import { placeDetails, formatPlaceDetailsResponse } from '../helpers';
import Loading from '../components/common/Loading';

export default function ProductLocationView({navigation}) {
    const {placeId} = navigation.state.params;
    const [location, setLocation] = React.useState(null);
    const [fetching, setFetching] = React.useState(true);

    React.useEffect(() => {
        placeDetails(placeId)
            .then(response => {
                if(response.ok) {
                    return response.json();
                }
                throw new Error('Request error');
            }).then(json => {
                const result = formatPlaceDetailsResponse(json);
                setLocation(result.location);
                setFetching(false);
            }).catch(err => {
                __DEV__ ? console.error(err) : null;
                setFetching(false);
            });
    }, []);

    return (
        <View style={AS.container}>
            {fetching ? (
                <Loading />
            ) : (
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
            )}
        </View>
    );
}

ProductLocationView.navigationOptions = {
    title: 'Adresse',
    headerStyle: AS.header,
    headerTitleStyle: AS.headerTitleStyle,
    headerTintColor: 'white'
};

const styles = StyleSheet.create({
    mapStyle: {
        ...StyleSheet.absoluteFillObject
    }
});