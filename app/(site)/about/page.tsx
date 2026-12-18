import Prose from "@/components/Prose";
import { site } from "@/lib/site";

export const metadata = { title: "About us" };

export default function About() {
  return (
    <Prose title={`About ${site.name}`}>
      <p>
        {site.name} makes animated digital invitations for weddings, Nikah ceremonies and birthdays. We started with a simple idea:
        your invitation should feel as special as the occasion, and it should reach every guest instantly, wherever they are.
      </p>
      <p>
        Every card is designed by our own team, works on any phone without an app, and can be shared on WhatsApp in seconds.
        No printing costs, no delays, and no cards lost in the post.
      </p>
      <p>Have a question or a special request? Message us on WhatsApp. We&apos;re happy to help.</p>
    </Prose>
  );
}
