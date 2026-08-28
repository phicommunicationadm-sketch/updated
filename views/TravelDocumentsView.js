import React from 'react';
import  {connect } from 'react-redux';
import { View, ScrollView, Text, Image, SafeAreaView } from 'react-native';
import AS from '../styles';
import { Button, Overlay, Card, Divider } from 'react-native-elements';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import ImagePicker from 'react-native-image-crop-picker';
import BottomSheet from '../components/common/BottomSheet';
import TouchableItem from '../components/common/TouchableItem';
import DocumentItem from '../components/DocumentItem';
import { getThumb, moneyFormat } from '../helpers';
import firebase from 'react-native-firebase';
import SuccessOverlay from '../components/common/SuccessOverlay';
import * as Sentry from "@sentry/react-native";
import { TRAVEL } from '../Const';

const MAX_FILES = 10;

function generateOrderName() {
    return `${parseInt(Math.random() * 10) + 1}${Date.now()}`;
};

function TravelDocumentsView({navigation}) {
    const {order} = navigation.state.params;
    const [files, setFiles] = React.useState([]);
    const [open, setOpen] = React.useState(false);
    const [overlayOpen, setOverlayOpen] = React.useState(false);
    const [processing, setProcessing] = React.useState(false);
    const [succes, setSuccess] = React.useState(false);
    const [error, setError] = React.useState(null);

    const params = {
        width: 480,
        height: 480,
        cropping: false,
        compressImageQuality: 0.8,
        mediaType: 'photo',
        compressImageMaxHeight: 1000, 
        compressImageMaxWidth: 1000
    };

    const db = firebase.firestore();

    const openCamera = () => {
        ImagePicker.openCamera(params)
            .then(images => {
                setFiles([images]);
                setOpen(false);
            }).catch(err => {
                __DEV__ ? console.log(err) : Sentry.captureException(err);
                setOpen(false);
            });        
    };

    const openGallery = () => {
        ImagePicker.openPicker({...params, multiple: true})
            .then(images => {
                setFiles(images); 
                setOpen(false);
            }).catch(err => {
                setOpen(false);
                __DEV__ ? console.log(err) : Sentry.captureException(err);
            }); 
    };

    const updateFiles = (url, index) => {
        setFiles(files => {
            const _files = [...files];
            _files[index] = url;
            return _files;
        });
    };

    React.useEffect(() => {
        if(files.length > 0) {
            let mask = true;
            files.forEach(k => {
                if(typeof(k) === 'object') {
                    mask = false;
                    return false;
                }
            });
            if(mask) {
                setOverlayOpen(true);
            }
        }
    }, [files]);

    const total = order.quantity * order.variant.price;

    const checkout = () => {
        setProcessing(true);
        db.collection('orders').add({
            number: generateOrderName(),
            type: order.product.category === TRAVEL ? 'travel' : 'subscription',
            userId: firebase.auth().currentUser.uid,
            businessId: order.businessId,
            productId: order.product.id,
            variant: order.variant,
            quantity: order.quantity,
            amount: total,
            attachment: files,
            status: 'pending',
            payment: 'pending',
            createdAt: firebase.firestore.Timestamp.now()
        }).then(() => {
            setProcessing(false);
            setSuccess(true);
        }).catch(err => {
            __DEV__ ? console.error(err) : null;
            setProcessing(false);
            setError(err);
        });
    };

    React.useEffect(() => {
        if((succes || error) && overlayOpen) {
            setOverlayOpen(false);
        }
    }, [succes, error]);

    const label = order.product.category === TRAVEL ? "du passeport" : "de la pièce d'identité";

    return (
        <React.Fragment>
            <SafeAreaView style={{flex: 0, backgroundColor: 'black'}} />
            <SafeAreaView style={{flex:1, backgroundColor: 'white'}}>
                <View style={styles.container}>
                    <TouchableItem onPress={() => navigation.goBack()}>
                        <View style={{width: 50, height: 50, ...AS.centered}}>
                            <Icon name="close" size={24} color={AS.colors.regular} />
                        </View>
                    </TouchableItem>
                    <Text style={styles.title}>Documents</Text>
                    <ScrollView 
                        style={AS.container} 
                        contentContainerStyle={{paddingHorizontal: 15}}>
                        {files.length === 0 ? (
                            <View style={styles.wrapper}>
                                <View style={styles.content}>
                                    <Text style={styles.text}>Avant de poursuivre la réservation vous devez importer une copie {label} pour toutes les personnes concernées.</Text>
                                    <Button 
                                        icon={<Icon name="camera" color="white" size={20} style={{marginRight: 15,}} />}
                                        title="Importer les fichiers"
                                        {...AS.buttonProps}
                                        onPress={() => setOpen(true)} />
                                </View>
                            </View>
                        ) : (
                            <View style={styles.filesWrapper}>
                                {files.map((item, key) => (
                                    <DocumentItem 
                                        key={key} 
                                        document={item}
                                        index={key}
                                        onSuccess={(url, index) => updateFiles(url, index)} />
                                ))}
                            </View>
                        )}
                    </ScrollView>
                    {overlayOpen && (
                        <Overlay             
                            isVisible
                            windowBackgroundColor="rgba(0, 0, 0, .6)"
                            width={350}
                            height={500}
                            onBackdropPress={() => setOverlayOpen(false)}
                            containerStyle={{padding: 0, borderWidth: 0}}
                            overlayStyle={{margin: 0, padding: 0, borderWidth: 0}}>
                            <View style={AS.container}>
                                <Card 
                                    image={{uri: getThumb(order.product.featuredImage, 600)}}
                                    containerStyle={{flex:1, margin: 0, padding: 0, elevation: 0, borderWidth: 0, marginBottom: 15}}>
                                    <Text style={[AS.title, {marginHorizontal: 15}]}>{order.product.title}</Text>
                                    <View style={styles.orderContent}>
                                        <View style={styles.row}>
                                            <Text style={styles.variant}>{order.variant.title}</Text>
                                            <Text style={styles.variant}>{`${order.quantity} x DA ${moneyFormat(order.variant.price)}`}</Text>
                                        </View>
                                        <Divider />
                                        <View style={styles.row}>
                                            <Text style={AS.regular}>Total</Text>
                                            <Text style={styles.price}>{`DA ${moneyFormat(total)}`}</Text>
                                        </View>
                                    </View>
                                </Card>
                                <Button 
                                    title="Annuler"
                                    type="outline"
                                    containerStyle={{marginHorizontal: 15, marginBottom: 15}}
                                    buttonStyle={{borderColor: AS.colors.primary}}
                                    titleStyle={{color: AS.colors.primary}}
                                    onPress={() => {
                                        setOverlayOpen(false);
                                        navigation.goBack();
                                    }} />
                                <Button 
                                    title="Confirmer la commande"
                                    {...AS.buttonProps} 
                                    containerStyle={{marginHorizontal: 15, marginBottom: 15}}
                                    onPress={checkout}
                                    loading={processing} />
                            </View>
                        </Overlay>
                    )}
                    {succes && (
                        <SuccessOverlay 
                            text="Paiement effectué"
                            buttonTitle="Ok"
                            action={() => {
                                setSuccess(false);
                                navigation.goBack();
                            }}
                            onClose={() => {
                                setSuccess(false);
                                navigation.goBack();
                            }} />
                    )}
                    <BottomSheet 
                        height={250}
                        isOpen={open}
                        title="Que souhaitez-vous faire" 
                        onClose={() => setOpen(false)}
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
                                    <Text style={styles.itemTextStyle}>Parcourir les photos</Text>
                                    <Icon name="chevron-right" size={20} color={AS.colors.gray} />
                                </View>
                            </TouchableItem>                   
                        </View>
                    </BottomSheet>
                </View>
            </SafeAreaView>
        </React.Fragment>
    );
}

TravelDocumentsView.navigationOptions = {
    header: null
};

export default connect()(TravelDocumentsView);

const styles = {
    container: {
        flex: 1,
    },
    title: {
        textAlign: 'center',
        ...AS.title,
        fontSize: 24,
        paddingVertical: 15,
    },
    wrapper: {
        flex: 1,
        ...AS.centered,
    },
    text: {
        ...AS.regular,
        fontSize: 15,
        textAlign: 'center',
        marginBottom: 20
    },
    content: {
        borderWidth: 1,
        borderColor: AS.colors.grayDark,
        borderStyle: 'dashed',
        borderRadius: 5,
        paddingHorizontal: 20,
        paddingVertical: 30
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
    },
    row: {
        ...AS.flexRowBetween,
        marginVertical: 7,
    },
    price: {
        ...AS.regular
    },
    filesWrapper: {
        ...AS.flexRowStart,
        flexWrap: 'wrap',
    },
    orderContent: {
        paddingTop: 15,
        flexGrow: 2,
        paddingBottom: 15,
        paddingHorizontal: 15
    },
    variant: {
        ...AS.regular
    }
};
