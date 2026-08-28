import React from 'react';
import { View, ScrollView, ActivityIndicator, Text } from 'react-native';
import AS from '../styles';
import firebase from 'react-native-firebase';
import CreditChart from './CreditChart';
import TouchableItem from './common/TouchableItem';
import { Divider, ListItem } from 'react-native-elements';
import { moneyFormat } from '../helpers';
import AvatarComponent from './common/Avatar';
import Loading from './common/Loading';
import Empty from './common/Empty';
import Error from './common/Error';
import {connect} from 'react-redux';

function CreditUsed({navigation, profile}) {
    const [fetching, setFetching] = React.useState(true);
    const [orders, setOrders] = React.useState(false);
    const [error, setError] = React.useState(null);

    const fetchOrders = () => {
        let date = new Date();
        if(!fetching) {setFetching(true);}
        date.setDate(date.getDate() - 30);
        const functions = firebase.app().functions('europe-west1');
        const callable = functions.httpsCallable('userPayments');
        callable({
            last: firebase.firestore.Timestamp.fromDate(date),
            limit: 30
        })
            .then(response => {
                setOrders(
                    response.data
                );
                setFetching(false);
                if(error) {
                    setError(null);
                }
            }).catch(err => {
                __DEV__ ? console.error(err) : null;
                setFetching(false);
                setError(err);
            });
    };

    React.useEffect(() => {
        fetchOrders();
    }, []);

    let total = 0;
    if(orders.length > 0) {
        orders.forEach(k => {
            total = total + parseFloat(k.amount);
        });
    }

    React.useEffect(() => {
        if(profile && profile.credit > 0) {
            fetchOrders();
        } else if(!profile && orders.length > 0) {
            setOrders([]);
        }
    }, [profile]);

    return (
        <ScrollView style={AS.container}>
            <View style={styles.totalWrapper}>
                <View style={styles.chartHeader}>
                    {fetching ? (
                        <ActivityIndicator color="white" size="small" animating={true} />
                    ) : (
                        <React.Fragment>
                            <Text style={styles.label}>{'total dépensé'.toUpperCase()}</Text>
                            <Text style={styles.label}>(30 derniers jours)</Text>
                            <Text style={styles.total}>{`DA ${moneyFormat(total)}`}</Text>
                        </React.Fragment>
                    )}
                </View>
                <CreditChart data={orders} fetching={fetching} />
            </View>
            {fetching ? (
                <Loading />
            ) : (orders.length > 0 ? (
                <View style={styles.table}>
                    <View style={AS.flexRowBetween}>
                        <Text style={styles.title}>Historique</Text>
                        <TouchableItem onPress={() => navigation.navigate('Used')}>
                            <View style={styles.buttonWrapper}>
                                <Text style={styles.button}>Voir tout</Text>
                            </View>
                        </TouchableItem>
                    </View>
                    <Divider />
                    {orders.map((item, key) => (
                        <ListItem 
                            key={key} 
                            title={item.businessName} 
                            subtitle={`Le ${(new Date(item.createdAt._seconds * 1000)).toLocaleDateString()}`}
                            titleStyle={styles.itemTitle}
                            subtitleStyle={{fontFamily: AS.fonts.regular, color: AS.colors.gray}}
                            rightElement={<Text style={styles.itemAmount}>{`DA -${moneyFormat(parseFloat(item.amount))}`}</Text>}
                            bottomDivider 
                            leftAvatar={
                                <AvatarComponent 
                                    url={item.logo} 
                                    size={40} 
                                    title={item.businessName[0]} />
                            } />
                    ))}
                </View>
            ) : (error ? (
                <Error 
                    containerStyle={{backgroundColor: 'white'}}
                    action={fetchOrders} />
            ) : (
                <Empty 
                    icon="inbox"
                    text="Il n'y a aucun historique pour le moment" 
                    containerStyle={{backgroundColor: 'white'}} />
            )))}
        </ScrollView>
    );
}

const mapStateToProps = state => {
    return {
        profile: state.user.profile
    };
};

export default connect(mapStateToProps)(CreditUsed);

const styles = {
    totalWrapper: {
        marginHorizontal: 10,
        marginBottom: 20,
        backgroundColor: AS.colors.primary,
        borderRadius: 10,
        minHeight: 200,
        marginTop: 20
    },
    label: {
        color: 'white',
        fontSize: 11,
        fontFamily: AS.fonts.regular,
        opacity: 0.7
    },
    total: {
        fontFamily: AS.fonts.black,
        fontSize: 30,
        color: 'white',
        fontWeight: '700',
    },
    chartHeader: {
        padding: 15, 
        paddingBottom: 0, 
        alignItems: 'center'
    },
    listItem: {
        paddingHorizontal: 10,
        paddingVertical: 10,
        borderBottomColor: AS.colors.grayLight,
        borderBottomWidth: 1,
        ...AS.flexRowBetween
    },
    itemTitle: {
        fontFamily: AS.fonts.regular,
        fontSize: 15,
        color: AS.colors.dark,
    },
    itemAmount: {
        fontFamily: AS.fonts.regular,
        fontSize: 15,
        color: AS.colors.primary
    },
    title: {
        fontFamily: AS.fonts.bold,
        fontSize: 18,
        color: AS.colors.dark,
        paddingTop: 20,
        paddingBottom: 0    
    },
    table: {
        paddingHorizontal: 15
    },
    buttonWrapper: {
        borderColor: AS.colors.primary,
        borderRadius: 3,
        borderWidth: 1,
        marginTop: 8
    },
    button: {
        ...AS.regular,
        color: AS.colors.primary,
        paddingHorizontal: 10,
        paddingVertical: 3,
        fontSize: 14,
    }
};