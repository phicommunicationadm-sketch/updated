import { AUTH_STATE_CHANGED, PROFILE_INFO_CHANGED, REGISTRATION_COMPLETED, SIGNOUT_SUCCESS, NOTIFICATIONS_COUNT_CHANGED } from "../actions/types";

const initial_state = {
    user: null,
    profile: null,
    registrationCompleted: false,
    notificationsCount: 0
};

const UserReducer = (state = initial_state, action ) => {
    switch(action.type) {

        case AUTH_STATE_CHANGED:
            return {...state, user: action.payload};

        case PROFILE_INFO_CHANGED:
            return {...state, profile: action.payload};

        case REGISTRATION_COMPLETED: 
            return {...state, registrationCompleted: true};

        case SIGNOUT_SUCCESS: 
            return {...state, user: null, profile: null, registrationCompleted: false};
        
        case NOTIFICATIONS_COUNT_CHANGED:
            return {...state, notificationsCount: action.payload};

        case 'persist/REHYDRATE':
            return action.payload && action.payload.user ? {...state, ...action.payload.user} : {...state};
            
        default:
            return {...state};
    }
};

export default UserReducer;