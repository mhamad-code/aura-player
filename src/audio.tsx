import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, ReactNode } from 'react';
import { createAudioPlayer, setAudioModeAsync, AudioPlayer } from 'expo-audio';
import * as DocumentPicker from 'expo-document-picker';
import { Directory, File, Paths } from 'expo-file-system';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { bundled, covers, Track } from './tracks';

const KEY = 'aura.library.v1';
type Saved = { id: string; title: string; uri: string; coverIdx: number };

type Ctx = {
  tracks: Track[]; current: Track; playing: boolean; position: number; duration: number;
  toggle: () => void; next: () => void; prev: () => void; select: (id: string) => void; seek: (s: number) => void;
  addFiles: () => Promise<number>; remove: (id: string) => void;
};
const C = createContext<Ctx>(null as never);
export const usePlayer = () => useContext(C);

const prettify = (name: string) => name.replace(/\.[a-z0-9]+$/i, '').replace(/[_-]+/g, ' ').trim() || 'Untitled';

export function PlayerProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<Saved[]>([]);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const player = useRef<AudioPlayer | null>(null);
  const wantPlay = useRef(false);

  const tracks = useMemo<Track[]>(() => [
    ...bundled,
    ...saved.map((s) => ({ id: s.id, title: s.title, artist: 'On this device', source: { uri: s.uri }, cover: covers[s.coverIdx % covers.length], user: true })),
  ], [saved]);
  const current = tracks[Math.min(index, tracks.length - 1)];
  const tracksRef = useRef(tracks); tracksRef.current = tracks;
  const indexRef = useRef(0); indexRef.current = index;

  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true }).catch(() => {});
    AsyncStorage.getItem(KEY).then((v) => v && setSaved(JSON.parse(v))).catch(() => {});
    const p = createAudioPlayer(bundled[0].source);
    player.current = p;
    const sub = p.addListener('playbackStatusUpdate', (s) => {
      setPlaying(s.playing); setPosition(s.currentTime); setDuration(s.duration || 0);
      if (s.didJustFinish) go(1);
    });
    return () => { sub.remove(); p.remove(); };
  }, []);

  const load = useCallback((i: number, autoplay: boolean) => {
    const t = tracksRef.current[i]; if (!t || !player.current) return;
    setIndex(i); setPosition(0);
    player.current.replace(t.source);
    wantPlay.current = autoplay;
    if (autoplay) player.current.play();
  }, []);
  const go = useCallback((d: number) => {
    const n = tracksRef.current.length;
    load((indexRef.current + d + n) % n, true);
  }, [load]);

  const toggle = useCallback(() => { const p = player.current; if (!p) return; p.playing ? p.pause() : p.play(); }, []);
  const seek = useCallback((s: number) => { player.current?.seekTo(s); setPosition(s); }, []);
  const select = useCallback((id: string) => { const i = tracksRef.current.findIndex((t) => t.id === id); if (i >= 0) load(i, true); }, [load]);

  const persist = (next: Saved[]) => { setSaved(next); AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {}); };

  const addFiles = useCallback(async () => {
    const res = await DocumentPicker.getDocumentAsync({ type: 'audio/*', multiple: true, copyToCacheDirectory: true });
    if (res.canceled) return 0;
    const dir = new Directory(Paths.document, 'library'); dir.create({ idempotent: true, intermediates: true });
    const added: Saved[] = [];
    res.assets.forEach((a, k) => {
      try {
        const id = `u-${Date.now()}-${k}`;
        const dest = new File(dir, `${id}-${a.name.replace(/[^\w.-]+/g, '_')}`);
        new File(a.uri).copy(dest);
        added.push({ id, title: prettify(a.name), uri: dest.uri, coverIdx: (saved.length + k) % covers.length });
      } catch {}
    });
    if (added.length) persist([...saved, ...added]);
    return added.length;
  }, [saved]);

  const remove = useCallback((id: string) => {
    const s = saved.find((x) => x.id === id); if (!s) return;
    try { new File(s.uri).delete(); } catch {}
    if (current.id === id) load(0, false);
    persist(saved.filter((x) => x.id !== id));
  }, [saved, current, load]);

  const value = useMemo(() => ({
    tracks, current, playing, position, duration, toggle, seek, select, addFiles, remove,
    next: () => go(1), prev: () => (position > 3 ? seek(0) : go(-1)),
  }), [tracks, current, playing, position, duration, toggle, seek, select, addFiles, remove, go]);
  return <C.Provider value={value}>{children}</C.Provider>;
}
