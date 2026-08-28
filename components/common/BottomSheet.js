import React, { PureComponent } from 'react';
import { 
    View, 
    Text, 
    Animated, 
    TouchableWithoutFeedback, 
    Dimensions, 
    Modal
} from 'react-native';
import AS from '../../styles';
import { Button } from 'react-native-elements';

export default class BottomSheet extends PureComponent {

    constructor() {
        super();
        this.open = this.open.bind(this);
        this.close = this.close.bind(this);
        this.toggle = this.toggle.bind(this);
        this.state = {
            animatedValue: new Animated.Value(0),
            visible: false
        };
    }

    _animate(toValue, callback) {
        Animated.timing(this.state.animatedValue, {
            toValue: toValue,
            duration: 300,
            useNativeDriver: true
        }).start(() =>
            callback ? callback() : null
        );
    }

    componentDidUpdate(prevProps, prevState) {
        const {visible} = this.state;
        const {isOpen} = this.props;
        if(visible && !prevState.visible) {
            this._animate(1)
        } else if(!prevProps.isOpen && isOpen) {
            this.setState({visible: true});
        } else if(prevProps.isOpen && !isOpen) {
            this.setState({visible: false});
        }
    }

    render() {
        const {title, height, cancellable} = this.props;
        const {height: availableHeight} = Dimensions.get('window');
        const opactiyAnim = this.state.animatedValue.interpolate({
            inputRange: [0, 1],
            outputRange: [0, 1] 
        });
        const translateAnim = this.state.animatedValue.interpolate({
            inputRange: [0, 1],
            outputRange: [availableHeight, -10]
        });
        return (
            <Modal  
                transparent={true}
                animationType="none"
                visible={this.state.visible} 
                onRequestClose={this.close}>
                <TouchableWithoutFeedback onPress={this.close}>
                    <Animated.View style={[styles.bgStyle, {opacity: opactiyAnim}]} />
                </TouchableWithoutFeedback>
                <Animated.View style={[styles.contentContainerStyle, {height: height, transform: [
                    {translateY: translateAnim}
                ]}]}>
                    {title && 
                    <View style={styles.titleContainerStyle}>
                        <Text style={styles.titleStyle}>{title}</Text>
                    </View>}
                    {this.props.children}
                    {cancellable && (
                        <Button 
                            title="Annuler" 
                            {...AS.buttonProps}
                            containerStyle={{marginHorizontal: 20, marginBottom: 15,}} 
                            onPress={this.close} />
                    )}
                </Animated.View>
            </Modal>
        );
    }

    open() {
        this.setState({
            visible: true
        });
    }

    close() {
        const {onClose} = this.props;
        this._animate(0, () => {
            this.setState({
                visible: false
            });
            onClose();
        });
    }

    toggle() {
        this.setState({
            visible: !this.state.visible
        });
    }
};

const styles = {
    bgStyle: {
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        flex: 1
    },
    contentContainerStyle: {
        backgroundColor: 'white',
        position: 'absolute',
        bottom: 10,
        left: 10,
        right:10,
        borderRadius: 10,
    },
    titleContainerStyle: {
        paddingHorizontal: 20,
        paddingVertical: 15,
    },
    titleStyle: {
        fontFamily: AS.fonts.bold,
        fontSize: 18,
        color: AS.colors.dark
    }
};