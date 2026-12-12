import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { CATEGORIES as STATIC_CATEGORIES, ITEMS } from '../data/gallery';
import { FEATURED_ROOMS, ROOMS } from '../data/rooms';
import { HOTEL } from '../data/site';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { setWaNumber } from '../lib/whatsapp';

const ContentContext = createContext(null);

const STATIC_ROOMS = ROOMS.map((room, index) => ({
  ...room,
  id: `static-${index}`,
  nameEn: '',
  tagEn: '',
  typeEn: '',
  eqEn: '',
  descEn: '',
  photos: room.photos.map((photo) => (typeof photo === 'number' ? `/img/photos/${photo}.jpg` : photo)),
  featured: FEATURED_ROOMS.includes(room.name),
  published: true,
}));

const STATIC_GALLERY = ITEMS.map((item) => ({ ...item, catEn: '', capEn: '' }));

const STATIC_SETTINGS = { ...HOTEL };

const roomFromRow = (row) => ({
  id: row.id,
  slug: row.slug,
  name: row.name_fr,
  nameEn: row.name_en || '',
  tag: row.tag_fr || '',
  tagEn: row.tag_en || '',
  type: row.type_fr || 'Chambre',
  typeEn: row.type_en || '',
  guests: row.guests,
  price: row.price,
  eq: row.eq_fr || '',
  eqEn: row.eq_en || '',
  desc: row.desc_fr || '',
  descEn: row.desc_en || '',
  photos:
    Array.isArray(row.photos) && row.photos.length > 0 ? row.photos : ['/img/photos/1661.jpg'],
  featured: Boolean(row.featured),
  published: row.published !== false,
});

const galleryFromRow = (row) => ({
  id: row.id,
  src: row.src,
  thumb: row.thumb || row.src,
  cat: row.category_fr,
  catEn: row.category_en || '',
  alt: row.caption_fr || row.category_fr,
  cap: row.caption_fr || row.category_fr,
  capEn: row.caption_en || '',
});

export function ContentProvider({ children }) {
  const [rooms, setRooms] = useState(STATIC_ROOMS);
  const [gallery, setGallery] = useState(STATIC_GALLERY);
  const [settings, setSettings] = useState(STATIC_SETTINGS);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [source, setSource] = useState('static');

  const refresh = useCallback(async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const [roomsResult, galleryResult, settingsResult] = await Promise.all([
        supabase
          .from('rooms')
          .select('*')
          .eq('published', true)
          .order('sort_order', { ascending: true })
          .order('price', { ascending: true }),
        supabase.from('gallery_items').select('*').order('sort_order', { ascending: true }),
        supabase.from('settings').select('*'),
      ]);

      const hasRooms = !roomsResult.error && (roomsResult.data?.length ?? 0) > 0;
      const hasGallery = !galleryResult.error && (galleryResult.data?.length ?? 0) > 0;
      const hasSettings = !settingsResult.error && (settingsResult.data?.length ?? 0) > 0;

      setRooms(hasRooms ? roomsResult.data.map(roomFromRow) : STATIC_ROOMS);
      setGallery(hasGallery ? galleryResult.data.map(galleryFromRow) : STATIC_GALLERY);

      if (hasSettings) {
        const values = Object.fromEntries(settingsResult.data.map((row) => [row.key, row.value]));
        setSettings({ ...STATIC_SETTINGS, ...values });
      } else {
        setSettings(STATIC_SETTINGS);
      }

      setSource(hasRooms || hasGallery || hasSettings ? 'supabase' : 'static');
    } catch {
      setRooms(STATIC_ROOMS);
      setGallery(STATIC_GALLERY);
      setSettings(STATIC_SETTINGS);
      setSource('static');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    setWaNumber(settings.whatsapp);
  }, [settings.whatsapp]);

  const categories = useMemo(() => {
    const unique = [...new Set(gallery.map((item) => item.cat).filter(Boolean))];
    return unique.length > 0 ? ['Tout', ...unique] : STATIC_CATEGORIES;
  }, [gallery]);

  const value = useMemo(
    () => ({ rooms, gallery, categories, settings, loading, source, refresh }),
    [rooms, gallery, categories, settings, loading, source, refresh]
  );

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export function useContent() {
  const ctx = useContext(ContentContext);
  if (!ctx) throw new Error('useContent doit être utilisé dans <ContentProvider>');
  return ctx;
}

export default ContentContext;
