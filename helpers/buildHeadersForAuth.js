const { USER_AGENT_HEADER } = require("../constants/envConstants")
const { buildCookieForSwiggyAuth } = require("./buildCookieForAuthentication")
const { getUserLocationHeaderString } = require("./getUserLocationString")

const buildSwiggyAuthHeaders = (lat, lng) => {
    const userLocationString = getUserLocationHeaderString(lat, lng, "address of lat lng")
    return {
        'Cookie': buildCookieForSwiggyAuth(userLocationString),
        "User-Agent": USER_AGENT_HEADER
    }
}

module.exports = {
    buildSwiggyAuthHeaders
}