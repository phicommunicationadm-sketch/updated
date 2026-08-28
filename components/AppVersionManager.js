import React, {useEffect, useState} from 'react';
import {Modal, View, Text, Platform, Linking} from 'react-native';
import AS from '../styles';
import firebase from 'react-native-firebase';
import { APP_VERSION } from '../Const';
import * as Sentry from "@sentry/react-native";
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Button } from 'react-native-elements';

// TODO: change links
const AppVersionManager = ({}) => {
    const [visible, setVisible] = useState(false);

    const db = firebase.firestore();
    useEffect(() => {
        const version = Platform.OS === 'android' ? APP_VERSION.android : APP_VERSION.ios;
        db.collection('versions').doc(version)
            .get()
            .then(snap => {
                if(snap.data() && snap.data().status === 'deprecated') {
                    setVisible(true);
                }
            })
            .catch(err => {
                __DEV__ && console.log(err);
            });
    }, []);

    const redirect = () => {
        const url = Platform.OS === 'android' ?
                `http://play.google.com/store/apps/details?id=com.phi`
                : `itms-apps://itunes.apple.com/us/app/phi-communication/id1499237994?l=fr&ls=1`;
        Linking.canOpenURL(url)
            .then(response => {
                response && Linking.openURL(url);
            }).catch(err => {
                __DEV__ ? console.log(err) : Sentry.captureException(err);
            });
    };

    return (
        <Modal 
            visible={visible} 
            onRequestClose={() => null}
            animationType="slide">
            <View style={styles.container}>
                <View style={styles.main}>
                    <Icon name="alert-decagram-outline" size={120} color={AS.colors.primary} style={{alignSelf: 'center'}} />
                    <Text style={styles.title}>Mettez à jour l'application!</Text>
                    <Text style={styles.text}>Cette version de l'application n'est plus prise en charge, veuillez télécharger la dernière version pour profiter de toutes les nouvelles fonctionnalités et amélioration des performances.</Text>
                    <Button 
                        title="Mettre à jour"
                        {...AS.buttonProps}
                        containerStyle={styles.button}
                        onPress={redirect} />
                </View>
            </View>
        </Modal>
    );
};

export default AppVersionManager;

const styles = {
    container: {
        flex: 1,
        backgroundColor: 'white',
        ...AS.centered
    },
    title: {
        fontFamily: AS.fonts.black,
        fontSize: 25,
        color: AS.colors.dark,
        marginTop: 30
    },
    text: {
        ...AS.regular,
        fontSize: 18
    },
    button: {
        marginTop: 30,
    },
    main: {
        paddingHorizontal: 20,
    }
};