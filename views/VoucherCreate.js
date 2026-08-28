import React from 'react';
import { View, Text, Dimensions, ActivityIndicator } from "react-native";
import AS from '../styles';
import {connect} from 'react-redux';
import QRCodeScanner from 'react-native-qrcode-scanner';
import {RNCamera} from 'react-native-camera';
import firebase from 'react-native-firebase';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Button } from 'react-native-elements';
import { moneyFormat } from '../helpers';
import LottieView from 'lottie-react-native';
import TouchableItem from '../components/common/TouchableItem';
const qs = require('query-string');

const VoucherCreate = ({navigation}) => {
    const [ready, setReady] = React.useState(false);
    const [code, setCode] = React.useState(null);
    const [error, setError] = React.useState(null);
    const [checking, setChecking] = React.useState(false);
    const [checkError, setCheckError] = React.useState(null);
    const [valid, setValid] = React.useState(false);
    const [confirming, setConfirming] = React.useState(false);
    const [paid, setPaid] = React.useState(false);
    const [paymentError, setPaymentError] = React.useState(null);

    const onRead = (e) => {
        const re = /^phi:\/\/code\/amt=([0-9]*)&bid=([a-zA-Z0-9]*)&uid=([a-zA-Z0-9]*)&id=([a-zA-Z0-9]*)/gi;
        if(re.test(e.data)) {
            let _code = e.data.replace('phi://code/', '');
            setCode(
                qs.parse(_code, {parseNumbers: true})
            );
            error ? setError(null) : null;
        } else {
            setError('Code erroné');
        }
    };

    const updateCode = (status = 'scaned') => {
        db.doc(`qrcodes/${code.id}`).update({
            status,
            userId: firebase.auth().currentUser.uid
        }).catch(err => {
            __DEV__ ? console.error(err) : null;
        });
    };

    const db = firebase.firestore();
    let listener;

    const validateCode = () => {
        if(checking) {return;}
        setChecking(true);
        listener = db.doc(`qrcodes/${code.id}`)
            .onSnapshot(snap => {
                if(snap.exists) {
                    if((new Date() - new Date(snap.data().createdAt.seconds * 1000) < 60000) 
                    && snap.data().status !== 'expired') {
                        setValid(true);
                    } else {
                        setCheckError("Ce code est erroné, le délai d'attente est dépassé");
                        listener();
                    }
                } else {
                    setCheckError("Ce code est erroné");
                    listener();
                }
                checking ? setChecking(false) : null;
            }, err => {
                __DEV__ ? console.error(err) : null;
                setCheckError("Une erreur est survenue, veuillez réessayer dans un moment");
                checking ? setChecking(false) : null;
                listener();
            })
    };

    React.useEffect(() => {
        if(code) {
            validateCode();
        }
    }, [code]);

    React.useEffect(() => {
        if(valid) {
            updateCode('scaned');
        }
    }, [valid]);

    React.useEffect(() => {
        setTimeout(() => setReady(true), 200);
        return () => {
            listener ? listener() : null;
        }
    }, []);

    const confirm = () => {
        if(confirming) {return;}
        setConfirming(true);
        // update qdcode status 
        // will trigger cloud functions
        // create order + update credit + notifications
        db.doc(`qrcodes/${code.id}`).update({
            status: 'used'
        }).then(() => {
            setPaid(true);
            setConfirming(false);
        }).catch(err => {
            __DEV__ ? console.error(err) : null;
            setPaymentError("Une erreur est survenue. Impossible de compléter le paiement, veuillez réessayer dans un moment");
            setConfirming(false);
        })
    };

    const {width, height} = Dimensions.get('window');

    return ready && (
        <View style={AS.container}>
            {!code ? (
                <React.Fragment>
                    <QRCodeScanner 
                        reactivate={true}
                        onRead={onRead}
                        flashMode={RNCamera.Constants.FlashMode.auto}
                        showMarker={true} 
                        containerStyle={{flex: 1}}
                        cameraStyle={{width, height}}
                        markerStyle={{borderColor: 'white', borderStyle: 'dashed', borderWidth: 3, borderRadius: 5}} />
                    <View style={styles.statusWrapper}>
                        <Text style={styles.statusText}>{error ? error : "En attente du QR code..."}</Text>
                    </View>
                    <TouchableItem onPress={() => navigation.goBack()}>
                        <View style={{position: 'absolute', top: 50, left: 10, width: 50, height: 50, ...AS.centered}}>
                            <Icon name="close" color="white" size={30} />
                        </View>
                    </TouchableItem>
                </React.Fragment>
            ) : (checking && code.status === 'pending' ? (
                <View style={[styles.container, AS.centered]}>
                    <ActivityIndicator animating={true} color={AS.colors.primary} size="large" />
                    <Text style={styles.infoText}>Validation du code ...</Text>
                </View>
            ) : (checkError ? (
                <View style={styles.container}>
                    <View style={[AS.centered, {flexGrow: 2}]}>
                        <Icon name="alert" color={AS.colors.gray} size={80} />
                        <Text style={[styles.infoText, {color: AS.colors.red}]}>{checkError}</Text>
                    </View>
                    <Button 
                        title="Ok" 
                        titleStyle={{...AS.regular, color: 'white'}}  
                        onPress={() => navigation.goBack()} />
                </View>                
            ) : (valid && !paid ? (
                <View style={styles.container}>
                    <View style={{flexGrow: 2}}>
                        <View style={{marginTop: 20, borderStyle: 'dashed', borderWidth: 1, borderColor: AS.colors.grayDark, padding: 30, borderRadius: 10, backgroundColor: AS.colors.grayLight}}>
                            <Text style={styles.title}>{'Montant total'.toUpperCase()}</Text>
                            <Text style={styles.amount}>{`DA ${moneyFormat(code.amt)}`}</Text>
                        </View>
                        <Text style={[AS.regular, {marginTop: 10,color: AS.colors.grayDark}]}>Veuillez finaliser le paiement en confirmant la transaction. Le montant total sera déduit de votre crédit disponible.</Text>
                    </View>
                    <Button 
                        title="Confirmer"
                        buttonStyle={{backgroundColor: AS.colors.primary}}
                        titleStyle={{...AS.regular, color: 'white'}}
                        loading={confirming}
                        onPress={confirm} />
                </View>
            ) : (paid ? (
                <View style={[styles.container]}>
                    <View style={{flexGrow: 2, ...AS.centered}}>
                        <LottieView
                            source={require("../assets/animations/433-checked-done.json")} 
                            autoPlay={true} 
                            style={styles.animation}
                            loop={false} />
                        <Text style={[AS.regular, {fontSize: 20, marginTop: -50}]}>Paiement effectué</Text>
                    </View>
                    <Button 
                        title="Ok"
                        buttonStyle={{backgroundColor: AS.colors.primary}}
                        titleStyle={{...AS.regular, color: 'white'}}
                        loading={confirming}
                        onPress={() => navigation.goBack()} />                    
                </View>
            ) : (paymentError ? (
                <View style={styles.container}>
                    <View style={[AS.centered, {flexGrow: 2}]}>
                        <Icon name="alert" color={AS.colors.gray} size={80} />
                        <Text style={[styles.infoText, {color: AS.colors.red}]}>{paymentError}</Text>
                    </View>
                    <Button 
                        title="Ok" 
                        titleStyle={{...AS.regular, color: 'white'}}  
                        onPress={() => navigation.goBack()} />
                </View>  
            ) : null)))))}
        </View>
    );
}

VoucherCreate.navigationOptions = {
    header: null
};

export default connect()(VoucherCreate);

const styles = {
    container: {
        flex: 1,
        backgroundColor: 'white',
        padding: 15
    },
    infoText: {
        ...AS.regular,
        fontSize : 16,
        marginTop: 15,
    },
    title: {
        fontFamily: AS.fonts.regular,
        fontSize: 20,
        color: AS.colors.regular,
        textAlign: 'center'
    },
    amount: {
        fontFamily: AS.fonts.bold,
        fontSize: 40,
        color: AS.colors.dark,
        textAlign: 'center'
    },
    statusWrapper: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        padding: 15
    },
    statusText: {
        ...AS.regular,
        color: 'white',
        textAlign: 'center'
    },
    animation:{
        width: '100%', 
        height: 250,
    }
};