import { SectionHeading } from "@/components/ui/SectionHeading";
import { CareerRail } from "@/components/person/CareerRail";
import { careerYearRange, type PersonCredit } from "@/lib/person";

interface TimelineProps {
  credits: PersonCredit[];
  birthday?: string | null;
}

/** Kariyer yolculuğu: eskiden yeniye yatay kayan, yapışkan yıl işaretli ray. */
export function PersonTimeline({ credits, birthday }: TimelineProps) {
  if (credits.length === 0) return null;
  const range = careerYearRange(credits);

  return (
    <section className="animate-fade-up space-y-5">
      <SectionHeading
        eyebrow="Zaman İçinde"
        title="Kariyer Yolculuğu"
        aside={
          <span className="text-xs text-zinc-500">
            {range ? `${range} · ` : ""}
            {credits.length} yapım
          </span>
        }
      />
      <CareerRail credits={credits} birthday={birthday} />
    </section>
  );
}
