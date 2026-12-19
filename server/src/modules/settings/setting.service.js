const Setting = require("./setting.model");
const { badRequest } = require("../../core/errors");
const { text } = require("../../core/validate");

const KEY = "store";
const OFF = { enabled: false, title: "", message: "", launchAt: null };
const CHECK_MS = 15_000;
let known = null; // { maintenance, at }

/** The public part of the settings. Missing document means "store open". */
async function getSettings() {
  const doc = await Setting.findOne({ key: KEY }).lean();
  const maintenance = { ...OFF, ...(doc?.maintenance || {}) };
  known = { maintenance, at: Date.now() };
  return { maintenance, updatedAt: doc?.updatedAt || null };
}

function parseLaunch(value) {
  if (value === undefined || value === null || value === "") return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) throw badRequest("Launch date is not valid");
  return date;
}

async function saveMaintenance(input = {}) {
  if (typeof input !== "object" || Array.isArray(input)) throw badRequest("Settings are invalid");
  const maintenance = {
    enabled: input.enabled === true,
    title: text(input.title, { field: "Headline", max: 120 }),
    message: text(input.message, { field: "Message", max: 600 }),
    launchAt: parseLaunch(input.launchAt),
  };
  await Setting.updateOne({ key: KEY }, { $set: { maintenance } }, { upsert: true });
  return getSettings();
}

/** Used on every order; reads the database at most every few seconds. */
async function isInMaintenance() {
  if (!known || Date.now() - known.at > CHECK_MS) await getSettings();
  return known.maintenance.enabled;
}

const forgetSettings = () => {
  known = null;
};

module.exports = { getSettings, saveMaintenance, isInMaintenance, forgetSettings };
