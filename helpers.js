import validator from 'validator';

export const validate = (input, type, required = false) => {
    if(!required && validator.isEmpty(input)) {
        return {valid: true};
    }
    const _input = input.trim();
    switch(type) {
        case "email":
            return validator.isEmail(_input) ? {valid: true} : {valid: false, error: "L'adresse e-mail n'est pas valide"};
        case "name":
            return validator.isLength(_input, 2, 20) ? {valid: true} : {valid: false, error: "Le nom n'est pas valide, il doit comprendre de 2 à 20 caractères alphanumériques"};
        case "address":
            return validator.isLength(_input, 10, 150) ? {valid: true} : {valid: false, error: "L'adresse n'est pas valide, elle doit comporter au maximum 150 caractères alphanumériques"};
        case "phone":
            return validator.isMobilePhone(_input) ? {valid: true} : {valid: false, error: "Le numéro de téléphone n'est pas valide"};
        case "zip":
            return validator.isPostalCode(_input, 'any')  ? {valid: true} : {valid: false, error: "Le code postal n'est pas valide"};
        case "string":
            return !validator.isEmpty(_input) ? {valid: true} : {valid: false, error: "L'entrée n'est pas valide, elle doit être composée uniquement de caractères alphanumériques"};
        case "password":
            return validator.isLength(_input, 6, 100) ? {valid: true} : {valid: false, error: "Le mot de passe n'est pas valide, il doit contenir au moins 6 caractères"};
        case "title":
            return validator.isLength(_input, 2, 250) ? {valid: true} : {valid: false, error: "Le titre n'est pas valide, il doit comporter de 2 à 250 caractères alphanumériques"};
        case "text":
            return validator.isLength(_input, 10, 2000) ? {valid: true} : {valid: false, error: "Le titre n'est pas valide, il doit contenir de 10 à 2000 caractères alphanumériques"};
    }
};

export const ngrams = (text) => {
    const a = text.toLowerCase().split(' ');
    let grams = [];
    a.forEach(k => {   
        for(var i = 3; i <= k.length; i++){
            grams.push(k.slice(0, i));
        }
    });
    return grams;
};

const place_path = 'place';
const autocomplete_path = 'autocomplete';
const google_base_url = 'https://maps.googleapis.com/maps/api';
const reverseGeoCodePath = 'geocode';
const place_details_path = 'details';
const format = 'json';
const params = {
    key: 'AIzaSyD2QszFP6BVPq06AMiVPgVFdENgVHmj8TU',
    language: 'fr'
};

export const placeAutocomplete = (query, restricted = true) => {
    let url = `${google_base_url}/${place_path}/${autocomplete_path}/${format}?input=${query}&key=${params.key}&language=fr`;
    restricted ? url = `${url}&components=country:dz` : null;
    return new Promise((resolve, reject) => {
        fetch(url)
            .then(response => {
                if(!response.ok) {
                    throw new Error('Request Failed');
                }
                return response.json();
            })
            .then(results => {
                resolve(results);
            })
            .catch(err => {
                reject(err);
            });
    });
};

export const placeDetails = placeId => {
    let url = `${google_base_url}/${place_path}/${place_details_path}/${format}?place_id=${placeId}&key=${params.key}&language=fr`;
    return fetch(url);
};

export const formatPlaceDetailsResponse = response => {
    let result = response.result;
    return {
        name: result.formatted_address,
        place_id: result.place_id,
        location: {
            latitude: result.geometry.location.lat,
            longitude: result.geometry.location.lng
        }
    };
};

export const getThumb = (url, size = 200) => {
    return url.replace('.jpg', `_${size}x${size}.jpg`);
};

export const moneyFormat = (amount, n, x) => {
    if(!amount) {
        return '';
    }
    var re = '\\d(?=(\\d{' + (x || 3) + '})+' + (n > 0 ? '\\.' : '$') + ')';
    return parseFloat(amount).toFixed(Math.max(0, ~~n)).replace(new RegExp(re, 'g'), '$&,');
};

export const stemm = (txt) => {
    const re_e = /ë|é|ê|è/gm;
    const re_a = /â|à/gm;
    const re_c = /ç/gm;
    const re_i = /ï|î/gm;
    const re_u = /û|ù/gm;
    const re_o = /ô/gm;
    return txt.replace(re_e, 'e').replace(re_a, 'a').replace(re_c, 'c').replace(re_i, 'i').replace(re_u, 'u').replace(re_o, 'o');
}