import React, { PureComponent } from 'react';
import {Button} from 'react-native-elements';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import AS from '../../styles';
import { TouchableWithoutFeedback, ActivityIndicator, View, Text } from 'react-native';

export default class CustomButton extends PureComponent {

    state = {
        height: 'auto',
        width: 'auto'
    }

    constructor() {
        super();
        this.onLayout = this.onLayout.bind(this);
        this.layouted = false;
    }

    onLayout(e) {
        if(!this.layouted) {
            this.layouted = true;
            this.setState({
                height: e.nativeEvent.layout.height,
                width: e.nativeEvent.layout.width
            });
        }
    }

    render() {
        const {onPress, text, style, textStyle, leftIcon, leftIconColor, leftIconSize,fetching} = this.props;
        return (
            <TouchableWithoutFeedback onPress={onPress} onLayout={(e) => this.onLayout(e)}>
                {fetching ? (
                    <View style={[styles.container, style, {height: this.state.height, width: this.state.width}]}>
                        <ActivityIndicator color="white" animating={true} size="small" />
                    </View>
                ) : (
                    <View 
                        style={[styles.container, leftIcon ? {...AS.flexRowStart} : {}, style, {height: this.state.height, width: this.state.width}]}>
                        {leftIcon && (
                            <Icon name={leftIcon} size={leftIconSize} color={leftIconColor} style={styles.leftIconStyle} />
                        )}
                        <Text style={[styles.buttonTextStyle, textStyle, leftIcon ? {marginLeft: -leftIconSize} : {}]}>{text}</Text>
                    </View>
                )}
            </TouchableWithoutFeedback>
        )
    }
};

const styles = {
    container: {
        borderRadius: 5,
        elevation: 1,
        backgroundColor: 'black',
        justifyContent: 'center',
        alignItems: 'center',
    },
    buttonTextStyle: {
        color: 'white',
        paddingVertical: 10,
        flexGrow: 2,
        textAlign: 'center',
        fontFamily: AS.fonts.bold
    },
    leftIconStyle: {
        marginLeft: 15
    }
};
