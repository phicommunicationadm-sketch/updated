import React, { PureComponent } from 'react';
import { TouchableNativeFeedback, TouchableWithoutFeedback, Platform } from 'react-native';

export default class TouchableItem extends PureComponent {

    render() {
        const {onPress, style} = this.props;
        return Platform.OS === 'ios' ? (
            <TouchableWithoutFeedback onPress={onPress} style={style}>
                {this.props.children}
            </TouchableWithoutFeedback>
        ) : (
            <TouchableNativeFeedback onPress={onPress} style={style}>
                {this.props.children}
            </TouchableNativeFeedback>
        );
    }
}  