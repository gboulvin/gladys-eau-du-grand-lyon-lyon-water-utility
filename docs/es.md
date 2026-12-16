# Eau du Grand Lyon

Consumo de agua de los abonados de la Métropole de Lyon (nube, solo Francia). Los datos provienen del área de cliente de Eau du Grand Lyon y son diarios.

## Instalación

1. En Gladys, abra **Integraciones** y luego la tienda de integraciones externas.
2. Busque **Eau du Grand Lyon** y haga clic en **Instalar**.
3. Espere a que el contenedor arranque.

## Configuración

Introduzca el correo y la contraseña de su cuenta de cliente y pulse **Probar la conexión**. Opcional: un umbral de alerta diario en litros (0 = desactivado) y el intervalo de actualización. Gladys guarda la contraseña y solo se envía al portal.

## Uso

El dispositivo **Eau du Grand Lyon** tiene dos sensores: el volumen del último día leído (litros) y el índice del contador (m³). El portal publica un valor al día, por lo que los datos no son en tiempo real.

## Escenas y paneles

**Disparadores**: _Nuevo consumo diario_ (una vez por día nuevo) y _Consumo elevado_ (el día supera su umbral, posible fuga). **Acción**: _Actualizar el consumo_ (devuelve el día y los litros). **Widget**: _Consumo de agua_, con el volumen diario, el índice, el estado de la conexión y un botón de actualización.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad de Gladys](https://community.gladysassistant.com) o abra una incidencia en [GitHub](https://github.com/gboulvin/gladys-eau-du-grand-lyon-lyon-water-utility/issues).
