import React, { PureComponent } from 'react';
import { View, Animated, ActivityIndicator } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { connect } from 'react-redux';
import TouchableItem from './TouchableItem';
import { FAV_ADD, FAV_REMOVE } from '../../actions/types';
import firebase from 'react-native-firebase';
import AS from '../../styles';
import * as Sentry from "@sentry/react-native";

class Fav extends PureComponent {

    state = {
        favoriteId: null,
        fetching: false
    };

    constructor() {
        super();
        this._toggle = this._toggle.bind(this);
        this.db = firebase.firestore();
    }

    componentDidMount() {
        const {favoriteId} = this.props;
        this.setState({
            favoriteId,
        });
    }

    componentDidUpdate(prevProps) {
        if(!prevProps.favoriteId && this.props.favoriteId) {
            this.setState({
                favoriteId: this.props.favoriteId
            });
        }
    }

    render() {
        const {product, style, size, favs, color, fetching} = this.props;
        const _icon = this.state.favoriteId ? "heart" : "heart-outline";
        const _color = this.state.favoriteId ? AS.colors.red : color;
        const AnimatedIcon = Animated.createAnimatedComponent(Icon);
        return (
            <TouchableItem onPress={this._toggle}>
                <View style={[styles.container, {width: size, height: size}, style]}>
                    {this.state.fetching || fetching ? (
                        <ActivityIndicator color={AS.colors.regular} size="small" animating={true} />
                    ) : (
                        <AnimatedIcon name={_icon} size={size} style={{color: _color}} />
                    )}
                </View>
            </TouchableItem>
        );
    }

    _toggle() {
        const {product, favs, dispatch, user, navigation} = this.props;
        if(!user) {
            navigation.navigate("Auth");
            return;
        }
        if(!this.state.favoriteId) {
            this.db.collection("favorites")
                .add({
                    userId: firebase.auth().currentUser.uid,
                    productId: product.id,
                    createdAt: firebase.firestore.Timestamp.now()
                })
                .then(ref => {
                    this.setState({
                        favoriteId: ref.id,
                        fetching: false
                    }, () => 
                        dispatch({
                            type: FAV_ADD,
                            payload: { 
                                id: product.id, 
                                title: product.title
                            }
                        })
                    );
                })
                .catch(err => {
                    __DEV__ ? console.log(err) : Sentry.captureException(err);
                    this.setState({
                        fetching: false
                    });
                });
        } else {
            this.db.collection("favorites").doc(this.state.favoriteId).delete()
                .then(r => {
                    this.setState({
                        favoriteId: null,
                        fetching: false
                    }, () => 
                        dispatch({
                            type: FAV_REMOVE,
                            payload: product.id
                        })
                    );
                })
                .catch(err => {
                    __DEV__ ? console.log(err) : Sentry.captureException(err);
                    this.setState({
                        fetching: false,
                    });
                });            
        }
        this.setState({
            fetching: true
        });
    }
};

Fav.defaultProps = {
    size: 20,
    color: "white"
};

const mapStateToProps = state => {
    return {
        favs: state.favorite.favs,
        user: state.user.user
    };
}

export default connect(mapStateToProps)(Fav);

const styles = {
    container: {
        position: 'absolute',
        top: 0,
        right: 0,
        alignItems: 'center',
        justifyContent: 'center',
    }
};
