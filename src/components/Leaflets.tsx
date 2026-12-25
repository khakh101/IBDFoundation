// The PDFs behind both memberships. People can type into them or print them.
import { draftLeaflets, LEAFLETS } from "@/lib/leaflets";

export async function Leaflets() {
  const drafts = await draftLeaflets();
  return (
    <>
      {drafts.length > 0 && (
        <p className="page-review page-draft">
          {drafts.length === LEAFLETS.flatMap((g) => g.items).length ? "These are drafts" : "Those marked Draft are drafts"}. A medical reviewer has not checked them yet, so please do not rely on them for decisions about
          care.
        </p>
      )}
      {LEAFLETS.map((g) => (
        <section key={g.title} aria-labelledby={`g-${g.title[0]}`}>
          <h2 id={`g-${g.title[0]}`}>{g.title}</h2>
          <p>{g.text}</p>
          <ul className="leaflets">
            {g.items.map((l) => (
              <li key={l.file}>
                <h3 id={l.file}>{l.title}</h3>
                <p>{l.text}</p>
                <p className="leaflet-do">
                  <a className="btn j-go" id={`${l.file}-d`} aria-labelledby={`${l.file}-d ${l.file}`} href={`/leaflets/${l.file}.pdf?save=1`}>
                    Download
                  </a>
                  <a id={`${l.file}-o`} aria-labelledby={`${l.file}-o ${l.file}`} href={`/leaflets/${l.file}.pdf`} target="_blank">
                    Open
                  </a>
                  <small>
                    {drafts.includes(l.file) && "Draft. "}PDF, {l.pages === 1 ? "1 page" : `${l.pages} pages`}
                  </small>
                </p>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
