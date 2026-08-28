import React from 'react';
import AS from '../styles';
import { View, TouchableNativeFeedback, Text } from 'react-native';
import { Input, Button } from 'react-native-elements';
import { validate } from '../helpers';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import TouchableItem from './common/TouchableItem';

const GenderRegistration = ({onSubmit}) => {
    const [gender, setGender] = React.useState(null);

    React.useEffect(() => {
        if(gender) {
            setTimeout(() => onSubmit({gender}), 1000);
        }
    }, [gender]);

    return (
        <View style={styles.container}>
            <View style={{padding: 15}}>
                <Text style={styles.title}>Homme ou Femme ?</Text>
                <Text style={styles.subtitle}>Aidez-nous à vous recommander la contenue qui vous intéresse</Text>
            </View>
            <View style={styles.wrapper}>
                <View style={[styles.grid, {paddingRight: 7}]}>
                    <TouchableItem onPress={() => setGender('male')}>
                        <View style={[styles.button, gender === 'male' ? styles.active : {}]}>
                            <Icon name="gender-male" size={30} color={gender === 'male' ? AS.colors.primary : AS.colors.regular} />
                            <Text style={[styles.text, gender === 'male' ? styles.activeText : {}]}>Homme</Text>
                        </View>
                    </TouchableItem>
                </View>
                <View style={[styles.grid, {paddingLeft: 7}]}>
                    <TouchableItem onPress={() => setGender('female')}>
                        <View style={[styles.button, gender === 'female' ? styles.active : {}]}>
                            <Icon name="gender-female" size={30} color={gender === 'female' ? AS.colors.primary : AS.colors.regular} />
                            <Text style={[styles.text, gender === 'female' ? styles.activeText : {}]}>Femme</Text>
                        </View>
                    </TouchableItem>
                </View>
            </View>
        </View>
    )
};

export default GenderRegistration;


const styles = {
    container: {
        flex:1,
    },
    wrapper: {
        ...AS.flexRowStart,
        marginTop: 15,
        paddingHorizontal: 15,
    },
    grid: {
        flex: 1,
    },
    button: {
        paddingVertical: 30,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: AS.colors.gray,
        borderRadius: 5,
    },
    text: {
        fontFamily: AS.fonts.regular,
        fontSize: 20,
        color: AS.colors.regular,
    },
    active: {
        borderColor: AS.colors.primary
    },
    activeText: {
        color: AS.colors.primary
    },
    title: {
        fontFamily: AS.fonts.bold,
        fontSize: 35,
        color: AS.colors.dark
    },
    subtitle: {
        color: AS.colors.regular, 
        fontSize: 16, 
        marginTop: 10,
        fontFamily: AS.fonts.regular
    }
};