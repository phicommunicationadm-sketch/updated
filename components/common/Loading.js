import React, { PureComponent } from 'react';
import { View, ActivityIndicator } from 'react-native';
import AS from '../../styles';

export default class Loading extends PureComponent { 

    render() {
        return (
            <View style={[AS.container, AS.centered]}>
                <ActivityIndicator 
                    animating={true} 
                    size="large"
                    color={AS.colors.primary} />
            </View>
        );
    }
}
