# JBL Soundbar

Barras de sonido JBL: controle volumen, silencio, entradas, modo de sonido y encendido desde Gladys, por su red local.

## Instalación

En Gladys, abra **Integraciones** y la tienda de integraciones externas. Busque **JBL Soundbar**, haga clic en **Instalar** y espere a que arranque el contenedor.

## Configuración

Rellene la pestaña **Configuración**:

- **Dirección IP de la barra**: dirección local de la barra (resérvela en su router). Debe estar en la misma red que Gladys.
- **Certificado y clave cliente (PEM)**: la barra solo responde a clientes con el certificado de la app JBL One. La integración no lo incluye: use el suyo (la [integración de Home Assistant](https://github.com/MrBearPresident/JBL_Soundbar) documenta su origen). Los saltos de línea pueden escribirse `\n`.
- **Intervalo de actualización**: frecuencia de lectura de la barra (mínimo un minuto).

Use después **Probar la conexión**.

> La integración es **solo local** (HTTPS y UPnP en su red): sin cuenta en la nube. En reposo profundo la barra no es accesible.

## Uso

El dispositivo **JBL Soundbar** ofrece un control de volumen, un interruptor de silencio y un botón de encendido. La barra solo tiene una tecla de _alternar_ y no informa de su estado: el botón la apaga o la enciende.

## Escenas y paneles

- **Disparadores**: _Volumen cambiado_ (variable `volume`) y _Barra en línea o fuera de línea_ (variable `online`).
- **Acciones**: ajustar el volumen, elegir una entrada (HDMI, TV, Bluetooth), elegir un modo de sonido (smart, bajos, Atmos, trasero) y alternar el encendido.
- **Widget** _Mando de la barra_: volumen en vivo, dirección configurada y botones de encendido, volumen y entrada TV.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abra una issue en el [repositorio de GitHub](https://github.com/gboulvin/gladys-jbl-soundbar/issues).
