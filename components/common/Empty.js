import React from 'react';
import {View, Text} from 'react-native';
import Icon from 'react-native-vector-icons/AntDesign';
import AS from '../../styles';

const Empty = ({label, text, containerStyle, icon}) => {
    return (
        <View style={[AS.container, AS.centered, {backgroundColor: AS.colors.grayLight}, containerStyle]}>
            <Icon name={icon || "meh"} size={80} color={AS.colors.gray} />
            <Text style={styles.text}>{text || `Aucun ${label} pour le moment.`}</Text>
        </View>
    );
};

export default Empty;

const styles = {
    text: {
        ...AS.regular,
        color: AS.colors.grayDark, 
        textAlign: 'center', 
        paddingHorizontal: 30, 
        marginTop: 15
    }
};