import React from 'react';
import AS from '../styles';
import { View, Text, ScrollView, Dimensions } from 'react-native';
import { Button } from 'react-native-elements';
import BottomSheet from './common/BottomSheet';
import TouchableItem from './common/TouchableItem';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const JOBS = [
    "Délégation",
    "Distribution",
    "Médecin en formation",
    "Médecin installé", 
    "Médecin publique", 
    "Pharmacien en formation",
    "Pharmacien d’officine", 
    "Pharmacien", 
    "Vendeur en pharmacie",
    "Autre"
];

const JobRegistration = ({onSubmit}) => {
    const [job, setJob] = React.useState(null);
    const [open, setOpen] = React.useState(false);

    const submit = () => {
        onSubmit({job});
    };

    const onJobSelected = (k) => {
        setJob(k);
    };

    React.useEffect(() => {
        if(job) {
            setOpen(false);
            setTimeout(() => submit(), 300);
        }
    }, [job]);

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Quel est votre proffession?</Text>
            <View style={styles.nameWarpper}>
                <View style={styles.grid}>
                    <Button 
                        title={job || 'Votre profession'}
                        onPress={() => setOpen(true)}
                        type="outline"
                        buttonStyle={{backgroundColor: 'white', borderColor: AS.colors.primary, paddingVertical: 15}}
                        titleStyle={{...AS.regular, fontSize: 20, color: AS.colors.primary}}
                        raised={false}
                        icon={<Icon name="chevron-down" color={AS.colors.primary} size={24} style={{marginLeft: Dimensions.get('window').width - 210}} />}
                        iconRight={true} />
                </View>
            </View>
            <BottomSheet
                isOpen={open}
                height={320}
                cancellable={true}
                title="Choisissez parmi les propositions"
                onClose={() => setOpen(false)}>
                <ScrollView style={AS.container}>
                    {JOBS.map((k, key) => {
                        return (
                            <TouchableItem key={key} onPress={() => onJobSelected(k)}>
                                <View style={styles.itemWrapperStyle}>
                                    <Text style={[styles.itemTextStyle]}>{k}</Text>
                                    <Icon name="chevron-right" size={20} color={AS.colors.gray} />
                                </View>
                            </TouchableItem>
                        );
                    })}
                </ScrollView>
            </BottomSheet>
        </View>
    )
};

export default JobRegistration;


const styles = {
    nameWarpper: {
        ...AS.flexRowStart,
        marginTop: 15
    },
    grid: {
        flex: 1,
        paddingHorizontal: 10,
    },
    button: {
        marginHorizontal: 15,
        marginTop: 30,
        backgroundColor: AS.colors.primary
    },
    container: {
        flex:1,
    },
    title: {
        padding: 15,
        fontFamily: AS.fonts.bold,
        fontSize: 35,
        color: AS.colors.dark
    },
    itemWrapperStyle: {
        paddingVertical: 13,
        paddingHorizontal: 20,
        ...AS.flexRowStart
    },
    itemTextStyle: {
        fontSize: 16,
        flex: 2,
        fontFamily: AS.fonts.regular,
        color: AS.colors.regular
    }
};