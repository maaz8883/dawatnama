import Prose from "@/components/Prose";
import { site } from "@/lib/site";

export const metadata = { title: "Terms & conditions" };

export default function Terms() {
  return (
    <Prose title="Terms & conditions" updated="December 2026">
      <h2>Orders</h2>
      <p>
        An order is confirmed once we receive full payment. Prices are shown in Pakistani Rupees and include everything listed
        for the design&apos;s package.
      </p>
      <h2>Your content</h2>
      <p>
        You are responsible for the names, wording, photos and music you ask us to use, and for having the right to use them.
        We may refuse content that is offensive or that infringes someone else&apos;s rights.
      </p>
      <h2>Availability</h2>
      <p>
        Your invitation stays online for the period stated in your package. We work to keep it available at all times but cannot
        promise uninterrupted access, since guests need an internet connection to open it.
      </p>
      <h2>Designs</h2>
      <p>
        All designs belong to {site.name}. Buying an invitation gives you the right to share it with your guests, not to copy or
        resell the design.
      </p>
    </Prose>
  );
}
