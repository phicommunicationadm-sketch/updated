const APP_STYLE = {
    header: {
        backgroundColor: '#009688',
    },
    noShadow: {
        shadowRadius: 0, 
        shadowOffset: {height: 0},
        borderBottomWidth: 0,
        elevation: 0
    },
    headerTitleStyle: {
        fontFamily: "AverageSans-Regular",
        color: 'white',
    },
    headerRightButtonContainer: {
        width: 56,
        alignItems: 'center',
        justifyContent: 'center',
    },
    flexRowStart: {
        justifyContent: 'flex-start',
        flexDirection: 'row',
        alignItems: 'center',
    },
    flexRowBetween: {
        justifyContent: 'space-between',
        flexDirection: 'row',
        alignItems: 'center',
    },
    colors: {
        dark: '#333',
        regular: '#666',
        link: "#009688",
        primary: "#009688",
        primaryLight: "#9DE6FD",
        secondary: "#5887FF",
        gray: "#ccc",
        grayDark: "#AAA",
        grayLight: "#f3f3f3",
        green: "#16C172",
        greenLight: "#6ad7a5",
        red: "#FF5964",
        redLight: "#ff868e",
        yellow: "#FFBA49",
        border: "#eee", 
    },
    container: {
        flex: 1
    },
    fonts: {
        regular: "AverageSans-Regular", //"Poppins-Regular",
        bold: "Poppins-Bold",
        black: "Poppins-Black",
        medium: "Poppins-Medium"
    },
    tag: {
        backgroundColor: "#5887FF",
        paddingVertical: 4,
        paddingHorizontal: 13,
        borderRadius: 15,
        marginRight: 5,
    },
    tagText: {
        color: 'white',
        fontSize: 15,
        fontFamily: "AverageSans-Regular",
    },
    regular: {
        fontFamily: "AverageSans-Regular",
        color: '#666',
        fontSize: 16
    },
    title: {
        fontFamily: "Poppins-Bold",
        color: '#333',
        fontSize: 16     
    },
    centered: {
        alignItems: 'center',
        justifyContent: 'center'
    },
    buttonProps: {
        buttonStyle: {
            backgroundColor: '#009688'
        },
        titleStyle: {
            fontFamily: "AverageSans-Regular",
            color: 'white',
            fontSize: 16         
        }
    }
};

export default {...APP_STYLE};
