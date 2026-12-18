import Prose from "@/components/Prose";

export const metadata = { title: "Refund & cancellation policy" };

export default function Refund() {
  return (
    <Prose title="Refund & cancellation policy" updated="December 2026">
      <h2>Before we start</h2>
      <p>If you cancel before we begin setting up your invitation, we refund your payment in full.</p>
      <h2>After we start</h2>
      <p>
        Once your invitation has been set up and sent to you for review, we cannot offer a refund, but we will make reasonable
        corrections to names, dates, times and venues free of charge.
      </p>
      <h2>Changes after sharing</h2>
      <p>
        If your event details change after the invitation is shared, message us and we will update the same link, so your guests
        always see the latest details.
      </p>
      <h2>How refunds are paid</h2>
      <p>Refunds go back by the same method you paid with, within 7 working days.</p>
    </Prose>
  );
}
