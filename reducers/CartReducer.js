import { ADD_TO_CART, CART_FETCH_SUCCESS, SIGNOUT_SUCCESS, PAYMENT_SUCCESS, CART_DEL_ITEM } from "../actions/types";

const initial_state = {
    cart: []
};

const CartReducer = (state = initial_state, action) => {
    switch(action.type) {

        case ADD_TO_CART:
            return {...state, cart: [...state.cart, action.payload]};

        case CART_FETCH_SUCCESS:
            return {...state, cart: action.payload};

        case SIGNOUT_SUCCESS:
            return {...state, cart: []};

        case PAYMENT_SUCCESS:
            return {...state, cart: []};

        case CART_DEL_ITEM: 
            return {...state, cart: state.cart.filter(k => k.id !== action.payload)};

        case 'persist/REHYDRATE':
            return action.payload && action.payload.cart ? {...state, ...action.payload.cart} : {...state};

        default: 
            return {...state};
    }
};

export default CartReducer;