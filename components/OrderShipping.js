import React from 'react';
import { View, Text, TouchableOpacity } from "react-native";
import {connect} from 'react-redux';
import { Divider } from 'react-native-elements';
import AS from '../styles';
import TouchableItem from './common/TouchableItem';

function OrderShipping({navigation, profile}) {
    return (
        <View style={styles.encard}>
            <Text style={styles.title}>Adresse de livraison</Text>
            <Divider />
            <View style={styles.wrapper}>
                {!profile.shippingAddress ? (
                    <TouchableOpacity onPress={() => navigation.navigate('NewAddress')}>
                        <Text style={styles.link}>Ajouter une adresse</Text>
                    </TouchableOpacity>
                ) : (
                    <View style={AS.flexRowBetween}>
                        <Text style={styles.address} numberOfLines={1} ellipsizeMode="tail">
                            {`${profile.shippingAddress.address1}, ${profile.shippingAddress.address2}, ${profile.shippingAddress.city}, ${profile.shippingAddress.zip}`}
                        </Text>
                        <TouchableItem onPress={() => navigation.navigate('NewAddress')}>
                            <Text style={styles.link}>Modifier</Text>
                        </TouchableItem>
                    </View>
                )}
            </View>
        </View>
    );
}

const mapStateToProps = state => {
    return {
        profile: state.user.profile
    };
};

export default connect(mapStateToProps)(OrderShipping);

const styles = {
    encard: {
        backgroundColor: 'white',
        paddingHorizontal: 15,
        paddingVertical: 15,
        marginBottom: 10,
        elevation: 1
    },
    wrapper: {
        paddingTop: 15
    },
    link:{
        ...AS.regular,
        color: AS.colors.link
    },
    title: {
        fontFamily: AS.fonts.bold,
        color: AS.colors.dark,
        fontSize: 14,
        lineHeight: 17,
        paddingBottom: 10,
    },
    address:{
        ...AS.regular,
        paddingRight: 20,
    }
};