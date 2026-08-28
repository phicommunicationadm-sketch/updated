import React, { PureComponent } from 'react';
import { View, Text, ScrollView } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import TouchableItem from './common/TouchableItem';
import AS from '../styles';

export default class SortBottomSheet extends PureComponent {

    render() {
        const {onSortKeyPress, selected, list} = this.props;
        const data = list;
        return (
            <ScrollView style={styles.container}>
                {data.map((item, key) => {
                    const isSelected = selected && item.key === selected;
                    return (
                        <TouchableItem key={key} onPress={() => onSortKeyPress(item.key)}>
                            <View style={styles.itemWrapperStyle}>
                                <Text style={[styles.itemTextStyle, isSelected ? {color: AS.colors.primary} : {}]}>{item.title}</Text>
                                <Icon name={isSelected ? "checkbox-marked-circle" : "chevron-right"} size={20} color={isSelected ? AS.colors.primary : AS.colors.gray} />
                            </View>
                        </TouchableItem>
                    );
                })}
            </ScrollView>                                  
        );
    }
};

const styles = {
    container: {
        flex: 1
    },
    itemWrapperStyle: {
        paddingVertical: 13,
        paddingHorizontal: 20,
        ...AS.flexRowStart
    },
    itemTextStyle: {
        fontSize: 16,
        flex: 2,
        fontFamily: AS.fonts.regular,
        color: AS.colors.regular
    }
};
