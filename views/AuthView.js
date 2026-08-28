import React, { PureComponent, useState, Fragment } from 'react';
import { View, Text, SafeAreaView, BackHandler, Alert } from 'react-native';
import Swiper from 'react-native-swiper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import TouchableItem from '../components/common/TouchableItem';
import SignupForm from '../components/SignupForm';
import FacebookAuthForm from '../components/FacebookAuthForm';
import AS from '../styles';
import CustomTextInput from '../components/common/CustomTextInput';
import { validate } from '../helpers';
import { PROFILE_INFO_CHANGED, REGISTRATION_COMPLETED } from '../actions/types';
import {connect} from 'react-redux';
import firebase from 'react-native-firebase';
import SplashScreen from 'react-native-splash-screen';
import { Button } from 'react-native-elements';

class AuthView extends PureComponent {

    static navigationOptions = {
        header: null,
        gesturesEnabled: false,
    };

    state = {
        current: 0
    };

    componentDidMount() {
        const {user, registrationCompleted, navigation} = this.props;
        SplashScreen.hide();

        this.backHandler = BackHandler.addEventListener('hardwareBackPress', this.handleBackPress);

        if(user) {
            registrationCompleted ? navigation.navigate('Home') : navigation.navigate('Registration');
        }
    }
    
    componentWillUnmount() {
        this.backHandler.remove();
    }

    handleBackPress = () => {
        return true;
    }

    render() {
        const {navigation} = this.props;
        return (
            <Fragment>
                <SafeAreaView style={{flex: 0, backgroundColor: 'black'}} />
                <SafeAreaView style={{flex: 1, backgroundColor: 'black'}}>
                    <View style={styles.container}>
                        <Swiper 
                            ref={c => this.swiper = c}
                            showsButtons={false} 
                            showsPagination={false} 
                            containerStyle={styles.container}
                            scrollEnabled={false}
                            loop={false}
                            onIndexChanged={i => this.setState({current: i})}>
                            <FacebookAuthForm 
                                current={this.state.current}                        
                                navigation={navigation}
                                onPress={(i) => {this.swiper.scrollBy(i, true)}} />
                            <ConnectedLoginForm 
                                navigation={navigation}
                                onBackPress={() => this.swiper.scrollBy(-1)}
                                onPasswordResetPress={() => this.swiper.scrollBy(2)} />
                            <SignupForm 
                                navigation={navigation}                        
                                onBackPress={() => this.swiper.scrollBy(-2)} />
                            <PasswrodResetForm 
                                navigation={navigation}
                                onBackPress={() => this.swiper.scrollBy(-3)} />
                        </Swiper>
                    </View>
                </SafeAreaView>
            </Fragment>
        );
    }
};

const mapStateToProps = state => {
    return {
        user: state.user.user,
        registrationCompleted: state.user.registrationCompleted
    }
};

class LoginForm extends PureComponent {

    state = {
        email: '',
        password: '',
        passwordVisible: false,
        emailError: null,
        passwordError: null,
        fetching: false,
        error: null
    };

    constructor() {
        super();
        this._submit = this._submit.bind(this);
        this.db = firebase.firestore();
    }

    render() {
        const {onBackPress, onPasswordResetPress} = this.props;
        const {error} = this.state;
        return (
            <View style={[styles.container]}>
                <View style={styles.header}>
                    <TouchableItem onPress={onBackPress}>
                        <View style={styles.back}>
                            <Icon name="arrow-left" size={26} color={AS.colors.dark} />
                        </View>
                    </TouchableItem>
                    <Text style={styles.headerTilte}>Se connecter</Text>
                </View>
                <View style={styles.formWrapperStyle}>
                    {error && (
                        <View style={styles.errorWrapper}>
                            <Text style={styles.error}>
                                {error && error.code === 'auth/wrong-password' ? "Email/Mot de passe incorrect" : "Une erreur est survenue, veuillez réessayer plus tard"}
                            </Text>
                        </View>
                    )}
                    <CustomTextInput 
                        value={this.state.email}
                        placeholder="Votre e-mail"
                        keyboardType="email-address"
                        autoCapitalize="none"
                        onChangeText={(text) => this.setState({email: text})}
                        onBlur={() => {
                            const validation = validate(this.state.email, "email", true);
                            !validation.valid ? 
                                this.setState({emailError: validation.error}) 
                                : (this.state.emailError ? this.setState({emailError: null}) : null);
                        }}
                        error={this.state.emailError} />
                    <View style={{marginTop: 15}}>
                        <CustomTextInput 
                            value={this.state.password} 
                            placeholder="Mot de passe"
                            secureTextEntry={!this.state.passwordVisible}
                            autoCapitalize="none"
                            onChangeText={(text) => this.setState({password: text})}
                            error={this.state.passwordError}
                            onBlur={() => {
                                const validation = validate(this.state.password, "password", true);
                                !validation.valid ? 
                                    this.setState({passwordError: validation.error}) 
                                    : (this.state.passwordError ? this.setState({passwordError: null}) : null);
                            }} />
                        <TouchableItem onPress={() => this.setState({
                            passwordVisible: !this.state.passwordVisible
                        })}>
                            <View style={styles.inputIconStyle}>
                                <Icon 
                                    name={this.state.passwordVisible ? "eye-outline" : "eye-off-outline"} 
                                    color={AS.colors.regular} 
                                    size={20} />
                            </View>
                        </TouchableItem>               
                    </View>
                    <Button 
                        title="Se connecter" 
                        loading={this.state.fetching}
                        onPress={this._submit}
                        {...AS.buttonProps}
                        containerStyle={{marginTop: 15}} />
                    <TouchableItem onPress={onPasswordResetPress}>
                        <Text style={styles.link}>Mot de passe oublié?</Text>
                    </TouchableItem>
                </View>
            </View>
        );
    }

    _submit() {
        const {dispatch, navigation} = this.props;
        const emv = validate(this.state.email, 'email', true);
        const psv = validate(this.state.password, 'password', true);
        if(!emv.valid) {
            this.setState({emailError: emv.error});
            return;
        } else if(!psv.valid) {
            this.setState({passwordError: psv.error});
            return;
        }
        this.setState({
            fetching: true
        });
        // login user
        firebase.auth().signInWithEmailAndPassword(this.state.email, this.state.password)
            .then(firebaseUserCredential => {
                return this.db.doc(`users/${firebaseUserCredential.user.uid}`).get();
            }).then(profile => {
                this.setState({
                    fetching: false
                });
                dispatch({
                    type: PROFILE_INFO_CHANGED,
                    payload: {...profile.data(), email: this.state.email, password: this.state.password}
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
            })
            .catch(err => {
                __DEV__ ? console.log(err) : null;//.captureException(err);
                this.setState({
                    fetching: false,
                    error: err,
                    password: ''
                });                
            });
    }
};

const ConnectedLoginForm = connect()(LoginForm);

const PasswrodResetForm = ({onBackPress, NavigationService}) =>  {
    const [email, setEmail] = useState('');
    const [emailError, setEmailError] = useState(null);
    const [fetching, setFetching] = useState(false);
    const [error, setError] = useState(null);

    const submit = () => {
        const emv = validate(email, 'email', true);
        if(!emv.valid) {
            setEmailError(emv.error);
            return;
        }
        setFetching(true);
        firebase.auth().sendPasswordResetEmail(email)
            .then(() => {
                setFetching(false);
                error ? setError(null) : null;
                Alert.alert("Instruction envoyée", "Veuillez vérifier votre boîte de réception et suivre les instructions afin de réinitialiser votre mot de passe.")
            })
            .catch(err => {
                __DEV__ ? console.error(err) : null;
                setFetching(false);
                setError(err);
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
                <Text style={styles.headerTilte}>Réinitialisation du mot de passe</Text>
            </View>
            <View style={styles.formWrapperStyle}>
                {error && (
                    <View style={styles.errorWrapper}>
                        <Text style={styles.error}>
                            {"Une erreur est survenue, veuillez réessayer plus tard"}
                        </Text>
                    </View>
                )}
                <CustomTextInput 
                    value={email}
                    placeholder="Adresse e-email"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    onChangeText={(text) => setEmail(text)}
                    onBlur={() => {
                        const validation = validate(email, "email", true);
                        !validation.valid ? 
                            setEmailError(validation.error) 
                            : (emailError ? setEmailError(null) : null);
                    }}
                    error={emailError} />
                <Button 
                    title="Envoyer" 
                    loading={fetching}
                    onPress={submit}
                    {...AS.buttonProps}
                    containerStyle={{marginTop: 15}} />
                <Text style={styles.details}>Vous recevrez des instructions sur la façon de configurer un nouveau mot de passe dans votre boîte de réception.</Text>
            </View>
        </View>        
    );
};

export default connect(mapStateToProps)(AuthView);

const styles = {
    container: {
        flex: 1,
        backgroundColor: 'white'
    },
    inputIconStyle: {
        position: 'absolute',
        right: 0,
        top: 15,
        height: '100%',
        alignItems: 'center',
        paddingHorizontal: 10,
    },
    formWrapperStyle: {
        paddingHorizontal: 15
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
    link: {
        fontFamily: AS.fonts.regular,
        fontSize: 16,
        color: AS.colors.link,
        textDecorationLine: 'underline',
        marginTop: 20,
        textAlign: 'center'        
    },
    details: {
        fontFamily: AS.fonts.regular,
        fontSize: 13,
        color: AS.colors.grayDark,
        marginTop: 10
    },
    errorWrapper: {
        marginBottom: 15,
    },
    error: {
        ...AS.regular,
        fontSize: 15,
        color: AS.colors.red
    }
};
