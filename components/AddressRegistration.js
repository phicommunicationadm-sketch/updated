import React from 'react';
import AS from '../styles';
import { View, ScrollView, Text } from 'react-native';
import { Input, Button, ListItem } from 'react-native-elements';
import { validate, placeAutocomplete } from '../helpers';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const InputRegistration = ({onSubmit, job}) => {
    const [input, setInput] = React.useState('');
    const [inputError, setInputError] = React.useState(null);
    const [options, setOptions] = React.useState([]);
    const [fetching, setFetching] = React.useState(false);
    const [address, setAddress] = React.useState(null);

    const _fetch = () => {
        if(fetching) {
            return;
        }
        setFetching(true);
        placeAutocomplete(input, true)
            .then(results => {
                results.predictions ? setOptions(results.predictions) : setOptions([]);
                setFetching(false);
            })
            .catch(err => {
                __DEV__ ? console.error(err) : null;
                setFetching(false);
            });
    };

    React.useEffect(() => {
        if(address) {
            onSubmit(address);
        }
    }, [address]);

    React.useEffect(() => {
        let active = true;
    
        if (input === '') {
            setOptions([]);
            return undefined;
        }
    
        active ? _fetch() : null;
    
        return () => {
            active = false;
        };
    }, [input]);

    let label = '';
    switch(job) {
        case "Délégation":
            label = "Adresse de votre entreprise";
            break;
        case "Distribution":
            label = "Adresse de votre entreprise";
            break;
        case "Médecin en formation":
            label = "Adresse";
            break;
        case "Pharmacien en formation":
            label = "Adresse";
            break;
        case "Pharmacien":
            label = "Adresse professionnelle";
            break;
        case "Médecin publique":
            label = "Adresse professionnelle";
            break;
        case "Vendeur en pharmacie":
            label = "Adresse de votre officine";
            break;
        case "Pharmacien d’officine":
            label = "Adresse de votre officine";
            break;
        case "Médecin installé":
            label = "Adresse de votre cabinet";
            break;
        default:
            label = "votre adresse";
            break;
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>{label}</Text>
            <View style={styles.nameWarpper}>
                <Input 
                    value={input} 
                    onChangeText={t => setInput(t)} 
                    leftIcon={
                        <Icon name="map-marker" color={AS.colors.regular} size={24} />
                    }
                    placeholder="Adresse" 
                    errorMessage={inputError ? inputError : ''} />
            </View>
            {options.length > 0 && (
                <ScrollView>
                    {options.map((item, key) => (
                        <ListItem 
                            key={key}
                            leftIcon={
                                <Icon name="map-marker" color={AS.colors.regular} size={24} />
                            }
                            onPress={() => setAddress({address: item.description, placeId: item.place_id})} 
                            title={item.description} 
                            titleStyle={AS.regular}
                            bottomDivider 
                            chevron />
                    ))}
                </ScrollView>
            )}
        </View>
    )
};

export default InputRegistration;


const styles = {
    nameWarpper: {
        ...AS.flexRowStart,
        marginTop: 15
    },
    grid: {
        flex: 1,
        paddingLeft: 10,
    },
    button: {
        marginHorizontal: 15,
        marginTop: 30
    },
    container: {
        flex:1,
    },
    title: {
        padding: 15,
        fontFamily: AS.fonts.bold,
        fontSize: 35,
        color: AS.colors.dark
    }
};