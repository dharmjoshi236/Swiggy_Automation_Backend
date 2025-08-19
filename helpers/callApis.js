const axios = require('axios');

const getRequestToSwiggyUrl = async (url, headers) => {
    console.log('headers ', headers)
    try {
        let getResponseForGetApi = await axios.get(
            url,
            {
                headers: headers
            }
        );

        return getResponseForGetApi
    } catch (error) {
        console.log("error in calling get apis " , error);
        throw new Error(error);
    }
}

const postRequestToSwiggyUrl = async (url, headers, data)=> {
    try {
        let getResponseForPostApi = await axios.post(
            url,
            data,
            {
                headers: headers
            }
        );

        return getResponseForPostApi;
    } catch (error) {
        console.log('error in calling post apis ', error);
        throw new Error(error);
    }
}

module.exports = {
    getRequestToSwiggyUrl,
    postRequestToSwiggyUrl
}