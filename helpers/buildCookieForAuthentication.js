const {
    __SW,
    DEVICE_ID,
    SID,
    FONTS_LOADED,
    GCL_AU,
    GID,
    IS_LOGGED_IN,
    SESSION_TID,
    DADL,
    OT,
    GA,
    GA_YE38MFJRBZ,
    GA_34JYJ0BCRN,
    GAT_0
} = require('../constants/envConstants');

const buildCookieForSwiggyAuth = (userLocationString)=> {
    const cookieString = `__SW=${__SW};_device_id=${DEVICE_ID};_sid=${SID};fontsLoaded=${FONTS_LOADED};_gcl_au=${GCL_AU};_gid=${GID};_is_logged_in=${IS_LOGGED_IN};_session_tid=${SESSION_TID}; dadl=${DADL}; _ot=${OT}; userLocation=${userLocationString};_ga=${GA};_ga_YE38MFJRBZ=${GA_YE38MFJRBZ};_ga_34JYJ0BCRN=${GA_34JYJ0BCRN};_gat_0=${GAT_0}`;
    
    return cookieString.trim();

}

module.exports = {
    buildCookieForSwiggyAuth
}