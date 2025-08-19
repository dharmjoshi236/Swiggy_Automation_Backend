const { AXIOS_URL } = require("../constants/envConstants");
const { buildSwiggyAuthHeaders } = require("../helpers/buildHeadersForAuth");
const { getRequestToSwiggyUrl, postRequestToSwiggyUrl } = require("../helpers/callApis");

const getRestaurantByNameInSwiggy = async (
  restaurantName,
  latitude,
  longitude
) => {
  try {
    const buildUrl =
      AXIOS_URL +
      `/dapi/restaurants/search/suggest?lat=${latitude}&lng=${longitude}&str=${restaurantName}&trackingId=undefined&includeIMItem=true`;
    const getHeaders = buildSwiggyAuthHeaders(latitude, longitude);

    const getResults = await getRequestToSwiggyUrl(buildUrl, getHeaders);

    if (getResults.status == 200) {
      return getResults.data;
    } else {
      console.log("Unable to get the results");
      return 0;
    }
  } catch (error) {
    console.log("error in getting restuarant name ", error);
    throw new Error(error);
  }
};

const getItemByNameInRestaurantSwiggy = async (
  latitude,
  longitude,
  restuarantId,
  itemName,
  restaurantMetadataString
) => {
  try {
    const buildUrl =
      AXIOS_URL +
      `/dapi/menu/pl/search?lat=${latitude}&lng=${longitude}&restaurantId=${restuarantId}&isMenuUx4=true&query=${itemName}&metaData=${restaurantMetadataString}&submitAction=SUGGESTION`;
    const getHeaders = buildSwiggyAuthHeaders(latitude, longitude);

    // console.log("build url ", buildUrl);
    const getResults = await getRequestToSwiggyUrl(buildUrl, getHeaders);

    if (getResults.status == 200) {
    //   console.log("get results ", getResults)
      if (getResults?.data?.data?.cards == undefined || getResults?.data?.data?.cards == null) {
        return 0;
      } else {
          return getResults?.data?.data?.cards[0]?.card?.card || 0;
        }
    } else {
      console.log("Unable to get the results");
      return 0;
    }
  } catch (error) {
    console.log("error in getting dish ", error);
    throw new Error(error);
  }
};

const buildCartItems = (itemsArray)=> {
    let cartItemsArray = [];
    for (let item of itemsArray) {
        cartItemsArray.push(
            {
                "addons": [],
                "variants": [],
                "in_stock": 1,
                "menu_item_id": item.menu_item_id,
                "quantity": item.item_quantity,
                "rewardType": null
            })
    }

    return cartItemsArray;
}

const addItemsToCart = async (
  cartItems,
  csrfToken,
  restaurantId,
  latitude,
  longitude
) => {
  try {

    let buildUrl = AXIOS_URL + `/dapi/cart`;
    const getHeaders = buildSwiggyAuthHeaders(latitude, longitude);

    let dataToPost = {
      flushFirst: false,
      cart: {
        restaurantId: restaurantId,
        address_id: "",
        couponCode: "",
        cartItems: cartItems,
        mealItems: [],
        subscriptionItems: [],
      },
      _csrf: csrfToken,
    };

    let callAddToCartApi = await postRequestToSwiggyUrl(
        buildUrl,
        getHeaders,
        dataToPost
    );

    if (callAddToCartApi.status == 200) {
        return 1;
    } else {
        console.log("Unable to add items to the cart");
        return 0;
    }
  } catch (error) {
    console.log("error in updating the cart ", error);
    throw new Error(error);
  }
};

module.exports = {
  getRestaurantByNameInSwiggy,
  getItemByNameInRestaurantSwiggy,
  buildCartItems,
  addItemsToCart,
};
