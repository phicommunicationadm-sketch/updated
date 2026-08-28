import React from 'react';
import {Overlay, Button} from 'react-native-elements';
import { View, Text } from 'react-native';
import AS from '../../styles';
import LottieView from 'lottie-react-native';

export default function SuccessOverlay({text = "Ajouté au panier", buttonTitle = "Completer le paiement", action, onClose}) {
    return (
        <Overlay 
            isVisible
            windowBackgroundColor="rgba(0, 0, 0, .6)"
            width={300}
            height={500}
            onBackdropPress={onClose}>
            <View style={[AS.container]}>
                <View style={{flexGrow: 2, ...AS.centered}}>
                    <View>
                        <LottieView
                            source={require("../../assets/animations/433-checked-done.json")} 
                            autoPlay={true}
                            style={{marginTop: -50}}
                            autoSize
                            loop={false} />
                        <Text style={[AS.regular, {fontSize: 20, textAlign: 'center', marginTop: -100}]}>{text}</Text>
                    </View>
                </View>
                <Button 
                    title={buttonTitle}
                    buttonStyle={{backgroundColor: AS.colors.primary}}
                    titleStyle={{...AS.regular, color: 'white'}}
                    onPress={action} />
            </View>
        </Overlay>
    );
}