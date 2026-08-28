import React from 'react';
import {connect} from 'react-redux'; 
import { View, TextInput, Picker } from 'react-native';
import AS from '../styles';
import firebase from 'react-native-firebase';
import CustomTextInput from '../components/common/CustomTextInput';
import { Button } from 'react-native-elements';
import SuccessOverlay from '../components/common/SuccessOverlay';
import { PROFILE_INFO_CHANGED } from '../actions/types';
import { validate } from '../helpers';

function ShippingAddressEdit({dispatch, profile, navigation}) {
    const [city, setCity] = React.useState(profile.shippingAddress ? profile.shippingAddress.city  : '');
    const [cityError, setCityError] = React.useState(null);
    const [zip, setZip] = React.useState(profile.shippingAddress ? profile.shippingAddress.zip : '');
    const [zipError, setZipError] = React.useState(null);
    const [phone, setPhone] = React.useState(profile.shippingAddress ? profile.shippingAddress.phone : '');
    const [phoneError, setPhoneError] = React.useState(null);
    const [address1, setAddress1] = React.useState(profile.shippingAddress ? profile.shippingAddress.address1  : '');
    const [address2, setAddress2] = React.useState(profile.shippingAddress ? profile.shippingAddress.address2  : '');
    const [addressError, setAddressError] = React.useState(null);
    const [processing, setProcessing] = React.useState(null);
    const [success, setSuccess] = React.useState(false);
    const [error, setError] = React.useState(false);
 
    const db = firebase.firestore();

    const submit = () => {
        if(processing) {return;}
        // validate
        const ad1 = validate(address1, 'address', true);
        const ad2 = validate(address2, 'string', false);
        const ctv = validate(city, 'name', true);
        const ziv = validate(zip, 'zip', true);
        const phv = validate(phone, 'phone', false);
        if(!ad1.valid) {
            setAddress1Error(ad1.error);
            return;
        } else if(!ad2.valid) {
            setAddress2Error(ad2.error);
            return;
        } else if(!ctv.valid) {
            setCityError(ctv.error);
            return;
        } else if(!ziv.valid) {
            setZipError(ziv.error);
            return;
        } else if(!phv.valid) {
            setPhoneError(phv.error);
            return;
        }
        setProcessing(true);
        const shippingAddress = {city, address1, address2, zip, phone};
        db.doc(`users/${firebase.auth().currentUser.uid}`).update({
            shippingAddress
        }).then(() => {
            setProcessing(false);
            setSuccess(true);
            dispatch({
                type: PROFILE_INFO_CHANGED,
                payload: {...profile, shippingAddress}
            });
        }).catch(err => {
            __DEV__ ? console.error(err) : null;
            setProcessing(false);
            setError();
        });
    };

    return (
        <View style={styles.container}>
            <View style={styles.wrapper}>
                <View style={styles.row}>
                    <CustomTextInput 
                        style={styles.input} 
                        placeholder="Adresse" 
                        value={address1}
                        onChangeText={t => setAddress1(t)}
                        error={addressError}
                        autoFocus={true} />
                </View>
                <View style={styles.row}>
                    <CustomTextInput 
                        style={styles.input} 
                        placeholder="Nº Appartement" 
                        value={address2}
                        onChangeText={t => setAddress2(t)} />
                </View>
                <View style={styles.row}>
                    <View style={[styles.col, {paddingRight: 7}]}>
                        <CustomTextInput 
                            style={styles.input} 
                            placeholder="Ville" 
                            value={city}
                            onChangeText={t => setCity(t)}
                            error={cityError} />
                    </View>
                    <View style={[styles.col, {paddingLeft: 7}]}>
                        <CustomTextInput 
                            style={styles.input} 
                            placeholder="Code postal" 
                            value={zip}
                            onChangeText={t => setZip(t)}
                            error={zipError} />
                    </View>
                </View>
                <View style={styles.row}>
                    <CustomTextInput 
                        style={styles.input} 
                        placeholder="Numéro de téléphone" 
                        value={phone}
                        onChangeText={t => setPhone(t)}
                        error={phoneError} />
                </View>
            </View>
            <Button 
                loading={processing} 
                title="Enregister"
                {...AS.buttonProps}
                containerStyle={styles.button}
                onPress={submit} />
            {success && (
                <SuccessOverlay 
                    text="Adresse enregistrée"
                    onClose={() => {
                        setSuccess(false);
                        navigation.goBack();
                    }}
                    action={() => {
                        setSuccess(false);
                        navigation.goBack();
                    }} />
            )}
        </View>
    );
}

ShippingAddressEdit.navigationOptions = {
    title: 'Adresse de livraison',
    headerStyle: AS.header,
    headerTitleStyle: AS.headerTitleStyle,
    headerTintColor: 'white'
};

const mapStateToProps = state => {
    return {
        profile: state.user.profile
    }
};

export default connect(mapStateToProps)(ShippingAddressEdit);

const styles = {
    wrapper: {
        padding: 15,
        flexGrow: 2,
    },
    button: {
        marginHorizontal: 15,
        marginBottom: 15,
    },
    container: {
        flex: 1,
        backgroundColor: 'white'
    },
    row: {
        ...AS.flexRowStart,
        marginTop: 20,
    },
    input: {
        flexGrow:1
    },
    col: {
        flex:1,
    }
};