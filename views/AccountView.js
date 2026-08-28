import React, {useState, useEffect} from 'react';
import {View, Text, ScrollView, ToastAndroid, Alert, Platform} from 'react-native';
import { connect } from 'react-redux';
import AS from '../styles';
import CustomTextInput from '../components/common/CustomTextInput';
import RestrictedInput from '../components/common/RestrictedInput';
import DateTimePicker from '@react-native-community/datetimepicker';
import RadioInput from '../components/common/RadioInput';
import moment from 'moment';
import firebase from 'react-native-firebase';
import { PROFILE_INFO_CHANGED, CUSTOMER_ID_CHANGED } from '../actions/types';
import * as Sentry from "@sentry/react-native";
import { validate, ngrams } from '../helpers';
import { Button } from 'react-native-elements';

const AccountView = ({navigation, user, profile, dispatch}) => {
    const [firstName, setFirstName] = useState(profile.firstName);
    const [lastName, setLastName] = useState(profile.lastName);
    const [firstNameError, setFirstNameError] = useState(null);
    const [lastNameError, setLastNameError] = useState(null);
    const [phone, setPhone] = useState(profile.phone);
    const [gender, setGender] = useState(profile.gender);
    // handle diff between firesotre date fomate
    // and widget date format
    const _dob = profile.dob && (typeof(profile.dob) === 'object' && 'seconds' in profile.dob) ? (profile.dob.seconds * 1000) : profile.dob;
    const [dob, setDob] = useState(_dob);
    const [dobVisible, setDobVisible] = useState(false);
    const [fetching, setFetching] = useState(false);

    const db = firebase.firestore();

    const save = async () => {
        const fnv = validate(firstName, 'name', true);
        const lnv = validate(lastName, 'name', true);
        if(!fnv.valid) {
            setFirstNameError(fnv.error);
            return;
        } else if(!lnv.valid) {
            setLastNameError(lnv.error);
            return;
        }
        setFetching(true);
        db.doc(`users/${firebase.auth().currentUser.uid}`)
            .update({
                firstName,
                lastName,
                phone,
                gender,
                dob,
                ngrams: ngrams(`${firstName} ${lastName}`)
            })
            .then(response => {
                setFetching(false);
                dispatch({
                    type: PROFILE_INFO_CHANGED,
                    payload: {...profile, firstName, lastName, dob, gender, phone}
                });
                Platform.OS === 'android' ? 
                    ToastAndroid.show("Les modifications ont été enregistrées", ToastAndroid.LONG)
                    : Alert.alert("Opération réussie", "Les modifications ont été enregistrées");
            })
            .catch(err => {
                __DEV__ ? console.log(err) : Sentry.captureException(err);
                Platform.OS === 'android' ? 
                    ToastAndroid.show("Une erreur est survenue, veuillez réessayer plus tard", ToastAndroid.LONG)
                    : Alert.alert("Erreur", "Une erreur est survenue, veuillez réessayer plus tard");
                setFetching(false);
            });
    };

    return (
        <View style={AS.container}>
            <ScrollView style={styles.container}>
                <View style={[styles.encard, {marginTop: 10}]}>
                    <View style={styles.titleWrapper}>
                        <Text style={styles.title}>Profil</Text>
                    </View>
                    <View style={styles.row}>
                        <CustomTextInput 
                            placeholder="Prénom" 
                            style={[styles.input, {marginRight: 5}]} 
                            value={firstName} 
                            onChangeText={t => setFirstName(t)}
                            error={firstNameError}
                            onBlur={() => {
                                const validation = validate(firstName, 'name', true);
                                !validation.valid ? setFirstNameError(validation.error) : (firstNameError ? setFirstNameError(null) : null);
                            }} />
                        <CustomTextInput 
                            placeholder="Nom" 
                            style={[styles.input, {marginLeft: 5}]} 
                            value={lastName} 
                            onChangeText={t => setLastName(t)}
                            error={lastNameError}
                            onBlur={() => {
                                const validation = validate(lastName, 'name', true);
                                !validation.valid ? setLastNameError(validation.error) : (lastNameError ? setLastNameError(null) : null);
                            }} />                    
                    </View>
                    <View style={styles.row}>
                        <RestrictedInput label={dob ? moment(dob).format('YYYY-MM-DD') : ''} style={styles.input} placeholder="Date de naissance" onPress={() => setDobVisible(true)} />
                    </View>
                    <View style={styles.row}>
                        <View style={[AS.flexRowStart, {flex: 1}]}>
                            <RadioInput isChecked={gender === "male"} style={{marginTop: 10,}} onChange={() => setGender("male")} />
                            <Text style={AS.regular}>Homme</Text>
                        </View>
                        <View style={[AS.flexRowStart, {flex: 1}]}>
                            <RadioInput isChecked={gender === "female"} style={{marginTop: 10,}} onChange={() => setGender("female")}  />
                            <Text style={AS.regular}>Femme</Text>
                        </View>
                    </View>
                </View>
            </ScrollView>
            {dobVisible && (
                <DateTimePicker 
                    mode="date"
                    value={dob || new Date()}
                    display="calendar"
                    onChange={(e, date) => {
                        setDob(date);
                        setDobVisible(false);
                    }} />                
            )}
            <View style={styles.buttonWrapper}>
                <Button 
                    loading={fetching}
                    title="Enregistrer les modifications"
                    {...AS.buttonProps}
                    onPress={save} />
            </View>
        </View>
    );
};
/**
 *                 <View style={styles.encard}>
                    <View style={styles.titleWrapper}>
                        <Text style={styles.title}>Account info</Text>
                    </View>
                    <TouchableItem onPress={() => navigation.navigate("EmailUpdate")}>
                        <View style={styles.itemWrapper}>
                            <Text style={AS.regular}>Change email address</Text>
                            <Icon name="chevron-right" size={18} color={AS.colors.gray} />
                        </View>
                    </TouchableItem>
                    <TouchableItem onPress={() => navigation.navigate("PasswordUpdate")}>
                        <View style={styles.itemWrapper}>
                            <Text style={AS.regular}>Change password</Text>
                            <Icon name="chevron-right" size={18} color={AS.colors.gray} />
                        </View>
                    </TouchableItem>
                </View>
 */

AccountView.navigationOptions = {
    title: 'Mon compte',
    headerStyle: AS.header,
    headerTitleStyle: AS.headerTitleStyle,
    headerTintColor: 'white'
};

const mapStateToProps = state => {
    return {
        user: state.user.user,
        profile: state.user.profile
    };
};

export default connect(mapStateToProps)(AccountView);

const styles = {
    encard: {
        backgroundColor: 'white',
        paddingHorizontal: 15,
        paddingVertical: 15,
        elevation: 1,
        marginBottom: 10,
    },
    title: {
        fontFamily: AS.fonts.bold,
        color: AS.colors.dark,
        fontSize: 15
    },
    titleWrapper: {
        paddingBottom: 10,
        borderBottomColor: AS.colors.grayLight,
        borderBottomWidth: 1,
    },
    container: {
        flex:1,
        backgroundColor: AS.colors.grayLight
    },
    input: {
        flex: 1
    },
    row: {
        ...AS.flexRowStart,
        marginTop: 20,
    },
    itemWrapper: {
        paddingVertical: 10,
        ...AS.flexRowBetween
    },
    buttonWrapper: {
        backgroundColor: 'white',
        paddingVertical: 10,
        paddingHorizontal: 15,
        borderTopColor: AS.colors.border,
        elevation: 10,
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0
    }
};