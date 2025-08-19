const OpenAI = require("openai");
const { z } = require("zod");
const { zodTextFormat } = require("openai/helpers/zod");
const envConstants = require("../constants/envConstants");

const openAiClient = new OpenAI({
  apiKey: envConstants.OPEN_AI_API_KEY,
});

const ItemsSchema = z.object({
  restaurant_name: z.string(),
  item_details: z.array(
    z.object({
      item_name: z.string(),
      item_quantity: z.number().default(1),
    })
  ),
});

const callChatCompletionApiWithStructuredOutput = async (userQuery) => {
  try {
    const response = await openAiClient.responses.parse({
      model: "gpt-4.1-mini",
      input: [
        {
          role: "system",
          content: `You are an expert data extraction tool. 
            Extract restaurant name, item name, and item quantity. 
            If quantity is missing, set it to 1.
            
            EG: User Query: Order a burger and 2 french fries from macdonalds
            Output: {
                "restaurant_name": "Macdonalds",
                "item_details": [
                    {
                        "item_name": "Burger",
                        "item_quantity": 1
                    },
                    {
                        "item_name": "French Fries",
                        "item_quantity": 2
                    },
                ]
            }`,
        },
        { role: "user", content: userQuery },
      ],
      text: {
        format: zodTextFormat(
          ItemsSchema,
          "itemsSchema"
        ),
      },
    });
    const orderStructuredOutput = response.output_parsed;
    return orderStructuredOutput;
  } catch (err) {
    console.log("error ", err);
    throw new Error(err);
  }
};

module.exports = {
  callChatCompletionApiWithStructuredOutput,
};
