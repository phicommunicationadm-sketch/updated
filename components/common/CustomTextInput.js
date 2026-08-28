import React, {Fragment} from 'react';
import {TextInput, Text} from 'react-native';
import AS from '../../styles';

const CustomTextInput = (props) => {
    return (
        <Fragment>
            <TextInput 
                {...props} 
                underlineColorAndroid={props.error ? AS.colors.redLight : AS.colors.grayLight} 
                style={[styles.input, props.style, props.error ? styles.inputError : {}]} />
            {props.error && <Text style={styles.error}>{props.error}</Text>}
        </Fragment>
    );
};

export default CustomTextInput;

const styles = {
    wrapper: {
        alignSelf: 'stretch',
    },
    input: {
        fontFamily: AS.fonts.regular,
        fontSize: 16,
        color: AS.colors.regular,
        backgroundColor: AS.colors.grayLight,
        borderRadius: 3,
        paddingLeft: 10,
        paddingVertical: 10,
    },
    error: {
        ...AS.regular,
        fontSize: 12,
        color: AS.colors.red
    },
    inputError: {
        backgroundColor: "#FFD1D4"
    }
};