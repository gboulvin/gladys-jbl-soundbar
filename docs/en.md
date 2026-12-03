# JBL Soundbar

JBL soundbars: control the volume, mute, inputs, sound mode and power from Gladys, over your home network.

## Installation

In Gladys, open **Integrations**, then the external integrations store. Search for **JBL Soundbar**, click **Install**, and wait for the container to start.

## Configuration

Fill in the **Configuration** tab:

- **Soundbar IP address**: the local address of the bar (reserve it in your router). The bar must be on the same network as Gladys.
- **Client certificate and key (PEM)**: the bar only talks to clients presenting the certificate of the JBL One app. This integration does not ship it: provide your own (the [Home Assistant integration](https://github.com/MrBearPresident/JBL_Soundbar) documents where it comes from). Line breaks can be written `\n`.
- **Refresh interval**: how often the bar is read (one minute minimum).

Then use **Test the connection**.

> The integration is **local only** (HTTPS and UPnP on your network): no cloud account is involved. The bar is unreachable in deep standby.

## Usage

The **JBL Soundbar** device offers a volume slider, a mute switch and a power button. The bar only has a power _toggle_ key and does not report its power state: pressing the button turns it off or back on.

## Scenes and dashboards

- **Triggers**: _Volume changed_ (variable `volume`) and _Soundbar online or offline_ (variable `online`).
- **Actions**: set the volume, select an input (HDMI, TV, Bluetooth), select a sound mode (smart, bass boost, Atmos, rear) and toggle power.
- **Widget** _Soundbar remote_: live volume, configured address, and buttons for power, volume and the TV input.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-jbl-soundbar/issues).
