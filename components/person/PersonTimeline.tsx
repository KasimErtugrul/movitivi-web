import { SectionHeading } from "@/components/ui/SectionHeading";
import { CreditsActions } from "@/components/person/CreditsActions";
import { CareerRail } from "@/components/person/CareerRail";
import { type PersonCredit } from "@/lib/person";

interface TimelineProps {
  personId: number;
  credits: PersonCredit[];
  birthday?: string | null;
}

/** Kariyer yolculuğu: eskiden yeniye ince zaman çizgisi üzerinde yıl düğümleri. */
export function PersonTimeline({ personId, credits, birthday }: TimelineProps) {
  if (credits.length === 0) return null;

  return (
    <section className="animate-fade-up space-y-5">
      <SectionHeading
        eyebrow="Zaman İçinde"
        title="Kariyer Yolculuğu"
        aside={<CreditsActions personId={personId} />}
      />
      <CareerRail credits={credits} birthday={birthday} />
    </section>
  );
}
