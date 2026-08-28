import React from 'react';
import AS from '../styles';
import { View, FlatList, Text } from 'react-native';
import firebase from 'react-native-firebase';
import Loading from '../components/common/Loading';
import { ListItem } from 'react-native-elements';
import AvatarComponent from '../components/common/Avatar';
import { moneyFormat } from '../helpers';

export default function UsedView({navigation}) {
    const [fetching, setFetching] = React.useState(true);
    const [orders, setOrders] = React.useState(false);
    const [error, setError] = React.useState(null);

    const fetchOrders = () => {
        if(!fetching) {setFetching(true);}
        const functions = firebase.app().functions('europe-west1');
        const callable = functions.httpsCallable('userPayments');
        callable({
            last: null,
            limit: 10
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

    function renderItem({item, index}) {
        return (
            <ListItem 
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
        );
    }

    console.log(orders);

    return (
        <View style={AS.container}>
            {fetching ? (
                <Loading />
            ) : (orders.length > 0 ? (
                <FlatList 
                    data={orders}
                    renderItem={renderItem} />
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
        </View>
    );
}

UsedView.navigationOptions = {
    title: 'Crédit utilisé',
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