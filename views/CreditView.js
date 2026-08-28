import React, { PureComponent } from 'react';
import { View, Text, Animated, Dimensions, SafeAreaView} from 'react-native';
import AS from '../styles';
import { TabView, TabBar } from 'react-native-tab-view';
import CreditReceived from '../components/CreditReceived';
import CreditUsed from '../components/CreditUsed';

class CreditView extends PureComponent {

    static navigationOptions = {
        header: null
    };

    state = {
        index: 0,
        routes: [
            {key: "received", title: "Crédit disponible"},
            {key: "used", title: "Crédit utilisé"}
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
        if(route.key === "received") {
            return <CreditReceived navigation={navigation} />
        } else if(route.key === 'used') {
            return <CreditUsed navigation={navigation} />
        }
    }

    renderTabs(props) {
        return (
            <View style={styles.wrapper}>
                <View style={styles.header}>
                    <Text style={styles.headerTitle}>Crédit</Text>
                </View>
                <TabBar 
                    {...props} 
                    labelStyle={styles.label}
                    activeColor={AS.colors.primary}
                    inactiveColor={AS.colors.regular}
                    indicatorStyle={styles.indicator}
                    style={{backgroundColor: 'white', elevation: 0, zIndex: 10}} />
            </View>
        );
    }

    render() {
        return (
            <React.Fragment>
                <SafeAreaView style={{flex: 0, backgroundColor: 'black'}} />
                <SafeAreaView style={{flex: 1, backgroundColor: 'white'}}>
                    <View style={AS.container}>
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
                </SafeAreaView>
            </React.Fragment>
        );
    }
};

export default CreditView;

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
    header: {
        paddingHorizontal: 15,
        paddingTop: 15
    },
    headerTitle: {
        fontFamily: AS.fonts.bold,
        fontSize: 25,
        color: AS.colors.dark,
        paddingLeft: 10,
    },
    wrapper: {
        backgroundColor: 'white',
        elevation: 2
    }
};