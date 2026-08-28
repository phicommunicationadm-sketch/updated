import React from 'react';
import {View, Text} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import AS from '../../styles';
import TouchableItem from './TouchableItem';

const Error = ({text, action, buttonText = "Réessayer", containerStyle}) => {
    return (
        <View style={[AS.container, AS.centered, {backgroundColor: AS.colors.grayLight}, containerStyle]}>
            <Icon name="alert-octagram" size={100} color={AS.colors.gray} />
            <Text style={[AS.regular, {color: AS.colors.grayDark, textAlign: 'center', paddingHorizontal: 30, marginTop: 15}]}>{text || "Oops, une erreur est survenue, veuillez réessayer dans un moment"}</Text>
            {action && 
            <TouchableItem onPress={action}>
                <Text style={{...AS.regular, color:AS.colors.link, marginTop: 10}}>{buttonText}</Text>
            </TouchableItem>}
        </View>
    );
};

export default Error;