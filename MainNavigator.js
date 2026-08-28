import React from 'react';
import {StatusBar, Platform} from 'react-native';
import { createAppContainer } from 'react-navigation';
import {createBottomTabNavigator} from 'react-navigation-tabs';
import {createStackNavigator} from 'react-navigation-stack';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import HomeView from './views/HomeView';
import CreditView from './views/CreditView';
import CartView from './views/CartView';
import CollectionsView from './views/CollectionsView';
import ProfileView from './views/ProfileView';
import NavigationService from './NavigationService';
import AuthView from './views/AuthView';
import Registration from './views/Registration';
import CollectionProductsView from './views/CollectionProductsView';
import VoucherCreate from './views/VoucherCreate';
import ProductView from './views/ProductView';
import AS from './styles';
import TabBarCartIcon from './components/common/TabBarCartIcon';
import ShippingAddressEdit from './views/ShippingAddressEdit';
import StoreView from './views/StoreView';
import SearchView from './views/SearchView';
import TravelDocumentsView from './views/TravelDocumentsView';
import FavoritesView from './views/FavoritesView';
import NotificationsView from './views/NotificationsView';
import TabBarProfileIcon from './components/TabBarProfileIcon';
import ContactView from './views/ContactView';
import AccountView from './views/AccountView';
import OrdersView from './views/OrdersView';
import ProductLocationView from './views/ProductLocationView';
import VouchersView from './views/VouchersView';
import UsedView from './views/UsedView';
import firebase from 'react-native-firebase';

const HomeStack = createStackNavigator({
    Home: HomeView,
    Search: SearchView,
}, {
    defaultNavigationOptions: {
        headerBackTitle: 'Retour'
    }
});

HomeStack.navigationOptions = ({navigation}) => {
    let tabBarVisible = true;
    if (navigation.state.index > 0) {
        tabBarVisible = false;
    }
    return {
        tabBarVisible,
    };
};

const ProfileStack = createStackNavigator({
    Profile: ProfileView,
    Favorites: FavoritesView,
    Notifications: NotificationsView,
    Account: AccountView,
    Contact: ContactView,
    Orders: OrdersView
}, {
    defaultNavigationOptions: {
        headerBackTitle: 'Retour'
    }
});

ProfileStack.navigationOptions = ({navigation}) => {
    let tabBarVisible = true;
    if (navigation.state.index > 0) {
        tabBarVisible = false;
    }
    return {
        tabBarVisible,
    };
};

const CollectionsStack = createStackNavigator({
    Collections: CollectionsView
}, {
    defaultNavigationOptions: {
        headerBackTitle: 'Retour'
    }
});

const CartStack = createStackNavigator({
    CartTab: CartView
}, {
    defaultNavigationOptions: {
        headerBackTitle: 'Retour'
    }
});

const CreditStack = createStackNavigator({
    Credit: CreditView,
    Vouchers: VouchersView,
    Used: UsedView
}, {
    defaultNavigationOptions: {
        headerBackTitle: 'Retour'
    }
});

CreditStack.navigationOptions = ({navigation}) => {
    let tabBarVisible = true;
    if (navigation.state.index > 0) {
        tabBarVisible = false;
    }
    return {
        tabBarVisible,
    };
};

const TabStack = createBottomTabNavigator({
    Home: {
        screen: HomeStack, 
        navigationOptions: {
            tabBarLabel: 'Acceuil'
        }
    },
    Credit: {
        screen: CreditStack,
        navigationOptions: {
            tabBarLabel: 'Crédit'
        }
    },
    CartTab: {
        screen: CartStack,
        navigationOptions: {
            tabBarIcon: ({tintColor}) => <TabBarCartIcon tintColor={tintColor} />,
            tabBarLabel: 'Panier' ,
            tabBarOnPress: ({ navigation, defaultHandler }) => {
                navigation.navigate('Cart');
                return;
            }
        }
    },
    Collections: {
        screen: CollectionsStack,
        navigationOptions: {
            tabBarLabel: 'Catégories'
        }
    },
    Profile: {
        screen: ProfileStack,
        navigationOptions: {
            tabBarLabel: 'Profil',
            tabBarIcon: ({tintColor}) => <TabBarProfileIcon tintColor={tintColor} /> 
        }
    }
}, {
    defaultNavigationOptions: ({navigation}) => ({
        tabBarIcon: ({focused, horizontal, tintColor}) => {
            const {routeName} = navigation.state;
            let iconName;
            if (routeName === 'Home') {
                iconName = 'home-outline';
            } else if (routeName === 'Credit') {
                iconName = 'poll';
            } else if (routeName === 'Cart') {
                iconName = 'cart-outline';
            } else if (routeName === 'Profile') {
                iconName = 'account-outline';
            } else if (routeName === 'Collections') {
                iconName = 'cards-outline';
            } else if (routeName === 'Favorites') {
                iconName = 'heart-outline';
            }
            return <Icon name={iconName} size={25} color={tintColor} />;
        },
    }),
    tabBarOptions: {
        //activeTintColor: AS.colors.primary,
        labelStyle: {fontFamily: AS.fonts.regular},
        keyboardHidesTabBar: true,
        showLabel: true
    },
    initialRouteName: 'Home'
});

const AppStack = createStackNavigator({
    Main: {screen: TabStack, navigationOptions: {header: null}},
    Auth: AuthView,
    Registration: Registration,
    CollectionProducts: CollectionProductsView,
    Create: VoucherCreate,
    Product: ProductView,
    Cart: CartView,
    NewAddress: ShippingAddressEdit,
    Store: StoreView,
    Documents: TravelDocumentsView,
    Location: ProductLocationView
}, {
    mode: 'modal',
});

const AppContainer = createAppContainer(AppStack);

// gets the current screen from navigation state
function getActiveRouteName(navigationState) {
    if (!navigationState) {
        return null;
    }
    const route = navigationState.routes[navigationState.index];
    // dive into nested navigators
    if (route.routes) {
        return getActiveRouteName(route);
    }
    return route.routeName;
}

const darkStatusBarRoute = ['Product', 'Auth', 'Photo', 'Credit', 'Registration', 'Create', 'Documents'];
export default () => (
    <AppContainer
        ref={navigatorRef => {
            NavigationService.setTopLevelNavigator(navigatorRef);
        }}
        onNavigationStateChange={(prevState, currentState, action) => {
            const currentRouteName = getActiveRouteName(currentState);
            const previousRouteName = getActiveRouteName(prevState);
            if(darkStatusBarRoute.includes(currentRouteName)) {
                Platform.OS === 'android' ? StatusBar.setBackgroundColor("black", true) : null;
                StatusBar.setBarStyle("light-content");
            } else {
                Platform.OS === 'android' ? StatusBar.setBackgroundColor("#007B70", true) : null;
                StatusBar.setBarStyle("light-content");
            }
            if (previousRouteName !== currentRouteName) {
                firebase.analytics().setCurrentScreen(currentRouteName, currentRouteName);
            }
        }}
    />
);