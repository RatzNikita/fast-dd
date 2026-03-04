import { VoiceEntryForm } from "@/components/voice-entry-form";

export default function HomePage() {
  return (
    <section className="grid">
      <h1>Офлайн трекер питания</h1>
      <p className="muted">
        Надиктуйте, что съели сегодня. Приложение расшифрует речь локально, рассчитает КБЖУ и сохранит в историю после подтверждения.
      </p>
      <VoiceEntryForm />
    </section>
  );
}

