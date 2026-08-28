import React from 'react';
import { View, Animated } from "react-native";
import { SearchBar } from "react-native-elements";
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import AS from '../styles';

const HEADER_HEIGHT = 75;

const HomeNav = ({children, navigation, animatedValue}) => {
    const [input, setInput] = React.useState('');
    const [options, setOptions] = React.useState([]);

    const search = () => {
        if(input.trim().length > 0) {
            navigation.navigate('Search', {query: input});
        }
    };

    const offsetAnim = new Animated.Value(0);
    const clampedScroll = Animated.diffClamp(
            Animated.add(
                animatedValue.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, 1],
                    extrapolateLeft: 'clamp',
                }),
                offsetAnim,
            ),
            0,
            HEADER_HEIGHT,
        )

    const animatedStyles = {
        transform: [{
            translateY: clampedScroll.interpolate({
                inputRange: [0, HEADER_HEIGHT],
                outputRange: [0, -HEADER_HEIGHT],
                useNativeDriver: true
            })
        }],
    };

    const opacity = clampedScroll.interpolate({
        inputRange: [0, HEADER_HEIGHT],
        outputRange: [1, 0],
        useNativeDriver: true    
    });

    return (
        <Animated.View style={[styles.wrapper, animatedStyles]}>
            <SearchBar 
                searchIcon={<Icon color="white" name="magnify" size={24} />}
                leftIconContainerStyle={{marginLeft: 20}}
                inputStyle={styles.inputStyle} 
                placeholderTextColor="rgba(255, 255, 255, 0.5)" 
                containerStyle={styles.inputContainer} 
                placeholder="Chercher sur PHI"
                value={input}
                onChangeText={t => setInput(t)}
                onSubmitEditing={search}
                blurOnSubmit={true}
                platform="android" />
            {children}
        </Animated.View>
    );
};

export default HomeNav;

const styles = {
    wrapper: {
        backgroundColor: '#009688',
        padding: 15,
        paddingBottom: 0,
        elevation: 4,
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
    },
    inputStyle:{
        backgroundColor: '#45B2A8', 
        color: 'white', 
        paddingVertical: 0,
        fontFamily: AS.fonts.regular,
    },
    inputContainer:{
        backgroundColor: '#45B2A8', 
        borderRadius: 5
    }
};