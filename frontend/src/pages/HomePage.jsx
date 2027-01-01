// 1. 홈
import { Link } from "react-router";
import ConcertStage from "../components/ConcertStage.jsx";

export default function HomePage() {
  return (
    <section className="intro">
      <ConcertStage />
      <h1>합주 구인</h1>
      <p>대규모 밴드에서 곡별로 함께할 세션을 구하는 사이트</p>
      <Link to="/posts" className="button main-button">구인 글 보러 가기</Link>
    </section>
  );
}
