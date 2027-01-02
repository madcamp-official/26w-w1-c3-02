// 1. 홈
import ConcertStage from "../components/ConcertStage.jsx";

export default function HomePage() {
  return (
    <section className="intro">
      <ConcertStage />
      <h1><img src="/logo.svg" alt="LetsPlay" /></h1>
    </section>
  );
}
