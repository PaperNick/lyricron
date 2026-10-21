const MEDIA_EXTENSION = /\.(mp3|wav|m4a|aac|ogg|oga|opus|flac|weba|webm|mp4|m4v|mov|mkv|ogv|3gp)$/i;
const MP3_EXTENSION = /\.mp3$/i;
const MP3_MIME_TYPES = new Set(['audio/mpeg', 'audio/mp3', 'audio/x-mpeg']);

const LYRICS_MIME_TYPES_BY_EXTENSION = {
  lrc: ['text/x-lrc'],
  srt: ['application/x-subrip'],
  txt: ['text/plain'],
};

const LYRICS_EXTENSIONS = Object.keys(LYRICS_MIME_TYPES_BY_EXTENSION);
const LYRICS_EXTENSION = new RegExp(`\\.(${LYRICS_EXTENSIONS.join('|')})$`, 'i');
const LYRICS_MIME_TYPES = new Set(Object.values(LYRICS_MIME_TYPES_BY_EXTENSION).flat());

export const LYRICS_FORMATS = LYRICS_EXTENSIONS.map((extension) => `.${extension}`).join(', ');

export const LYRICS_ACCEPT = [
  ...LYRICS_EXTENSIONS.map((extension) => `.${extension}`),
  ...LYRICS_MIME_TYPES,
].join(',');

function matchesFile(file: File, extension: RegExp, mimeTypes: Set<string>): boolean {
  return extension.test(file.name) || mimeTypes.has(file.type.toLowerCase());
}

/** Returns true when the file can be played by the audio element. */
export function isPlayableMedia(file: File): boolean {
  return (
    file.type.startsWith('audio/') ||
    file.type.startsWith('video/') ||
    MEDIA_EXTENSION.test(file.name)
  );
}

export function isLyricsFile(file: File): boolean {
  return matchesFile(file, LYRICS_EXTENSION, LYRICS_MIME_TYPES);
}

/** Returns true for MP3 files, the only container we read embedded ID3 lyrics from. */
export function isMp3(file: File): boolean {
  return matchesFile(file, MP3_EXTENSION, MP3_MIME_TYPES);
}
