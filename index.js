const express = require("express");
const cors = require("cors");
const { PORT } = require("./constants/envConstants");
const open = require('open')
const {
  getRestaurantByNameInSwiggy,
  getItemByNameInRestaurantSwiggy,
  buildCartItems,
  addItemsToCart,
} = require("./services/getRestaurantByName");
const envConstants = require("./constants/envConstants");
const { callChatCompletionApiWithStructuredOutput } = require("./helpers/callChatCompletionOpenAiApi");
// const { getRequestHeadersFromOrigin } = require("./helpers/getRequestHeadersFromSwiggy");
const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Welcome to swiggy automation project");
});

// app.post('/connect-swiggy', async (req, res)=> {
//   try {
//     const headersFromOrigin = await getRequestHeadersFromOrigin();

//     return res.status(200).json({
//       headers: headersFromOrigin
//     })
//   } catch (error) {
//     console.log('error ', error)
//     return res.status(500).json({
//       message: "Unable"
//     })
//   }
// })

app.post("/order", async (req, res) => {
  const { lat, lng, userQuery } = req.body;

  const getOrderDetails = await callChatCompletionApiWithStructuredOutput(userQuery);

  console.log(getOrderDetails)
  if (getOrderDetails.restaurant_name == "" || getOrderDetails.restaurant_name == undefined) {
    return res.status(400).json({
      message: "No restaurant found"
    })
  }

  const {restaurant_name, item_details} = getOrderDetails;
  // Step - 1 Search The Restaurant
  const getRestaurantSearchResults = await getRestaurantByNameInSwiggy(
    restaurant_name,
    lat,
    lng
  );

  if (getRestaurantSearchResults == 0) {
    return res.status(400).json({
      message: "Something is wrong",
    });
  }

  const restaurantSuggestionData =
    getRestaurantSearchResults.data.suggestions[0];

  if (restaurantSuggestionData.type != "RESTAURANT") {
    return res.status(400).json({
      message: `No restaurant available at this moment as per your given name: ${restaurant_name}`,
    });
  }
  const { csrfToken } = getRestaurantSearchResults;

  if (
    restaurantSuggestionData.orderability &&
    (restaurantSuggestionData.orderability["availability"] != true ||
      restaurantSuggestionData.orderability["serviceability"] != true)
  ) {
    return res.status(400).json({
      message: `${restaurantSuggestionData.text} is not available to serve your request. Thank you.`,
    });
  }

  const { metadata, restaurantId } = restaurantSuggestionData;
  let itemsArray = [];
  let errorMessageForRestaurant = ""
  let isErrorForRestaurant = false;
  for (let item of item_details) {
    let { item_name, item_quantity } = item;

    // console.log('item ', item)

    const getDishSearchResults = await getItemByNameInRestaurantSwiggy(
      lat,
      lng,
      restaurantId,
      item_name,
      metadata
    );

    // console.log('getDishSearchResults ', getDishSearchResults)
    if (getDishSearchResults == 0) {
      errorMessageForRestaurant = `${item_name} dish is not found in the ${restaurant_name} restaurant.`;
      isErrorForRestaurant = true;
      break;
    } else {
      itemsArray.push({
        item_quantity: item_quantity,
        menu_item_id: getDishSearchResults.info.id,
      });
    }
  }

  if (isErrorForRestaurant == true) {
    return res.status(400).json({
        message: errorMessageForRestaurant
    })
  }

  let buildCartDetails = buildCartItems(itemsArray);

  if (buildCartDetails.length == 0) {
    return res.status(400).json({
      message: "No items found to add in cart",
    });
  } else {
    let addItemsToTheCart = await addItemsToCart(
      buildCartDetails,
      csrfToken,
      restaurantId,
      lat,
      lng
    );

    if (addItemsToTheCart == 0) {
      return res.status(400).json({
        message: "Unable to add items to the cart",
      });
    } else {
      // await open.default(envConstants.SWIGGY_REDIRECT_URL)
      return res.status(200).json({
        message: "Cart updated successfully",
        redirect_url: envConstants.SWIGGY_REDIRECT_URL,
      });
    }
  }
});

app.listen(PORT, () => {
  console.log(`Server is listenting on port ${PORT}`);
});
