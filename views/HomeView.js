import React, { PureComponent } from 'react';
import { Dimensions, StatusBar, Animated, SafeAreaView, Platform} from 'react-native';
import {connect} from 'react-redux';
import AS from '../styles';
import HomeNav from '../components/HomeNav';
import { TabView, TabBar } from 'react-native-tab-view';
import HomeTab from '../components/HomeTab';
import { CATEGORIES } from '../Const';
import CustomTab from '../components/CustomTab';
import { Avatar } from 'react-native-elements';
import SplashScreen from 'react-native-splash-screen';

let extra_tabs = CATEGORIES.map((item, key) => ({key: item.id, title: item.title}));
extra_tabs = extra_tabs.slice(0, 5);

class HomeView extends PureComponent {

    state = {
        ready: false,
        index: 0,
        routes: [
            {key: "home", title: "Pour vous"},
            ...extra_tabs
        ],
    };

    static navigationOptions = {
        header: null
    };

    constructor() {
        super();
        this.renderScene = this.renderScene.bind(this);
        this.renderTabs = this.renderTabs.bind(this);
        Platform.OS === 'android' ? StatusBar.setBackgroundColor("#007B70") : null;
        StatusBar.setBarStyle("light-content");
        this.animatedValue = new Animated.Value(0);
    }

    componentDidMount() {
        const {navigation, user, registrationCompleted} = this.props;
        const rootNavigation = navigation.dangerouslyGetParent();
        if(!user) {
            setTimeout(() => rootNavigation.navigate('Auth'), 1000);
        } else if(!registrationCompleted) {
            setTimeout(() => rootNavigation.navigate('Registration'), 1000);
        } else {
            this.setState({ready: true});
            SplashScreen.hide();
        }
    }

    componentDidUpdate(prevProps) {
        const {registrationCompleted, user, navigation} = this.props;
        if(!prevProps.registrationCompleted && registrationCompleted) {
            this.setState({ready: true});
        } /*else if(user && !registrationCompleted) {
            const rootNavigation = navigation.dangerouslyGetParent();
            rootNavigation.navigate('Registration');
        }*/
    }

    renderTabs(props) {
        const {navigation} = this.props;
        return (
            <HomeNav    
                animatedValue={this.animatedValue} 
                navigation={navigation}>
                <TabBar 
                    {...props} 
                    scrollEnabled={true} 
                    tabStyle={styles.tab}
                    labelStyle={styles.label}
                    activeColor={'white'}
                    inactiveColor={'#8BCFC8'}
                    indicatorStyle={styles.indicator}
                    indicatorContainerStyle={{zIndex: 100}}
                    style={{elevation: 0}} />
            </HomeNav>
        );
    }

    render() {
        const {navigation} = this.props;
        return this.state.ready && (
            <React.Fragment>
                <SafeAreaView style={{flex: 0, backgroundColor: AS.colors.primary}} />
                <TabView 
                    navigationState={this.state}
                    renderScene={this.renderScene}
                    initialLayout={{ width: Dimensions.get('window').width, height: 70 }}
                    onIndexChange={(i) => this.setState({index: i})}
                    renderTabBar={this.renderTabs}
                    swipeEnabled={true}
                    lazy={true} />
                <Avatar 
                    onPress={() => navigation.navigate('Create')} 
                    rounded 
                    icon={{name: 'barcode-scan', type: 'material-community'}} 
                    size={70}
                    overlayContainerStyle={{backgroundColor: AS.colors.primary}}
                    containerStyle={styles.button} /> 
            </React.Fragment>
        );
    }

    renderScene({route, jumpTo}) {
        const {navigation} = this.props;
        if(route.key === "home") {
            return <HomeTab jumpTo={jumpTo} navigation={navigation} animatedValue={this.animatedValue} />;
        } else {
            return <CustomTab category={route.key} navigation={navigation} animatedValue={this.animatedValue} />;
        }
    }
}

const mapStateToProps = state => {
    return {
        user: state.user.user,
        registrationCompleted: state.user.registrationCompleted
    };
}; 

export default connect(mapStateToProps)(HomeView);

const styles = {
    container: {
        flex: 1,
    },
    tab: {
        width: "auto", 
        backgroundColor: "#009688", 
    },
    label: {
        textTransform: 'none',
        fontSize: 14,
        fontFamily: AS.fonts.regular,
        paddingVertical: 5,
    },
    indicator: {
        backgroundColor: 'white',
        height: 1.2
    },
    button: {
        position: 'absolute', 
        bottom: 20, 
        left: '50%', 
        marginLeft: -35, 
        elevation: 3,
        shadowColor: 'black',
		shadowOffset: {
			height: 3
		},
		shadowRadius: 5,
        shadowOpacity: 0.2,
    },
};