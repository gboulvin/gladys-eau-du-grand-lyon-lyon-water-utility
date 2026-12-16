// -----------------------------------------------------------------------------
// Dashboard widget: water consumption at a glance. The content is declarative
// (rendered by the Gladys core with its own theme and translations).
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { hasCredentials } from './config.js';
import { waterMeter, getLastError, getLastReading, refresh } from './devices/waterMeter.js';

const logger = createLogger({ name: 'widgets' });

export const WATER_STATUS_WIDGET = 'water_status';
const ACTIONS = { REFRESH: 'refresh' };

const text = (en, fr, de, es) => ({ en, fr, de, es });

function connectionStatus(config) {
  if (!hasCredentials(config)) {
    return {
      value: text('Not configured', 'Non configuré', 'Nicht konfiguriert', 'Sin configurar'),
      color: WIDGET_COLORS.WARNING,
    };
  }
  if (getLastError()) {
    return {
      value: text('Portal error', 'Erreur du portail', 'Portalfehler', 'Error del portal'),
      color: WIDGET_COLORS.DANGER,
    };
  }
  return {
    value: text('Connected', 'Connecté', 'Verbunden', 'Conectado'),
    color: WIDGET_COLORS.SUCCESS,
  };
}

export const WIDGETS = {
  [WATER_STATUS_WIDGET]: {
    async get(gladys, { config }) {
      logger.debug(`onWidgetGet <- ${WATER_STATUS_WIDGET}`);
      const device = waterMeter.buildDevice(gladys, config);
      const reading = getLastReading();
      const items = [
        {
          label: text('Connection', 'Connexion', 'Verbindung', 'Conexión'),
          icon: 'wifi',
          ...connectionStatus(config),
        },
      ];
      if (reading) {
        items.push({
          label: text('Last day read', 'Dernier jour lu', 'Letzter Tag', 'Último día leído'),
          icon: 'calendar',
          value: reading.day,
          color: WIDGET_COLORS.NEUTRAL,
        });
      }
      return {
        // Live tiles follow the published states; the rows below are
        // refreshed by the nudges of index.js, the TTL is a safety net.
        ttl_seconds: 600,
        components: [
          {
            type: 'value',
            label: text('Daily consumption', 'Conso. du jour', 'Tagesverbrauch', 'Consumo diario'),
            icon: 'droplet',
            device_feature: device.features[0].external_id,
          },
          {
            type: 'value',
            label: text('Meter index', 'Index du compteur', 'Zählerstand', 'Índice del contador'),
            icon: 'gauge',
            device_feature: device.features[1].external_id,
          },
          { type: 'status', items },
          {
            type: 'button',
            label: text('Refresh now', 'Actualiser', 'Jetzt aktualisieren', 'Actualizar ahora'),
            icon: 'refresh-cw',
            style: 'secondary',
            action: { key: ACTIONS.REFRESH, params: {} },
          },
        ],
      };
    },

    async action(gladys, { actionKey, config }) {
      logger.info(`onWidgetAction <- ${WATER_STATUS_WIDGET}.${actionKey}`);
      if (actionKey !== ACTIONS.REFRESH) {
        throw new Error(`Unknown widget action: ${actionKey}`);
      }
      const { liters, day } = await refresh(gladys, config);
      return text(
        `Updated: ${liters} L on ${day}.`,
        `Mis à jour : ${liters} L le ${day}.`,
        `Aktualisiert: ${liters} L am ${day}.`,
        `Actualizado: ${liters} L el ${day}.`,
      );
    },
  },
};

/** Ask the core to re-pull every widget now (rate-limited core-side). */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
