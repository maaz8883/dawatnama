import Prose from "@/components/Prose";
import { site } from "@/lib/site";

export const metadata = { title: "Privacy policy" };

export default function Privacy() {
  return (
    <Prose title="Privacy policy" updated="December 2026">
      <h2>What we collect</h2>
      <p>
        When you order, we collect your name, WhatsApp number and city, and the details you want on your invitation: names,
        event dates, times and venues. If you add a guest list, we store your guests&apos; names and numbers only to create
        their invitation links.
      </p>
      <h2>How we use it</h2>
      <p>
        We use this information only to make and deliver your invitation and to contact you about your order. We never sell
        your data or your guests&apos; data, and we do not send marketing messages to your guests.
      </p>
      <h2>How long we keep it</h2>
      <p>
        Your invitation stays online for the period of your package. After that, we delete the invitation and guest details
        within 30 days. You can ask us to delete them sooner at any time.
      </p>
      <h2>Contact</h2>
      <p>For any privacy question, {site.email ? `email ${site.email} or ` : ""}message us on WhatsApp.</p>
    </Prose>
  );
}
