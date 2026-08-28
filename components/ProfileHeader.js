import React, { useState } from 'react';
import { View, Text, ToastAndroid, Platform , Animated} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import TouchableItem from './common/TouchableItem';
import AS from '../styles';
import {connect} from 'react-redux';
import Avatar from './common/Avatar';
import BottomSheet from './common/BottomSheet';
import ImagePicker from 'react-native-image-crop-picker';
import firebase from 'react-native-firebase';
import { PROFILE_INFO_CHANGED } from '../actions/types';
import * as Sentry from "@sentry/react-native";

const HEADER_HEIGHT = 200 - 56;

const ProfileHeader = ({profile, dispatch, animatedValue}) => {
    const [visible, setVisible] = useState(false);
    const [fetching, setFetching] = useState(false);

    const params = {
        width: 480,
        height: 480,
        cropping: true,
        compressImageQuality: 0.8,
        mediaType: 'photo',
        compressImageMaxHeight: 800, 
        compressImageMaxWidth: 800
    };

    const db = firebase.firestore();

    const openCamera = () => {
        setVisible(false);
        ImagePicker.openCamera({...params, useFrontCamera: true,})
            .then(image => {
                upload(image);
            }).catch(err => {
                __DEV__ ? console.log(err) : Sentry.captureException(err);
            });        
    };

    const openGallery = () => {
        setVisible(false);
        ImagePicker.openPicker(params)
            .then(image => {
                upload(image);                
            }).catch(err => {
                __DEV__ ? console.log(err) : Sentry.captureException(err);
            }); 
    };

    const upload = (data) => {
        setFetching(true);
        const user = firebase.auth().currentUser;
        const profilePictureRef = firebase.storage().ref(`avatar/${user.uid}-${Date.now()}.jpg`);
        const metadata = {
            contentType: 'image/jpeg',
            cacheControl: 'public, max-age=31536000',
        };          
        profilePictureRef.putFile(data.path, metadata)
            .then(response => {
                uploadResult = response;
                if(response.state === "success") {
                    return user.updateProfile({photoURL: response.downloadURL});
                } else {
                    throw "Error";
                }
            })
            .then(() => {
                return db.doc(`users/${firebase.auth().currentUser.uid}`).update({
                    avatar: uploadResult.downloadURL
                });
            })
            .then((r) => {
                setFetching(false);
                dispatch({
                    type: PROFILE_INFO_CHANGED,
                    payload: {...profile, avatar: uploadResult.downloadURL}
                });
                Platform.OS === 'android' ? ToastAndroid.show("Photo de profil mise à jour", ToastAndroid.SHORT) : null;
            })
            .catch(err => {
                __DEV__ ? console.log(err) : Sentry.captureException(err);
                setFetching(false);
            });
    };

    const offsetAnim = new Animated.Value(0);
    const clampedScroll = Animated.diffClamp(
            Animated.add(
                animatedValue.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, 1],
                    extrapolateLeft: 'clamp',
                }),
                offsetAnim,
            ),
            0,
            HEADER_HEIGHT,
        )

    const animatedStyles = {
        transform: [{
            translateY: clampedScroll.interpolate({
                inputRange: [0, HEADER_HEIGHT],
                outputRange: [0, -HEADER_HEIGHT],
                useNativeDriver: true
            })
        }],
    };

    const opacity = clampedScroll.interpolate({
        inputRange: [0, HEADER_HEIGHT],
        outputRange: [1, 0],
        useNativeDriver: true    
    });

    return profile ? (
        <Animated.View style={[styles.container, animatedStyles]}>
            <Animated.View style={[AS.flexRowStart, {opacity}]}>
                <View>
                    <Avatar url={profile.avatar} fetching={fetching} />
                    {!fetching && <TouchableItem onPress={() => setVisible(true)}>
                        <View style={styles.edit}>
                            <Icon name="pencil" size={20} color="white" />
                        </View>
                    </TouchableItem>}
                </View>
                <View style={styles.infoWrapper}>
                    <Text style={styles.name}>{`${profile.firstName} ${profile.lastName}`}</Text>
                    <Text style={styles.info}>{}</Text>
                </View>
            </Animated.View>
            <BottomSheet 
                height={250}
                isOpen={visible}
                title="Edit your profile picture" 
                onClose={() => null}
                cancellable={true}>
                <View style={AS.container}>
                    <TouchableItem key="AA" onPress={openCamera}>
                        <View style={styles.itemWrapperStyle}>
                            <Text style={styles.itemTextStyle}>Prendre une photo</Text>
                            <Icon name="chevron-right" size={20} color={AS.colors.gray} />
                        </View>
                    </TouchableItem>
                    <TouchableItem key="AB" onPress={openGallery}>
                        <View style={styles.itemWrapperStyle}>
                            <Text style={styles.itemTextStyle}>Choisir dans la galerie</Text>
                            <Icon name="chevron-right" size={20} color={AS.colors.gray} />
                        </View>
                    </TouchableItem>                    
                </View>
            </BottomSheet>
        </Animated.View>
    ) : null;
};

const mapStateToProps = state => {
    return {
        profile: state.user.profile,
    };
};

export default connect(mapStateToProps)(ProfileHeader);

const styles = {
    container: {
        paddingVertical: 50,
        paddingHorizontal: 20,
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        backgroundColor: '#009688',
        elevation: 1
    },
    name: {
        fontFamily: AS.fonts.bold,
        fontSize: 20,
        lineHeight: 23,
        color: 'white'
    },
    info: {
        fontFamily: AS.fonts.regular,
        fontSize: 16,
        color: AS.colors.grayDark
    },
    infoWrapper: {
        paddingHorizontal: 15
    },
    edit: {
        width: 32,
        height: 32,
        borderRadius: 16,
        ...AS.centered,
        position: 'absolute',
        bottom: 5,
        right: 0,
        backgroundColor: AS.colors.secondary
    },
    itemWrapperStyle: {
        paddingVertical: 13,
        paddingHorizontal: 20,
        ...AS.flexRowStart
    },
    itemTextStyle: {
        fontSize: 16,
        flex: 2,
        fontFamily: AS.fonts.regular,
        color: AS.colors.regular
    }
};
