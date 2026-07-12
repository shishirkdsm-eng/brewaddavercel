import { ScrollExperience } from "@/components/ScrollExperience";
import { BubblePicker } from "@/components/BubblePicker";
import { ScrollDepthTracker } from "@/components/ScrollDepthTracker";

export default function Home() {
  return (
    <main className="bg-black text-white">
      <ScrollDepthTracker />
      <ScrollExperience />
      <BubblePicker />
      <footer className="py-10 px-6 text-center text-xs text-white/40 space-y-2">
        <p>
          BrewAdda is a concept-stage platform. For adults of legal drinking
          age only. Drink responsibly.
        </p>
        <p>© 2026 BrewAdda — IIT Delhi Executive Programme in Product Management</p>
      </footer>
    </main>
  );
}
