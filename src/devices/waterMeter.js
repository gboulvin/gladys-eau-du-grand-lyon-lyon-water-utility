// -----------------------------------------------------------------------------
// Device type: WATER METER (the subscriber's meter, read from the cloud portal).
// Two read-only sensors refreshed by polling: the volume of the latest complete
// day (liters) and the meter index (m³). Fires two scene triggers.
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import { hasCredentials } from '../config.js';
import { fetchConsumption } from '../portal.js';

const DEVICE_TYPE = 'water-meter';
const logger = createLogger({ name: DEVICE_TYPE });

// One subscriber account = one meter, and the portal id is unknown before the
// first login: a fixed id keeps the device stable if the user changes email.
const PLATFORM_DEVICE_ID = 'subscriber-meter';

const FEATURE = { DAILY: 'daily-consumption', INDEX: 'meter-index' };

// Scene trigger keys, as declared in the manifest. Keys are forever.
export const CONSUMPTION_UPDATED_TRIGGER = 'consumption_updated';
export const HIGH_CONSUMPTION_TRIGGER = 'high_consumption';

// Last successful reading, shared with the widget and the scene action.
let lastReading = null;
let lastError = null;
// Last day each trigger fired for: a day is announced once, however often the
// portal is polled.
let lastAnnouncedDay = null;
let lastAlertDay = null;

/** Latest reading `{ day, liters, indexM3, readAt }`, or null. */
export function getLastReading() {
  return lastReading;
}

/** Message of the last failed refresh, or null once one succeeded. */
export function getLastError() {
  return lastError;
}

/** Forget the cached state (tests). */
export function resetState() {
  lastReading = null;
  lastError = null;
  lastAnnouncedDay = null;
  lastAlertDay = null;
}

function ids(gladys) {
  return gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);
}

/**
 * Read the portal, publish the states and fire the triggers.
 * Resolves the latest reading; throws when the portal cannot be read.
 * `fetchImpl` is for the tests (no network).
 */
export async function refresh(gladys, config, fetchImpl = globalThis.fetch) {
  if (!hasCredentials(config)) {
    throw new Error('Credentials are missing');
  }
  let data;
  try {
    data = await fetchConsumption(config, fetchImpl);
  } catch (err) {
    lastError = err.message;
    throw err;
  }
  lastError = null;
  const latest = data.days.at(-1);
  if (!latest) {
    throw new Error('The portal returned no consumption');
  }
  const { feature } = ids(gladys);
  const states = [{ device_feature_external_id: feature(FEATURE.DAILY), state: latest.liters }];
  if (data.indexM3 !== null) {
    states.push({ device_feature_external_id: feature(FEATURE.INDEX), state: data.indexM3 });
  }
  await gladys.publishStates(states);
  lastReading = {
    day: latest.date,
    liters: latest.liters,
    indexM3: data.indexM3,
    readAt: new Date().toISOString(),
  };

  // Triggers: once per day of data (a rewritten day does not fire again).
  const externalId = ids(gladys).device;
  if (latest.date !== lastAnnouncedDay) {
    lastAnnouncedDay = latest.date;
    await gladys.publishSceneEvent(CONSUMPTION_UPDATED_TRIGGER, {
      device: externalId,
      day: latest.date,
      liters: latest.liters,
    });
  }
  const threshold = config.daily_threshold;
  if (threshold > 0 && latest.liters > threshold && latest.date !== lastAlertDay) {
    lastAlertDay = latest.date;
    await gladys.publishSceneEvent(HIGH_CONSUMPTION_TRIGGER, {
      device: externalId,
      day: latest.date,
      liters: latest.liters,
      threshold,
    });
  }
  logger.info(`Read ${latest.liters} L for ${latest.date}`);
  return lastReading;
}

export const waterMeter = {
  key: DEVICE_TYPE,

  sceneTriggers: [CONSUMPTION_UPDATED_TRIGGER, HIGH_CONSUMPTION_TRIGGER],

  deviceExternalId(gladys) {
    return ids(gladys).device;
  },

  buildDevice(gladys) {
    const { device, feature } = ids(gladys);
    return {
      name: 'Eau du Grand Lyon',
      external_id: device,
      // Gladys polls at most once a minute; the user's interval is applied by
      // the poll dispatcher (createPoller in ./index.js).
      should_poll: true,
      poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
      features: [
        {
          name: 'Daily consumption',
          external_id: feature(FEATURE.DAILY),
          category: DEVICE_FEATURE_CATEGORIES.VOLUME_SENSOR,
          type: DEVICE_FEATURE_TYPES.VOLUME_SENSOR.DECIMAL,
          unit: DEVICE_FEATURE_UNITS.LITER,
          min: 0,
          max: 1000000,
          read_only: true,
          has_feedback: false,
          keep_history: true,
        },
        {
          name: 'Meter index',
          external_id: feature(FEATURE.INDEX),
          category: DEVICE_FEATURE_CATEGORIES.VOLUME_SENSOR,
          type: DEVICE_FEATURE_TYPES.VOLUME_SENSOR.DECIMAL,
          unit: DEVICE_FEATURE_UNITS.CUBIC_METER,
          min: 0,
          max: 100000000,
          read_only: true,
          has_feedback: false,
          keep_history: true,
        },
      ],
    };
  },

  actions: {
    // Button of the Configuration screen: check the credentials and the portal.
    async test_connection(gladys, { config }) {
      if (!hasCredentials(config)) {
        return {
          en: 'Fill in the email and the password first.',
          fr: "Renseignez d'abord l'e-mail et le mot de passe.",
          de: 'Tragen Sie zuerst E-Mail und Passwort ein.',
          es: 'Introduzca primero el correo y la contraseña.',
        };
      }
      const { liters, day } = await refresh(gladys, config);
      return {
        en: `Connection OK: ${liters} L on ${day}.`,
        fr: `Connexion OK : ${liters} L le ${day}.`,
        de: `Verbindung OK: ${liters} L am ${day}.`,
        es: `Conexión OK: ${liters} L el ${day}.`,
      };
    },
  },

  async onPoll(gladys, config) {
    if (!hasCredentials(config)) {
      logger.debug('Poll skipped: no credentials yet');
      return;
    }
    await refresh(gladys, config);
  },
};
