// Bölüm detay sayfası için saf yardımcılar: ekip gruplama, başlık.
// Bileşenlerde mantık biriktirmemek için burada yaşar (bkz. ARCHITECTURE.md).

/** TMDB ekip görevlerinin Türkçe etiketleri; olmayan görevler gösterilmez. */
const CREW_JOB_LABELS: Record<string, string> = {
  Director: "Yönetmen",
  Writer: "Senaryo",
  Screenplay: "Senaryo",
  Story: "Hikâye",
  Editor: "Kurgu",
  "Director of Photography": "Görüntü Yönetmeni",
  "Original Music Composer": "Müzik",
  Music: "Müzik",
  "Executive Producer": "Yapımcı",
  Producer: "Yapımcı",
};

interface CrewPerson {
  id: number;
  name: string;
  job?: string | null;
}

export interface EpisodeCrewGroup {
  label: string;
  people: { id: number; name: string }[];
}

/** Bölüm başlığı: "1. Bölüm — Live Free or Die"; ad yoksa yalnız numara. */
export function episodeTitle(episode: {
  episode_number?: number;
  name?: string;
}): string {
  const number = episode.episode_number ? `${episode.episode_number}. Bölüm` : "Bölüm";
  return episode.name ? `${number} — ${episode.name}` : number;
}

/** Ekibi görev etiketlerine göre gruplar; kişi + görev tekrarlarını ayıklar. */
export function episodeCrewGroups(crew?: CrewPerson[]): EpisodeCrewGroup[] {
  const groups = new Map<string, Map<number, string>>();

  for (const person of crew ?? []) {
    if (!person.job) continue;
    const label = CREW_JOB_LABELS[person.job];
    if (!label) continue;
    const bucket = groups.get(label) ?? new Map<number, string>();
    if (!bucket.has(person.id)) bucket.set(person.id, person.name);
    groups.set(label, bucket);
  }

  return [...groups.entries()].map(([label, people]) => ({
    label,
    people: [...people.entries()].map(([id, name]) => ({ id, name })),
  }));
}
