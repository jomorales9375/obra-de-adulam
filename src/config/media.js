/**
 * Public media configuration (safe for the browser).
 * Secrets like YOUTUBE_API_KEY stay server-side only.
 *
 * Fill playlist IDs and music links when you have them —
 * see MEDIA_SETUP.md for how to find each value.
 */
const MEDIA_CONFIG = {
  youtube: {
    channelHandle: '@obradeadulam9857',
    channelUrl: 'https://www.youtube.com/@obradeadulam9857',
    // Resolved from the public channel page; override if needed.
    channelId: 'UCsSFBZIYnIClYMP0ENOb4Ug',
    // Leave blank to use the channel uploads playlist (UU + channelId without UC).
    servicesPlaylistId: '',
    // Worship / music covers playlist.
    worshipPlaylistId: 'PLWzEcuXCu5EMsMWqdiEUKjD66cBn4zJmJ',
  },
  music: {
    spotifyUrl: '',
    appleMusicUrl: '',
    youtubeMusicUrl: 'https://www.youtube.com/@obradeadulam9857',
  },
};

export default MEDIA_CONFIG;
