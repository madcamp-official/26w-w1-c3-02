// 회원이 좋아하는 장르를 작은 이름표로 보여준다
import { genreLabel } from "../genres.js";

// max: 이 수보다 많으면 나머지는 '+2'처럼 줄이고, 커서를 올리거나 Tab으로 가면 전체를 보여준다
export default function GenreTags({ genres, max = genres.length }) {
  const tags = (codes) => codes.map((code) => <span key={code} className="genre">{genreLabel(code)}</span>);
  if (genres.length === 0) return null;

  return (
    <span className="genres" role="group" aria-label="좋아하는 장르">
      {tags(genres.slice(0, max))}
      {genres.length > max && (
        <span className="genre more-genres" tabIndex={0} role="note" aria-label={`장르 전체: ${genres.map(genreLabel).join(", ")}`}>
          +{genres.length - max}
          <span className="genres all-genres">{tags(genres)}</span>
        </span>
      )}
    </span>
  );
}
