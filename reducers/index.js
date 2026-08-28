import { combineReducers } from "redux";
import UserReducer from "./UserReducer";
import FavReducer from "./FavReducer";
import CartReducer from "./CartReducer";
import AppReducer from "./AppReducer";

export default combineReducers({
    user: UserReducer,
    favorite: FavReducer,
    cart: CartReducer,
    app: AppReducer
});