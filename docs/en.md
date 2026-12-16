# Eau du Grand Lyon

Water consumption of Métropole de Lyon subscribers (cloud, France only). Data comes from the Eau du Grand Lyon customer portal and is daily.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **Eau du Grand Lyon** and click **Install**.
3. Wait for the container to start.

## Configuration

Enter the email and password of your customer area account, then press **Test the connection**. Optional: a daily alert threshold in liters (0 = off) and the refresh interval. The password is stored by Gladys and only sent to the portal.

## Usage

The **Eau du Grand Lyon** device has two sensors: the volume of the latest day read (liters) and the meter index (m³). The portal publishes one value per day, so the data is not real time.

## Scenes and dashboards

**Triggers**: _New daily consumption_ (once per new day) and _High consumption_ (the day went over your threshold, a possible leak). **Action**: _Refresh the consumption_ (outputs the day and the liters). **Widget**: _Water consumption_, with the daily volume, the index, the connection state and a refresh button.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on [GitHub](https://github.com/gboulvin/gladys-eau-du-grand-lyon-lyon-water-utility/issues).
