// Startar en webbläsare för testerna: Playwrights egen om den finns, annars datorns Chrome eller Edge
const { chromium } = require('playwright');
module.exports = async () => {
  let fel;
  for (const channel of [undefined, 'chrome', 'msedge']) try { return await chromium.launch({ channel }) } catch (e) { fel = e }
  throw fel;
};
