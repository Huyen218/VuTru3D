import { chapters } from "../data/chapters";

export default function Navbar({ active = 0 }) {
  return (
    <nav className="navbar" aria-label="Điều hướng chính">
      <a href="#home" className="logo">
        Cosmos 3D
      </a>

      <div className="nav-links">
        {chapters.map((chapter, i) => (
          <a
            key={chapter.id}
            href={`#${chapter.id}`}
            className={i === active ? "is-active" : ""}
            aria-current={i === active ? "true" : undefined}
          >
            {chapter.nav}
          </a>
        ))}
      </div>

      <a href="#solar" className="nav-button">
        Khám phá
      </a>
    </nav>
  );
}
