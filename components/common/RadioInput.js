import React, {useState, useEffect} from 'react';
import {View, Text, TouchableWithoutFeedback} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import AS from '../../styles';

const RadioInput = ({isChecked = false, onChange, style}) => {
    const [checked, setChecked] = useState(isChecked);
    const _icon = checked ? "circle-slice-8" : "circle-outline";
    const _color = checked ? AS.colors.primary : AS.colors.regular;

    const onPress = () => {
        onChange(!checked);
        setChecked(!checked);
    };

    useEffect(() => {
        if(isChecked !== checked) {
            setChecked(isChecked);
        }
    }, [isChecked]);

    return (
        <TouchableWithoutFeedback onPress={onPress}>
            <View style={[styles.container, style]}>
                <Icon name={_icon} color={_color} size={18} />
            </View>
        </TouchableWithoutFeedback>
    );
};

export default RadioInput;

const styles = {
    container: {
        width: 30,
        height: 30
    }
};