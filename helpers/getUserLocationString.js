const getUserLocationHeaderString = (lat, lng, address)=> {
    return JSON.stringify({
        lat: lat,
        lng: lng,
        address: address,
        showUserDefaultAddressHint: false
    })
}

module.exports = {
    getUserLocationHeaderString
}