import {Button, Text} from 'react-native-elements';
import AS from './styles';

const Theme = {
    Button: {
        raised: true,
        titleStyle: {
            fontFamily: AS.fonts.regular,
        },
        containerStyle: {
            backgroundColor: AS.colors.primary
        }
    },
};

export default Theme;