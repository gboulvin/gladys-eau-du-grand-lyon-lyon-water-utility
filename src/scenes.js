// -----------------------------------------------------------------------------
// Scene actions, declared in the manifest `scene_actions` and keyed by the same
// `key`. Scene TRIGGERS are fired by the device (src/devices/waterMeter.js).
// Throwing fails THIS action only; the scene goes on.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { refresh } from './devices/waterMeter.js';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  // Read the portal now instead of waiting for the next poll.
  async refresh_consumption(gladys, { config }) {
    logger.info('Scene action refresh_consumption');
    const reading = await refresh(gladys, config);
    return { day: reading.day, liters: reading.liters };
  },
};
