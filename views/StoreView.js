import React, { PureComponent } from 'react';
import { View, Dimensions, Animated } from 'react-native';
import AS from '../styles';
import { TabView, TabBar } from 'react-native-tab-view';
import StoreProducts from '../components/StoreProducts';
import StoreInfo from '../components/StoreInfo';
import StoreHeader from '../components/StoreHeader';

export default class StoreView extends PureComponent {

    state = {
        index: 0,
        routes: [
            {key: "products", title: "Produits"},
            {key: "info", title: "Informations"}
        ],
    }

    constructor() {
        super();
        this.renderTabs = this.renderTabs.bind(this);
        this.renderScene = this.renderScene.bind(this);
        this.animatedValue = new Animated.Value(0);
    }

    renderScene({route, jumpTo}) {
        const {navigation} = this.props;
        if(route.key === "products") {
            return <StoreProducts navigation={navigation} animatedValue={this.animatedValue} />;
        } else if(route.key === 'info') {
            return <StoreInfo navigation={navigation} animatedValue={this.animatedValue} />
        }
    }

    renderTabs(props) {
        const {business} = this.props.navigation.state.params;
        return (
            <StoreHeader
                business={business}
                animatedValue={this.animatedValue}>
                <TabBar 
                    {...props} 
                    labelStyle={styles.label}
                    activeColor={AS.colors.primary}
                    inactiveColor={AS.colors.regular}
                    indicatorStyle={styles.indicator}
                    style={{backgroundColor: 'white', elevation: 0, zIndex: 10}} />
            </StoreHeader>
        );
    }

    render() {
        return (
            <View style={styles.container}>
                <TabView 
                    navigationState={this.state}
                    renderScene={this.renderScene}
                    initialLayout={{ width: Dimensions.get('window').width}}
                    onIndexChange={(i) => this.setState({index: i})}
                    renderTabBar={this.renderTabs}
                    lazy={true}
                    swipeEnabled={true}
                    style={{zIndex: 10}}
                />
            </View>
        );
    }
}

StoreView.navigationOptions = {
    headerStyle: AS.noShadow,
    headerTitleStyle: AS.headerTitleStyle,
    headerTintColor: AS.colors.primary
};

const styles = {
    container: {
        flex:1,
    },
    tab: { 
        backgroundColor: "white", 
    },
    label: {
        fontFamily: AS.fonts.regular,
    },
    indicator: {
        backgroundColor: AS.colors.primary,
        height: 2,
    },
};