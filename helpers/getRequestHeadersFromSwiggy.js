const puppeteer = require("puppeteer-core");

const TARGET_API = "https://www.swiggy.com/dapi/cart";
const TARGET_PAGE_KEYWORD = "swiggy.com"; // page URL/title to match

const getRequestHeadersFromOrigin = async () => {
  const browser = await puppeteer.connect({
    browserURL: "http://127.0.0.1:9222"
  });

  const pages = await browser.pages();
  const page = pages.find(p => p.url().includes(TARGET_PAGE_KEYWORD));

  if (!page) {
    console.error("❌ Target page not found");
    return;
  }

  console.log(`✅ Monitoring API calls from: ${page.url()}`);

  page.on("request", (request) => {
    if (request.url().startsWith(TARGET_API)) {
      console.log("\n--- API REQUEST ---");
      console.log("URL:", request.url());
      console.log("Headers:", request.headers());
    }
  });

  page.on("response", async (response) => {
    if (response.url().startsWith(TARGET_API)) {
      console.log("\n--- API RESPONSE ---");
      console.log("URL:", response.url());
      console.log("Headers:", response.headers());
    }
  });
}

module.exports = {
    getRequestHeadersFromOrigin
}
