import React from 'react';
import AS from '../styles';
import { View, Text } from 'react-native';
import { Input, Button } from 'react-native-elements';
import { validate, ngrams } from '../helpers';

const NameRegistration = ({profile, onSubmit}) => {
    const [firstName, setFirstName] = React.useState(profile.firstName);
    const [firstNameError, setFirstNameError] = React.useState(null);
    const [lastName, setLastName] = React.useState(profile.lastName);
    const [lastNameError, setLastNameError] = React.useState(null);

    const submit = () => {
        onSubmit({firstName, lastName, ngrams: ngrams(`${firstName} ${lastName}`)});
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Avant de commencer, veuillez completez quelques informations</Text>
            <View style={styles.nameWarpper}>
                <View style={styles.grid}>
                    <Input 
                        value={firstName} 
                        onChangeText={t => setFirstName(t)} 
                        placeholder="Prénom" 
                        errorMessage={firstNameError ? firstNameError : ''}
                        onBlur={() => {
                            const v = validate(firstName, 'name', true);
                            !v.valid ? setFirstNameError(v.error) : (firstNameError ? setFirstNameError(null) : null);
                        }} />
                </View>
                <View style={styles.grid}>
                    <Input 
                        value={lastName} 
                        onChangeText={t => setLastName(t)} 
                        placeholder="Nom" 
                        errorMessage={lastNameError ? lastNameError : ''}
                        onBlur={() => {
                            const v = validate(lastName, 'name', true);
                            !v.valid ? setLastNameError(v.error) : (lastNameError ? setLastNameError(null) : null);
                        }} />
                </View>
            </View>
            <Button 
                title="Continuer" 
                containerStyle={styles.button}
                buttonStyle={{backgroundColor: AS.colors.primary}}
                onPress={submit} />
        </View>
    )
};

export default NameRegistration;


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
        marginTop: 30,
        backgroundColor: AS.colors.primary
    },
    container: {
        flex:1,
    },
    title: {
        padding: 15,
        fontFamily: AS.fonts.bold,
        fontSize: 24,
        color: AS.colors.dark
    }
};