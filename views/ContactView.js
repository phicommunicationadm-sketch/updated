import React, {useState} from 'react';
import {View, Text, ScrollView, ToastAndroid, Alert, Platform} from 'react-native';
import AS from '../styles';
import CustomTextInput from '../components/common/CustomTextInput';
import { validate } from '../helpers';
import firebase from 'react-native-firebase';
import { Button } from 'react-native-elements';
import * as Sentry from "@sentry/react-native";
//import SuccessModal from '../components/SuccessModal';

const ContactView = ({navigation}) => {
    const [title, setTitle] = useState('');
    const [body, setBody] = useState('');
    const [bodyError, setBodyError] = useState(null);
    const [sending, setSending] = useState(false);

    const db = firebase.firestore();
    const submit = () => {
        const validation = validate(body, 'text', true);
        if(!validation.valid) {
            setBodyError(validation.error);
            return;
        }
        setSending(true);
        const user = firebase.auth().currentUser;
        db.collection('support').add({
            userId: user.uid,
            title,
            body,
            createdAt: firebase.firestore.Timestamp.now()
        }).then(() => {
            setSending(false);
            setBody('');
            setTitle('');
            Platform.OS === 'android' ? 
                ToastAndroid.show("Demande envoyée", ToastAndroid.LONG)
                : Alert.alert("Opération réussie", "Demande envoyée");
        }).catch(err => {
            __DEV__ ? console.log(err) : Sentry.captureException(err);
            setSending(false);
            Platform.OS === 'android' ? 
                ToastAndroid.show("Une erreur est survenue, veuillez réessayer plus tard", ToastAndroid.LONG)
                : Alert.alert("Erreur", "Une erreur est survenue, veuillez réessayer plus tard");
        });
    };

    return (
        <View style={AS.container}>
            <ScrollView 
                style={AS.container} 
                contentContainerStyle={styles.container}>
                <View style={styles.header}>
                    <Text style={AS.title}>Nous sommes là pour vous aider</Text>
                    <Text style={styles.details}>Vous avez une question? Nous sommes là 24/7 pour vous aider. Nous vous répondrons par e-mail dès que possible.</Text>
                </View>
                <CustomTextInput placeholder="Objet" value={title} onChangeText={t => setTitle(t)} />
                <CustomTextInput 
                    placeholder="Votre question" 
                    onChangeText={t => setBody(t)}
                    multiline={true}
                    numberOfLines={4}
                    style={styles.textInput}                    
                    error={bodyError}
                    onBlur={() => {
                        const validation = validate(body, 'text', true);
                        !validation.valid ? 
                            setBodyError(validation.error) : (!validation.valid ? setBodyError(null) : null)
                    }} />
                <Button 
                    loading={sending} 
                    style={styles.button} 
                    title="Envoyer"
                    {...AS.buttonProps}
                    containerStyle={{marginTop: 15}}
                    onPress={submit} />
                <View style={styles.infoWrapper}>
                    <Text style={styles.info}>Vous pouvez aussi nous contacter par e-mail à l'adresse </Text>
                    <Text style={[styles.info, {color: AS.colors.link}]}>contact@phicommunication.com</Text>
                </View>
            </ScrollView>
        </View>
    );
};

ContactView.navigationOptions = {
    title: 'Contact',
    headerStyle: AS.header,
    headerTitleStyle: AS.headerTitleStyle,
    headerTintColor: 'white'
};

export default ContactView;

const styles = {
    container: {
        padding: 15
    },
    modalText: {
        ...AS.regular,
        paddingHorizontal: 30,
        textAlign: 'center'
    },
    button: {
        marginTop: 15
    },
    header: {
        paddingVertical: 15,
    },
    details: {
        ...AS.regular,
        color: AS.colors.grayDark
    },
    info: {
        ...AS.regular,
        color: AS.colors.gray,
        fontSize: 14
    },
    infoWrapper: {
        marginVertical: 15,
        borderTopWidth: 1,
        paddingTop: 15,
        borderTopColor: AS.colors.grayLight
    },
    textInput: {
        textAlignVertical: 'top', 
        marginTop: 15,
        minHeight: Platform.OS === 'ios' ? 80 : 'auto',
        maxHeight: 150
    }
};