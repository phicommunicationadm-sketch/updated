import React from 'react';
import { View, Text, Dimensions } from 'react-native';
import AS from '../styles';
import TouchableItem from './common/TouchableItem';

const ProductOptions = ({product, selectedOptions, onOptionUpdate}) => {
    const {width: availableWidth} = Dimensions.get('window');

    function isSelected(option, value) {
        if(!selectedOptions) {
            return false;
        }
        const a = selectedOptions.find(k => k.name === option.name);
        return a ? (a.value === value) : false;    
    }

    return product.options && product.options.length > 0 ? (
        <View style={styles.wrapper}>
            {product.options.map((option, key) => (
                <View style={{marginBottom: 15}} key={key}>
                    <Text style={styles.optionTitleStyle}>{option.name !== "Title" ? option.name : "Variant"}</Text>
                    <View style={[AS.flexRowStart, {width: availableWidth - 15, flexWrap: 'wrap'}]}>
                        {option.values.map((item, key) => {
                            const selected = isSelected(option, item);
                            return (
                                <TouchableItem onPress={() => onOptionUpdate(option.name, item)} key={key}>
                                    <View style={[styles.valueWrapper, selected ? {borderColor: AS.colors.primary} : {}]}>
                                        <Text style={[styles.value, selected ? {color: AS.colors.primary} : {}]}>{item !== "Default Title" ? item : "Default variant"}</Text>
                                    </View>
                                </TouchableItem>
                            )}
                        )}
                    </View>
                </View>
            ))}
        </View>
    ) : null;
};

export default ProductOptions;

const styles = {
    wrapper: {
        borderTopColor: AS.colors.grayLight,
        borderTopWidth: 1,
        marginTop: 20,
        paddingTop: 10
    },
    title: {
        fontFamily: AS.fonts.bold,
        color: AS.colors.dark,
        fontSize: 15, 
        marginBottom: 10,
    },
    optionTitleStyle: {
        fontFamily: AS.fonts.regular, 
        marginBottom: 2, 
        fontSize: 15, 
        color: AS.colors.dark
    },
    optionValueStyle: {
        borderWidth: 1,
        borderRadius: 3,
        borderColor: AS.colors.gray,
        paddingVertical: 8,
        marginTop: 0,
    },
    optionTextStyle: {
        fontSize: 15,
        paddingLeft: 15,
        fontFamily: AS.fonts.regular,
        color: AS.colors.regular
    },
    optionContainerStyle: {
        marginBottom: 13,
        flex: 1,
        paddingLeft: 15
    },
    valueWrapper: {
        marginRight: 10, 
        borderColor: AS.colors.gray, 
        borderWidth: 1, 
        borderRadius: 3,
        marginBottom: 10
    },
    value: {
        fontFamily: AS.fonts.regular, 
        color: AS.colors.regular, 
        paddingHorizontal: 9, 
        paddingVertical: 3, 
        fontSize: 15
    }
};