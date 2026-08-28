import React, {PureComponent} from 'react';
import {View, Text, Animated} from 'react-native';
import AS from '../../styles';
import TouchableItem from './TouchableItem';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const HEADER_HEIGHT = 53;

class FilterBar extends PureComponent {

    constructor(props) {
        super();
        const offsetAnim = new Animated.Value(0);
        this.state = {
            offsetAnim,
            clampedScroll: Animated.diffClamp(
                Animated.add(
                    props.animatedValue.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0, 1],
                        extrapolateLeft: 'clamp',
                    }),
                    offsetAnim,
                ),
                0,
                HEADER_HEIGHT,
            ),
        };
    }

    render() {
        const {cells} = this.props;
        const translate = this.state.clampedScroll.interpolate({
            inputRange: [0, HEADER_HEIGHT],
            outputRange: [0, -HEADER_HEIGHT],
            extrapolate: "clamp",
            useNativeDriver: true
        });
        const opacity = this.state.clampedScroll.interpolate({
            inputRange: [0, HEADER_HEIGHT],
            outputRange: [1, 0],
            extrapolate: "clamp",
            useNativeDriver: true
        });
        return (
            <Animated.View style={[styles.wrapper, {opacity, transform: [{ translateY: translate }] }]}>
                {cells.map((item, key) => {
                    if(item.type === 'button') {
                        return (
                            <TouchableItem key={key} onPress={item.action}>
                                <View style={[styles.item, key === 0 ? styles.bordered : {}]}>
                                    {item.icon && (
                                        <Icon name={item.icon} color={AS.colors.regular} size={20} style={styles.icon} />
                                    )}
                                    <Text style={styles.text}>{item.text}</Text>
                                    <Icon name="menu-down" color={AS.colors.regular} size={20} />
                                </View>
                            </TouchableItem>
                        );
                    } else {
                        return (
                            <View key={key} style={[styles.item, key === 0 ? styles.bordered : {}]}>
                                {item.icon && (
                                    <Icon name={item.icon} color={AS.colors.regular} size={20} style={styles.icon} />
                                )}
                                <Text style={styles.text}>{item.text}</Text>
                            </View>
                        );                    
                    }
                })}
            </Animated.View>
        );
    }
};

export default FilterBar;

const styles = {
    wrapper: {
        ...AS.flexRowStart,
        elevation: 2,
        backgroundColor: 'white',
        paddingVertical: 10,
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0
    },
    item: {
        ...AS.flexRowStart,
        paddingHorizontal: 15,
        paddingVertical: 5,
        maxWidth: '50%'
    },
    text: {
        ...AS.regular,
        flexGrow: 2,
    },
    bordered: {
        borderRightColor: AS.colors.grayLight,
        borderRightWidth: 1,
    },
    icon: {
        marginRight: 10,
    }
};