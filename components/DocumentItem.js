import React from 'react';
import AS from '../styles';
import { View, Image } from 'react-native';
import {Bar} from 'react-native-progress';
import firebase from 'react-native-firebase';

const SIZE = 150;

function DocumentItem({document, index, onSuccess}) {
    const isNew = typeof(document) === 'object';

    const [progress, setProgress] = React.useState(0);
    const [uploading, setUploading] = React.useState(isNew);
    const [downloadURL, setDownloadURL] = React.useState(null);

    const upload = () => {
        !uploading ? setUploading(true) : null;
        const user = firebase.auth().currentUser;
        const storageRef = firebase.storage().ref();
        const uploadTask = storageRef.child(`documents/${user.uid}-${Date.now()}.jpg`).put(document.path);
        const unsubscribe = uploadTask.on(
            firebase.storage.TaskEvent.STATE_CHANGED, 
            snapshot => {
                const _progress = (snapshot.bytesTransferred / snapshot.totalBytes);
                setProgress(_progress);
                if (snapshot.state === firebase.storage.TaskState.SUCCESS) {
                    snapshot.ref.getDownloadURL().then((url) => {
                        setDownloadURL(url);
                    });
                }
            },
            error => {
                unsubscribe();
                setUploadError(error);   
            }
        );
    };

    React.useEffect(() => {
        if(isNew) {
            upload();
        }
    }, []);

    React.useEffect(() => {
        if(downloadURL) {
            onSuccess(downloadURL, index);
        }
    }, [downloadURL]);

    return (
        <View style={styles.wrapper}>
            {isNew ? (
                <React.Fragment>
                    <Image source={{uri: document.path}} resizeMode="contain" style={styles.image} />
                    <View style={styles.progressWrapper}>
                        <Bar 
                            width={120}
                            showsText={true} 
                            textStyle={{...AS.regular, color: "white"}} 
                            progress={progress}
                            formatText={() => `${parseInt(progress*100)}%`}
                            color="white" />
                    </View>
                </React.Fragment>
            ) : (
                <Image source={{uri: document}} style={styles.image} resizeMode="cover" />
            )}
        </View>
    );
}

export default DocumentItem;

const styles = {
    wrapper: {
        backgroundColor: AS.colors.grayLight,
        borderRadius: 5,
        width: SIZE,
        height: SIZE,
        marginRight: 15,
        marginBottom: 15,
    },
    image: {
        width: SIZE,
        height: SIZE,
        borderRadius: 5
    },
    progressWrapper: {
        backgroundColor: 'rgba(0, 0, 0, 0.3)',
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        ...AS.centered
    }
};