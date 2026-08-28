import React from 'react';
import { View, Image, Dimensions, TouchableWithoutFeedback, Modal, ActivityIndicator, SafeAreaView } from "react-native";
import AS from '../styles';
import Carousel, {Pagination} from 'react-native-snap-carousel';
import { getThumb } from "../helpers";
import ImageViewer from 'react-native-image-zoom-viewer';
import LinearGradient from 'react-native-linear-gradient';
import TouchableItem from './common/TouchableItem';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Orientation from 'react-native-orientation-locker';


const ITEM_HEIGHT = 300;

const ProductImages = ({navigation, product, selectedImage}) => {
    const {placeholder} = navigation.state.params;
    const {width} = Dimensions.get('window');

    const [loaded, setLoaded] = React.useState([]);
    const [current, setCurrent] = React.useState(0);
    const [open, setOpen] = React.useState(false);

    let swiperRef = React.useRef();
 
    function renderItem({item, index}) {
        return (
            <TouchableWithoutFeedback onPress={() => setOpen(true)}>
                <Image 
                    source={{uri: getThumb(item, 600)}} 
                    resizeMode="cover" 
                    style={{width, height: ITEM_HEIGHT}} />
            </TouchableWithoutFeedback>
        );
    }

    React.useEffect(() => {
        if(selectedImage) {
            const selectedImageIndex = product.images.findIndex(k => k === selectedImage);
            if(selectedImageIndex) {
                swiperRef.current.snapToItem(selectedImageIndex);
            }
        }
    }, [selectedImage]);

    React.useEffect(() => {
        if(open) {
            Orientation.unlockAllOrientations();
        } else {
            Orientation.lockToPortrait();
        }
    }, [open]);

    return (
        <View style={styles.wrapper}>
            {!product ? (
                <React.Fragment>
                    {placeholder && (
                        <Image source={{uri: placeholder}} resizeMode="cover" style={styles.image} />
                    )}
                </React.Fragment>
            ) : (
                <React.Fragment>
                    <Carousel 
                        ref={swiperRef}
                        firstItem={0}
                        data={product.images}
                        sliderWidth={width}
                        itemWidth={width}
                        sliderHeight={ITEM_HEIGHT}
                        renderItem={renderItem}
                        onSnapToItem={i => setCurrent(i)} />
                    <LinearGradient 
                        colors={['rgba(0, 0, 0, 0.4)', 'rgba(0, 0, 0, 0)']}
                        style={styles.topGradient} />
                    <LinearGradient 
                        colors={['rgba(0, 0, 0, 0)', 'rgba(0, 0, 0, 0.3)']}
                        style={styles.bottomGradient} />
                    <Pagination 
                        activeDotIndex={current}
                        dotsLength={product.images.length}
                        containerStyle={styles.dotsContainer}
                        dotStyle={{backgroundColor: 'white'}} />
                    <Modal 
                        visible={open} 
                        onRequestClose={() => setOpen(false)}
                        transparent={true}>
                        <SafeAreaView style={{flex:1, backgroundColor: 'black'}}>
                            <ImageViewer 
                                imageUrls={product.images.map(k => ({url: k}))}
                                loadingRender={() => <ActivityIndicator animating={true} color="white" />}
                                saveToLocalByLongPress={false} />
                            <TouchableItem onPress={() => setOpen(false)}>
                                <View style={{position: 'absolute', top: 50, left: 10, width: 50, height: 50, ...AS.centered}}>
                                    <Icon name="close" color="white" size={30} />
                                </View>
                            </TouchableItem>
                        </SafeAreaView>
                    </Modal>
                </React.Fragment>
            )}
        </View>
    );
};

export default ProductImages;

const styles = {
    wrapper: {
        height: ITEM_HEIGHT,
        backgroundColor: AS.colors.grayLight
    },
    image: {
        height: ITEM_HEIGHT,
        width: '100%'
    },
    dotsContainer: {
        position: 'absolute',
        bottom: -15
    },
    bottomGradient: {
        height: 50, 
        position: 'absolute', 
        left: 0, 
        right: 0, 
        bottom: 0
    },
    topGradient: {
        height: 50, 
        position: 'absolute', 
        left: 0, 
        right: 0, 
        top: 0        
    }
};