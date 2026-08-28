import React from 'react';
import Swiper from 'react-native-swiper';
import AS from '../styles';
import { View, Dimensions, Keyboard, ActivityIndicator, Text, SafeAreaView, BackHandler } from 'react-native';
import {connect } from 'react-redux';
import NameRegistration from '../components/NameRegistration';
import GenderRegistration from '../components/GenderRegistration';
import AddressRegistration from '../components/AddressRegistration';
import firebase from 'react-native-firebase';
import { REGISTRATION_COMPLETED } from '../actions/types';
import SplashScreen from 'react-native-splash-screen';
import JobRegistration from '../components/JobRegistration';
import Loading from '../components/common/Loading';
import * as Sentry from '@sentry/react-native';
import Error from '../components/common/Error';

const Registration = ({profile, navigation, dispatch, registrationCompleted}) => {
    const [registrationData, setRegistrationData] = React.useState(0);
    const [fetching, setFetching] = React.useState(false);
    const [formCompleted, setFormCompleted] = React.useState(false);
    const [error, setError] = React.useState(null);
    let swiperRef = React.useRef();

    const next = (data, last = false)=> {
        setRegistrationData(prevData => ({...prevData, ...data}));
        if(!last) {
            swiperRef.current.scrollBy(1);
        } else {
            setFormCompleted(true);
        }
    };

    const db = firebase.firestore();
    const complete = () => {
        if(fetching) {return;}
        setFetching(true);
        Keyboard.dismiss();
        db.collection('users').doc(firebase.auth().currentUser.uid).update({
            ...registrationData, 
            completed: true
        }).then(() => {
            error ? setError(null) : null;
            dispatch({
                type: REGISTRATION_COMPLETED
            });
        }).catch(err => {
            setFetching(false);
            setError(err);
            __DEV__ ? console.error(err) : Sentry.captureException(err);
        });
    };

    React.useEffect(() => {
        if(formCompleted) {
            complete();
        }
    }, [formCompleted]);

    React.useEffect(() => {
        if(registrationCompleted) {
            navigation.navigate('Home');
        }
    }, [registrationCompleted]);

    const handleBackPress = () => {
        return true;
    }

    React.useEffect(() => {
        SplashScreen.hide();
        const backHandlerListener = BackHandler.addEventListener('hardwareBackPress', handleBackPress);

        return () =>  backHandlerListener.remove();
    }, []);

    const {width, height} = Dimensions.get('window');

    return profile ? (
        <React.Fragment>
            <SafeAreaView style={{flex: 0, backgroundColor: 'black'}} />
            <View style={styles.container}>
                {fetching ? (
                    <View style={styles.loading}>
                        <View style={styles.loadingContent}>
                            <ActivityIndicator animating={true} size="large" color={AS.colors.primary} />
                            <Text style={AS.regular}>Envoi en cours...</Text>
                        </View>
                    </View>
                ) : (error ? (
                    <Error 
                        text="une erreur est survenue, veuillez réessayer dans un moment"
                        action={complete} />
                ) : (
                    <Swiper 
                        ref={swiperRef}
                        style={styles.swiper}
                        showsPagination={false}
                        showsButtons={false}
                        height={height}
                        width={width}
                        index={0}
                        loop={false}>       
                        <NameRegistration 
                            key="SLD-0"
                            profile={profile}
                            onSubmit={data => next(data)} />
                        <JobRegistration 
                            key="SLD-3"
                            onSubmit={data => next(data)}
                        />
                        <GenderRegistration 
                            key="SLD-1"
                            onSubmit={data => next(data)} />
                        <AddressRegistration 
                            key="SLD-2"
                            job={registrationData.job}
                            onSubmit={data => next(data, true)} />
                    </Swiper>
                ))}
            </View>
        </React.Fragment>
    ) : (
        <Loading />
    );
};

Registration.navigationOptions = {
    header: null,
    gesturesEnabled: false,
};

const mapStateToProps = state => {
    return {
        profile: state.user.profile,
        registrationCompleted: state.user.registrationCompleted
    };
};

export default connect(mapStateToProps)(Registration);

const styles = {
    swiper: {
    },
    container: {
        flex: 1,
        backgroundColor: 'white'
    },
    loading: {
        flex: 1,
        backgroundColor: 'white',
        ...AS.centered
    }
};