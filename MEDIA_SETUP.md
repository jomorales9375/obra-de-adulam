# Configuración de YouTube y música

Las secciones **Últimos servicios** y **Adoración y música** se actualizan solas
desde YouTube (sin reconstruir el sitio).

## Qué hace cada sección

| Sección | Fuente | Notas |
| --- | --- | --- |
| Últimos servicios | Livestreams **completados** del canal | Ignora Shorts, covers, anuncios y uploads normales |
| En vivo ahora | Búsqueda `eventType=live` | Botón rojo cuando hay transmisión activa |
| Adoración | Playlist `PLWzEcuXCu5EMsMWqdiEUKjD66cBn4zJmJ` | Carrusel horizontal |

## Caché y cuota

- Livestreams completados / adoración: caché ~45 minutos
- Estado en vivo: caché ~3 minutos
- Si la API falla, se sirven los últimos videos válidos en caché
- El navegador vuelve a consultar `/api/media/*` cada 5 minutos

## Valores ya configurados

- Canal: `@obradeadulam9857` / `UCsSFBZIYnIClYMP0ENOb4Ug`
- Playlist de adoración: `PLWzEcuXCu5EMsMWqdiEUKjD66cBn4zJmJ`

## Producción: API key segura

**No** uses variables `REACT_APP_…` para la clave (se expondría en el navegador).

### Netlify (hosting del sitio)

Site settings → Environment variables:

- `YOUTUBE_API_KEY` = tu clave (obligatoria)
- `YOUTUBE_CHANNEL_ID` = `UCsSFBZIYnIClYMP0ENOb4Ug` (opcional; ya hay default)
- `YOUTUBE_WORSHIP_PLAYLIST_ID` = `PLWzEcuXCu5EMsMWqdiEUKjD66cBn4zJmJ` (opcional)
- `YOUTUBE_SERVICES_PLAYLIST_ID` = solo si quieres forzar una playlist distinta a los uploads

Las funciones en `netlify/functions/media.js` leen esas variables en el servidor.

### Cursor (secrets de la app)

Agrega `YOUTUBE_API_KEY` en el formulario seguro de Cursor / dashboard de Secrets.
No la pegues en el chat.

### Local

Archivo `.env` (gitignored):

```bash
YOUTUBE_API_KEY=
YOUTUBE_CHANNEL_ID=UCsSFBZIYnIClYMP0ENOb4Ug
YOUTUBE_WORSHIP_PLAYLIST_ID=PLWzEcuXCu5EMsMWqdiEUKjD66cBn4zJmJ
MEDIA_API_PORT=3851
```

## Spotify / Apple Music

Deja vacíos `spotifyUrl` y `appleMusicUrl` en `src/config/media.js` hasta tener
los enlaces reales. Los botones permanecen ocultos mientras estén vacíos.
