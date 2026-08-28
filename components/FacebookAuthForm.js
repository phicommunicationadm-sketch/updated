import React, {useState, useEffect} from 'react';
import {View, Text, Dimensions, Platform, Alert} from 'react-native';
import AS from '../styles';
import LinearGradient from 'react-native-linear-gradient';
import Button from './common/Button';
import TouchableItem from './common/TouchableItem';
import LottieView from 'lottie-react-native';
import {LoginManager, AccessToken} from 'react-native-fbsdk';
import firebase from 'react-native-firebase';
import {connect} from 'react-redux';
import { PROFILE_INFO_CHANGED, SIGNOUT_SUCCESS, REGISTRATION_COMPLETED } from '../actions/types';
import DeviceInfo from 'react-native-device-info';
import { APP_VERSION } from '../Const';
import * as Sentry from "@sentry/react-native";
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {ngrams} from '../helpers';
import Video from 'react-native-video';

const FacebookAuthForm = ({navigation, onPress, dispatch, current, fb_auth_allowed}) => {
    const [fetching, setFetching] = useState(false);
    const [visible, setVisible] = useState(current === 0);
    const [ready, setReady] = useState(true);
    const db = firebase.firestore();

    LoginManager.logOut();
    const facebookLogin = async () => {
        setFetching(true);
        try {
            const result = await LoginManager.logInWithPermissions(['public_profile', 'email']);
            if (result.isCancelled) {
                setFetching(false);
                throw new Error('User cancelled request'); 
            } else if(result.declinedPermissions.includes("email")) {
                setFetching(false);
                throw new Error('Email is required');                 
            }
            const data = await AccessToken.getCurrentAccessToken();
            if (!data) {
                setFetching(false);
                throw new Error('Something went wrong obtaining the users access token');            
            }
            const credential = firebase.auth.FacebookAuthProvider.credential(data.accessToken);
            const firebaseUserCredential = await firebase.auth().signInWithCredential(credential);
            // check if new user 
            const {first_name, last_name, email, picture, id} = firebaseUserCredential.additionalUserInfo.profile;
            if(firebaseUserCredential.additionalUserInfo.isNewUser) {
                // save profile
                const userData = await db.collection('users').doc(firebaseUserCredential.user.uid).set({
                    firstName: first_name, 
                    lastName: last_name,
                    email,
                    createdAt: firebase.firestore.Timestamp.now(),
                    version: Platform.select({ios: APP_VERSION.ios, android: APP_VERSION.android}),
                    accountType: 'standard',
                    ngrams: ngrams(`${first_name} ${last_name}`),
                    deviceBrand: DeviceInfo.getBrand(),
                    os: DeviceInfo.getSystemName(),
                    osVersion: DeviceInfo.getSystemVersion(),
                });
                dispatch({
                    type: PROFILE_INFO_CHANGED,
                    payload: {
                        avatar: firebaseUserCredential.user.photoURL,
                        firstName: first_name, 
                        lastName: last_name,
                        email, 
                        isNewUser: true,
                        provider: "facebook"
                    }
                });
                // redirect to registration
                // for new users
                navigation.navigate('Registration');
            } else {
                // get profile info
                const profile = await db.collection('users').doc(firebaseUserCredential.user.uid).get();
                dispatch({
                    type: PROFILE_INFO_CHANGED,
                    payload: {
                        ...profile.data(), 
                        avatar: firebaseUserCredential.user.photoURL,
                        provider: "facebook"
                    }
                });
                if(profile.data().completed) {
                    dispatch({
                        type: REGISTRATION_COMPLETED
                    });
                    // Redirect to home
                    navigation.navigate('Home');
                } else {
                    // redirect to registration
                    // for uncompleted rg users
                    navigation.navigate('Registration');
                }
            }
        } catch (e) {
            __DEV__ ? console.error(e) : Sentry.captureException(e);
            if(firebase.auth().currentUser) {
                firebase.auth().signOut()
                    .then(() => {
                        dispatch({
                            type: SIGNOUT_SUCCESS
                        });
                    })
                    .catch(err => {
                        __DEV__ ? console.log(err) : Sentry.captureException(err);
                    });
            }
            Alert.alert("Error", "Ooops, something went wrong, please try again later or sign up using an email address");
            setFetching(false);
        }
    }

    useEffect(() => {
        if(current !== 0) {
            setVisible(false);
            __DEV__ && console.log('lottive paused');
        } else {
            setVisible(true);
        }
    }, [current]);

    const {width: availableWidth, height} = Dimensions.get('window');
    const fb_enabled = Platform.select({
        android: true,
        ios: fb_auth_allowed
    });

    return (
        <View style={styles.container}>
            <Video
                disableBack={true}
                disableVolume={true}
                disableFullscreen={true}
                controlTimeout={2000}
                disableSeekbar={true}
                disableTimer={true}
                disablePlayPause={true}
                resizeMode="cover"
                source={require('../assets/videos/app-intro.mp4')} 
                style={{width: availableWidth, height}}
                paused={false}
                muted={true}
                minLoadRetryCount={5}
                repeat={true}
                showOnStart={false}
                onLoad={() => null}
                bufferConfig={{
                    minBufferMs: 1000,
                    maxBufferMs: 10000,
                    bufferForPlaybackMs: 1000,
                    bufferForPlaybackAfterRebufferMs: 2000
                }}  />
            <View style={styles.formWrapper}>
                <LinearGradient 
                    colors={['rgba(0, 0, 0, 0)', 'rgba(0, 0, 0, 0.97)']} 
                    style={styles.gradient}>
                    <View style={{width: availableWidth, height: (availableWidth / 1.33)}} />
                    <Text style={styles.title}>Rejoignez PHI</Text>
                    <Text style={styles.text}>Créez votre compte rapidement pour profiter de tous les avantages</Text>
                    {fb_enabled ? (
                        <Button 
                            text="Se connecter avec Facebook"
                            leftIcon="facebook"
                            leftIconColor="white"
                            leftIconSize={24}
                            textStyle={{fontSize: 18, fontFamily: AS.fonts.regular,}}
                            style={styles.facebook}
                            onPress={facebookLogin} />
                    ) : (
                        <Button 
                            text="Créer un compte"
                            leftIcon="login"
                            leftIconColor="white"
                            leftIconSize={24}
                            textStyle={{fontSize: 18, fontFamily: AS.fonts.regular,}}
                            style={{backgroundColor: AS.colors.primary}}
                            onPress={() => onPress(2)} />
                    )}
                    <View style={styles.bottomWrapper}>
                        <Text style={[AS.regular, {textAlign: 'center', color: 'white'}]}>
                            {fb_enabled ? "Ou utiliser votre e-mail" : "Vous avez déjà un compte?"}
                        </Text>
                        <View style={AS.flexRowStart}>
                            <TouchableItem style={[styles.bottomText]} onPress={() => onPress(1)}>
                                <Text style={[styles.bottomText, {borderRightColor: AS.colors.gray, borderRightWidth: 1}]}>Se connecter</Text>
                            </TouchableItem>
                            <TouchableItem style={styles.bottomText} onPress={() => onPress(2)}>
                                <Text style={styles.bottomText}>S'inscrire</Text>
                            </TouchableItem>
                        </View>
                    </View>
                </LinearGradient>
            </View>
        </View>
    );
};

const mapStateToProps = state => {
    return {
        fb_auth_allowed: state.app.config.fb_auth_allowed
    }
};

export default connect(mapStateToProps)(FacebookAuthForm);

const styles = {
    formWrapper: {
        position: 'absolute',
        bottom: 0,
        left: 0, 
        right: 0,
        top: 0,
    },
    gradient: {
        paddingHorizontal: 30,
        flex: 1,
        alignItems: 'center',
    },
    title: {
        fontFamily: AS.fonts.bold,
        color: "white",
        fontSize: 26,
    },
    text: {
        fontFamily: AS.fonts.regular,
        color: "white",
        fontSize: 18,
        textAlign: 'center',
        marginBottom: 15,
    },
    facebook: {
        marginTop: 15, 
        backgroundColor: "#4267b2"
    },
    bottomWrapper: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0
    },
    bottomText: {
        fontFamily: AS.fonts.bold,
        fontSize: 16,
        color: 'white',
        flex: 1,
        textAlign: 'center',
        paddingVertical: 5,
        marginVertical: 20,
    },
    container: {
        flex: 1
    },
    close: {
        position: 'absolute',
        width: 50,
        height: 50,
        ...AS.centered
    }
};