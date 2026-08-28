import React, { useState } from 'react';
import { View, Text, Platform } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import TouchableItem from '../components/common/TouchableItem';
//import Button from '../components/common/Button';
import firebase from 'react-native-firebase';
import {connect} from 'react-redux';
import { PROFILE_INFO_CHANGED, SIGNOUT_SUCCESS } from '../actions/types';
import CustomTextInput from './common/CustomTextInput';
import AS from '../styles';
import { validate, ngrams } from '../helpers';
import DeviceInfo from 'react-native-device-info';
import { Button } from 'react-native-elements';
import {APP_VERSION} from '../Const';
import * as Sentry from "@sentry/react-native";

const SignupForm = ({dispatch, onBackPress, navigation}) => {
    const [email, setEmail] = useState('');
    const [confirmEmail, setConfirmEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [phone, setPhone] = useState('');
    const [passwordVisible, setPasswordVisible] = useState(false);
    const [fetching, setFetching] = useState(false);
    const [firstNameError, setFirstnameError] = useState(null);
    const [lastnameError, setLastnameError] = useState(null);
    const [phoneError, setPhoneError] = useState(null);
    const [emailError, setEmailError] = useState(null);
    const [confirmEmailError, setConfirmEmailError] = useState(null);
    const [passwordError, setPasswordError] = useState(null);
    const [confirmPasswordError, setConfirmPasswordError] = useState(null);
    const [error, setError] = React.useState(null);
    const db = firebase.firestore();
    
    const submit = () => {
        const fnv = validate(firstName, 'name', true);
        const lnv = validate(lastName, 'name', true);
        const phv = validate(phone, 'phone', false);
        const emv = validate(email, 'email', true);
        const psv = validate(password, 'password', true);
        const cpv = validate(confirmPassword, 'password', true);
        if(!fnv.valid) {
            setFirstnameError(fnv.error);
            return;
        } else if(!lnv.valid) {
            setLastnameError(lnv.error);
            return;
        } else if(!phv.valid) {
            setPhoneError(phv.error);
            return;
        } else if(!emv.valid) {
            setEmailError(emv.error);
            return;
        } else if(!psv.valid) {
            setPasswordError(psv.error);
            return;
        } else if(!cpv.valid) {
            setConfirmPasswordError(cpv.error);
            return;
        }
        if(email !== confirmEmail) {
            setConfirmEmailError("Les adresses e-mails ne correspondant pas");
            return;           
        }
        if(password !== confirmPassword) {
            setConfirmPasswordError("Les mots de passe ne correspondant pas");
            return;           
        }
        setFetching(true);
        firebase.auth().createUserWithEmailAndPassword(email, password)
            .then(userCredentials => {
                credentials = userCredentials;
                let payload = {firstName, lastName, email, password}
                phone !== '' ? payload.phone = `${phone}` : null;
            })
            .then(response => {
                if(credentials.user) {
                    return db.collection('users').doc(credentials.user.uid).set({
                        firstName, 
                        lastName, 
                        email,
                        phone: (phone !== '' ? `${phone}` : ''), 
                        version: Platform.select({ios: APP_VERSION.ios, android: APP_VERSION.android}),
                        accountType: 'standard',
                        ngrams: ngrams(`${firstName} ${lastName}`),
                        deviceBrand: DeviceInfo.getBrand(),
                        os: DeviceInfo.getSystemName(),
                        osVersion: DeviceInfo.getSystemVersion(),
                        createdAt: firebase.firestore.Timestamp.now()
                    });
                } else {
                    throw new Error("Ooops, Une erreur est survenue");
                }
            })
            .then(response => {
                dispatch({
                    type: PROFILE_INFO_CHANGED,
                    payload: {
                        firstName, 
                        lastName,
                        phone: phone !== '' ? `${phone}` : '',
                        email, 
                        isNewUser: true
                    }
                });
                setFetching(false);
                // send email 
                if(credentials.user && credentials.additionalUserInfo.isNewUser) {
                    firebase.auth().currentUser.sendEmailVerification();
                }
                // redirect to registration
                // for new users
                navigation.navigate('Registration');
            })
            .catch(err => {
                setFetching(false);
                if(err.code) {
                    switch(err.code) {
                        case 'auth/email-already-in-use':
                            setError("Cette adresse email n'est pas disponible");
                            break;

                        case 'auth/invalid-email':
                            setError('E-mail non valide');
                            break;

                        case 'auth/weak-password':
                            setError('Mot de passe trop simple, veuillez choisir un mot de passe plus robuste');
                            break;

                        default:
                            setError('Une erreur est survenue, veuillez réessayer dans un moment');
                            break;
                    }
                } else {
                    setError('Une erreur est survenue, veuillez réessayer dans un moment');
                }
                __DEV__ ? console.log(err) : Sentry.captureException(err);
            });
    };

    return (
        <View style={[styles.container]}>
            <View style={styles.header}>
                <TouchableItem onPress={onBackPress}>
                    <View style={styles.back}>
                        <Icon name="arrow-left" size={26} color={AS.colors.dark} />
                    </View>
                </TouchableItem>
                <Text style={styles.headerTilte}>Inscription</Text>
            </View>
            <View style={styles.formWrapperStyle}>
                {error && (
                    <Text style={styles.error}>{error}</Text>
                )}
                <CustomTextInput 
                    value={firstName} 
                    placeholder="Prénom"
                    onChangeText={(text) => setFirstName(text)}
                    style={styles.input}
                    error={firstNameError}
                    onBlur={() => {
                        const validation = validate(firstName, "name", true);
                        !validation.valid ? 
                            setFirstnameError(validation.error) 
                            : (firstNameError ? setFirstnameError(null) : null);
                    }}  />
                <CustomTextInput 
                    value={lastName} 
                    placeholder="Nom"
                    onChangeText={(text) => setLastName(text)}
                    style={styles.input}
                    error={lastnameError}
                    onBlur={() => {
                        const validation = validate(lastName, "name", true);
                        !validation.valid ? 
                            setLastnameError(validation.error) 
                            : (lastnameError ? setLastnameError(null) : null);
                    }} />
                <CustomTextInput 
                    value={email} 
                    placeholder="Email"
                    keyboardType="email-address"    
                    autoCapitalize="none"
                    onChangeText={(text) => setEmail(text)}
                    style={styles.input}
                    error={emailError}
                    onBlur={() => {
                        const validation = validate(email, "email", true);
                        !validation.valid ? 
                            setEmailError(validation.error) 
                            : (emailError ? setEmailError(null) : null);
                    }}  />
            <CustomTextInput 
                    value={confirmEmail} 
                    placeholder="confirmer l'e-mail"
                    keyboardType="email-address"    
                    autoCapitalize="none"
                    onChangeText={(text) => setConfirmEmail(text)}
                    style={styles.input}
                    error={confirmEmailError}
                    onBlur={() => {
                        const validation = validate(confirmEmail, "email", true);
                        !validation.valid ? 
                            setEmailError(validation.error) 
                            : (confirmEmailError ? setConfirmEmailError(null) : null);
                    }}  />
                <CustomTextInput 
                    value={phone} 
                    placeholder="Numéro de téléphone (Facultatif)"
                    onChangeText={(text) => setPhone(text)}
                    style={[styles.input]}
                    error={phoneError}
                    onBlur={() => {
                        const validation = validate(phone, "phone", false);
                        !validation.valid ? 
                            setPhone(validation.error) 
                            : (phoneError ? setPhoneError(null) : null);
                    }} />
                <View>
                    <CustomTextInput 
                        value={password}
                        placeholder="Mot de passe"
                        secureTextEntry={!passwordVisible}
                        onChangeText={(text) => setPassword(text)}
                        style={styles.input}
                        autoCapitalize="none"
                        error={passwordError}
                        onBlur={() => {
                            const validation = validate(password, "password", true);
                            !validation.valid ? 
                                setPasswordError(validation.error) 
                                : (passwordError ? setPasswordError(null) : null);
                        }}  />
                    <TouchableItem onPress={() => setPasswordVisible(!passwordVisible)}>
                        <View style={styles.inputIconStyle}>
                            <Icon 
                                name={passwordVisible ? "eye-outline" : "eye-off-outline"} 
                                color={AS.colors.regular} 
                                size={20} />
                        </View>
                    </TouchableItem>               
                </View>
                <View>
                    <CustomTextInput 
                        value={confirmPassword} 
                        placeholder="Confirmez le mot de passe"
                        secureTextEntry={!passwordVisible}
                        onChangeText={(text) => setConfirmPassword(text)}
                        style={styles.input}
                        autoCapitalize="none"
                        error={confirmPasswordError}
                        onBlur={() => {
                            const validation = validate(confirmPassword, "password", true);
                            !validation.valid ? 
                                setConfirmPasswordError(validation.error) 
                                : (confirmPasswordError ? setConfirmPasswordError(null) : null);
                        }}   />
                    <TouchableItem onPress={() => setPasswordVisible(!passwordVisible)}>
                        <View style={styles.inputIconStyle}>
                            <Icon 
                                name={passwordVisible ? "eye-outline" : "eye-off-outline"} 
                                color={AS.colors.regular} 
                                size={20} />
                        </View>
                    </TouchableItem>               
                </View>
                <Button 
                    loading={fetching}
                    title="S'inscrire" 
                    onPress={submit}
                    titleStyle={{...AS.regular, color: 'white'}}
                    buttonStyle={{backgroundColor: AS.colors.primary}}
                    containerStyle={{marginTop: 15}} />
                <Text style={styles.policy}>En vous inscrivant, vous acceptez nos conditions d'utilisation, notre politique de données et notre politique de cookies. Vous pouvez recevoir des notifications par SMS de notre part.</Text>
            </View>
        </View>        
    );
};

export default connect()(SignupForm);

const styles = {
    container: {
        flex: 1,
    },
    inputIconStyle: {
        position: 'absolute',
        right: 0,
        top: 25,
        height: '100%',
        alignItems: 'center',
        paddingHorizontal: 10,
    },
    formWrapperStyle: {
        paddingHorizontal: 15,
    },
    header: {
        paddingVertical: 10,
        ...AS.flexRowStart
    },
    back: {
        width: 50,
        height: 50,
        ...AS.centered
    },
    headerTilte: {
        fontFamily: AS.fonts.bold,
        fontSize: 18,
        color: AS.colors.dark,
    },
    input: {
        marginTop: 10,
    },
    policy: {
        fontFamily: AS.fonts.regular,
        fontSize: 13,
        color: AS.colors.grayDark,
        marginTop: 10
    },
    itemStyle: {
        paddingHorizontal: 15,
        paddingVertical: 10,
        fontSize: 15,
        color: AS.colors.regular,
        fontFamily: AS.fonts.regular
    },
    error: {
        ...AS.regular,
        color: AS.colors.red,
        marginVertical: 15
    }
};
