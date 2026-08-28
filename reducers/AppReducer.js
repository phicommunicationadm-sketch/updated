import { APP_CONFIG_FETCHED } from "../actions/types";

const initial_value = {
    config: {
        ios_fbauth_enabled: false,
    },
    configFetched: false,
}; 

const AppReducer = (state = initial_value, action) => {

    switch(action.type) {

        case APP_CONFIG_FETCHED:
            return {
                ...state, 
                config: {
                    ...state.config, 
                    fb_auth_allowed: action.payload.fb_auth_allowed.val(),
                }, 
                configFetched: true
            };

        default:
            return {...state};
    };
};

export default AppReducer;