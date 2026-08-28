import React, {useEffect, useState} from 'react';
import {View, ActivityIndicator, Image, Text} from 'react-native';
import AS from '../../styles';

const AvatarComponent = ({size = 100, user, url, fetching, title = ''}) => {
    const [imageUrl, setImageUrl] = useState(url);

    useEffect(() => {
        if(url !== undefined && url !== '' && url !== imageUrl) {
            setImageUrl(url);
        }
    }, [url]);

    return (
        <View style={[styles.avatar, {width: size, height: size, borderRadius: Math.round(size/2)}]}>
            {url ? (
                <Image 
                    source={{uri: imageUrl}} 
                    onError={(err) => __DEV__ & console.log(err)} 
                    style={{width: size, height: size}} 
                    resizeMode="cover" />
            ) : (
                <View style={[AS.container, AS.centered]}>
                    <Text style={[styles.title, {fontSize: parseInt(0.5 * size)}]}>{title}</Text>
                </View>
            )}
            {fetching && (
                <View style={styles.fetchWrapper}>
                    <ActivityIndicator animating={true} size="small" color="white" />
                </View>
            )}
        </View>
    );
};

export default AvatarComponent;

const styles = {
    avatar: {
        backgroundColor: AS.colors.gray,
        overflow: 'hidden'
    },
    fetchWrapper: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.3)',
        ...AS.centered
    },
    title: {
        fontFamily: AS.fonts.regular,
        color: 'white',
    }
};