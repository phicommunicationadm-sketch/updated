import React from 'react';
import AS from '../styles';
import { View, FlatList, Text } from 'react-native';
import firebase from 'react-native-firebase';
import Loading from '../components/common/Loading';
import { ListItem } from 'react-native-elements';
import AvatarComponent from '../components/common/Avatar';
import { moneyFormat } from '../helpers';

export default function VouchersView({navigation}) {
    const [vouchers, setVouchers] = React.useState([]);
    const [fetching, setFetching] = React.useState(true);
    const [error, setError] = React.useState(null);

    const fetchVouchers = () => {
        if(!fetching) { setFetching(true)}
        const functions = firebase.app().functions('europe-west1');
        const callable = functions.httpsCallable('userCredit');
        callable({
            limit: 10,
            last: null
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
        fetchVouchers();
    }, []);

    function renderItem({item, index}) {
        return (
            <ListItem 
                title={item.businessName} 
                subtitle={`Reçu le ${(new Date(item.createdAt._seconds * 1000)).toLocaleDateString()}`}
                titleStyle={styles.itemTitle}
                subtitleStyle={{fontFamily: AS.fonts.regular, color: AS.colors.gray}}
                rightElement={<Text style={styles.itemAmount}>{`DA ${moneyFormat(parseFloat(item.amount))}`}</Text>}
                bottomDivider 
                leftAvatar={
                    <AvatarComponent 
                        url={item.logo} 
                        size={40} 
                        title={item.businessName[0]} />
                } />
        );
    }

    return (
        <View style={AS.container}>
            {fetching ? (
                <Loading />
            ) : (vouchers.length > 0 ? (
                <FlatList 
                    data={vouchers}
                    renderItem={renderItem} />
            ) : (error ? (
                <Error 
                    containerStyle={{backgroundColor: 'white'}}
                    action={fetchVouchers} />
            ) : (
                <Empty 
                    icon="inbox"
                    text="Vous n'avez pas de crédit pour le moment" 
                    containerStyle={{backgroundColor: 'white'}} />
            )))}
        </View>
    );
}

VouchersView.navigationOptions = {
    title: 'Crédit reçu',
    headerStyle: AS.header,
    headerTitleStyle: AS.headerTitleStyle,
    headerTintColor: 'white'
};

const styles = {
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
}