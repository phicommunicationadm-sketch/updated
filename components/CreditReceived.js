import React from 'react';
import { View, ActivityIndicator, ScrollView, Text } from 'react-native';
import AS from '../styles';
import {connect} from 'react-redux';
import firebase from 'react-native-firebase';
import CreditChart from './CreditChart';
import { moneyFormat } from '../helpers';
import Loading from './common/Loading';
import { Divider, ListItem } from 'react-native-elements';
import AvatarComponent from './common/Avatar';
import TouchableItem from './common/TouchableItem';
import Empty from './common/Empty';
import Error from './common/Error';

function CreditReceived({profile, navigation}) {
    const [vouchers, setVouchers] = React.useState([]);
    const [fetching, setFetching] = React.useState(true);
    const [error, setError] = React.useState(null);

    const fetchChartData = () => {
        let date = new Date();
        if(!fetching) { setFetching(true)}
        date.setDate(date.getDate() - 30);
        const functions = firebase.app().functions('europe-west1');
        const callable = functions.httpsCallable('userCredit');
        callable({
            last: firebase.firestore.Timestamp.fromDate(date),
            limit: 30
        })
            .then(response => {
                setVouchers(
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
        fetchChartData();
    }, []);

    React.useEffect(() => {
        if(profile && profile.credit > 0) {
            fetchChartData();
        } else if(!profile && vouchers.length > 0) {
            setVouchers([]);
        }
    }, [profile]);

    return profile && (
        <ScrollView style={AS.container}>
            <View key="A0" style={styles.totalWrapper}>
                <View style={styles.chartHeader}>
                    {fetching ? (
                        <ActivityIndicator color="white" size="small" animating={true} />
                    ) : (
                        <React.Fragment>
                            <Text style={styles.label}>TOTAL DISPONIBLE</Text>
                            <Text style={styles.total}>{`DA ${profile.credit ? moneyFormat(profile.credit) : 0}`}</Text>
                        </React.Fragment>
                    )}
                </View>
                <CreditChart 
                    data={vouchers.reverse()}
                    fetching={fetching} />
            </View>
            {fetching ? (
                <Loading />
            ) : (vouchers.length > 0 ? (
                <View style={styles.table}>
                    <View style={AS.flexRowBetween}>
                        <Text style={styles.title}>Historique</Text>
                        <TouchableItem onPress={() => navigation.navigate('Vouchers')}>
                            <View style={styles.buttonWrapper}>
                                <Text style={styles.button}>Voir tout</Text>
                            </View>
                        </TouchableItem>
                    </View>
                    {vouchers.map((item, key) => (
                        <ListItem 
                            key={key} 
                            title={item.businessName} 
                            subtitle={`Reçu le ${(new Date(item.createdAt._seconds * 1000)).toLocaleDateString()}`}
                            titleStyle={styles.itemTitle}
                            subtitleStyle={{fontFamily: AS.fonts.regular, color: AS.colors.gray}}
                            rightElement={<Text style={styles.itemAmount}>{`DA ${moneyFormat(item.amount)}`}</Text>}
                            topDivider 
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
                    action={fetchChartData} />
            ) : (
                <Empty 
                    icon="inbox"
                    text="Vous n'avez pas de crédit pour le moment" 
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

export default connect(mapStateToProps)(CreditReceived);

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