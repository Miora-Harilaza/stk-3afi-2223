import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowDown,
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Clock3,
  Globe2,
  Mail,
  MapPin,
  Menu,
  Mic2,
  Music2,
  Users,
  X,
} from "lucide-react";
import { Link, Route, Switch, useLocation } from "wouter";
import { useMutation, useQuery } from "@tanstack/react-query";
import { LanguageContext, useLanguage, type Language } from "../lib/language";
import { publicEvents, publicMembers, sendContact } from "../queries/choir";

export const Logo = () => (
  <Link className="brand" to="/" aria-label="STK 3AFI">
    <span className="brand-icon">
      <Music2 size={21} />
    </span>
    <span>
      STK <strong>3AFI</strong>
      <small>CHORALE</small>
    </span>
  </Link>
);
const nav = [
  ["/", "Fandraisana", "Accueil"],
  ["/a-propos", "Momba anay", "À propos"],
  ["/evenements", "Hetsika", "Événements"],
  ["/membres", "Mpikambana", "Membres"],
  ["/contact", "Fifandraisana", "Contact"],
] as const;
function Header({ lang, setLang }: { lang: Language; setLang: (v: Language) => void }) {
  const [path] = useLocation();
  const [open, setOpen] = useState(false);
  const { t } = useLanguage();
  useEffect(() => setOpen(false), [path]);
  return (
    <header className="masthead">
      <div className="mast-inner">
        <Logo />
        <nav className={open ? "nav is-open" : "nav"} aria-label={t("Sakafo", "Navigation")}>
          {nav.map(([to, mg, fr]) => (
            <Link key={to} to={to} aria-current={path === to ? "page" : undefined}>
              {t(mg, fr)}
            </Link>
          ))}
        </nav>
        <div className="mast-actions">
          <div className="languages" aria-label={t("Fiteny", "Langue")}>
            <Globe2 size={15} />
            <button type="button" aria-pressed={lang === "mg"} onClick={() => setLang("mg")}>
              MG
            </button>
            <span>/</span>
            <button type="button" aria-pressed={lang === "fr"} onClick={() => setLang("fr")}>
              FR
            </button>
          </div>
          <Link to="/admin" className="admin-link">
            Admin <ArrowUpRight size={13} />
          </Link>
          <button
            type="button"
            className="menu-toggle"
            aria-label={t("Sakafo", "Menu")}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="footer">
      <div className="shell footer-top">
        <div>
          <Logo />
          <p>{t("Feo maro, fo iray.", "Plusieurs voix, un seul cœur.")}</p>
        </div>
        <div className="foot-nav">
          {nav.slice(1).map(([to, mg, fr]) => (
            <Link key={to} to={to}>
              {t(mg, fr)}
            </Link>
          ))}
        </div>
        <Link className="foot-admin" to="/admin">
          {t("Fitantanana", "Administration")} <ArrowUpRight size={15} />
        </Link>
      </div>
      <div className="shell footer-end">
        <span>© {new Date().getFullYear()} STK 3AFI</span>
        <span>{t("Sarin’ny STK 3AFI", "Photos de STK 3AFI")}</span>
      </div>
    </footer>
  );
}
function Activities() {
  const { t } = useLanguage();
  const items = [
    {
      icon: Mic2,
      title: t("Fihirana sy fiderana", "Chant et louange"),
      desc: t(
        "Miaraka mihira izahay mba hanehoana ny finoana sy hizara hafaliana.",
        "Nous chantons ensemble pour exprimer notre foi et partager notre joie.",
      ),
      to: "/a-propos",
    },
    {
      icon: CalendarDays,
      title: t("Hetsika sy fampisehoana", "Concerts et événements"),
      desc: t(
        "Araho ny fotoana ifanarahantsika, ny fampisehoana ary ny hetsika iombonana.",
        "Retrouvez nos prochains rendez-vous, concerts et moments de partage.",
      ),
      to: "/evenements",
    },
    {
      icon: Users,
      title: t("Fiainam-pikambanana", "La vie de la chorale"),
      desc: t(
        "Fantaro ireo feo ao amin’ny antoko mpihira sy ny fomba hiarahana aminay.",
        "Découvrez les voix qui composent la chorale et comment nous rejoindre.",
      ),
      to: "/membres",
    },
  ];
  return (
    <section id="asa" className="activity paper-section">
      <div className="shell">
        <div className="activity-intro">
          <div>
            <span className="kicker">
              <i /> 01 / {t("NY ASA ATAONAY", "NOS ACTIVITÉS")}
            </span>
            <h2>
              {t("Miaraka amin’ny", "La voix qui")} <em>{t("hira.", "nous rassemble.")}</em>
            </h2>
          </div>
          <p>
            {t(
              "Mihira, mifampizara, miara-mitombo. Fantaro ny fiainan’ny chorale STK 3AFI.",
              "Chanter, partager, grandir ensemble. Découvrez ce qui fait vivre la chorale STK 3AFI.",
            )}
          </p>
        </div>
        <div className="activity-grid">
          {items.map(({ icon: Icon, title, desc, to }, i) => (
            <Link to={to} className={"activity-card activity-" + i} key={to}>
              <div className="card-top">
                <span>0{i + 1}</span>
                <ArrowUpRight size={23} />
              </div>
              <Icon size={31} strokeWidth={1.5} />
              <h3>{title}</h3>
              <p>{desc}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
function Home() {
  const { t } = useLanguage();
  return (
    <>
      <section className="hero">
        <div className="shell hero-layout">
          <div className="hero-content">
            <p className="hero-kicker">
              <span /> {t("ANTOKO MPIHIRA · MADAGASIKARA", "CHORALE · MADAGASCAR")}
            </p>
            <h1>
              STK 3AFI<span>.</span>
            </h1>
            <p className="hero-tagline">
              {t("Feo maro, fo iray.", "Plusieurs voix, un seul cœur.")}
            </p>
            <p className="hero-desc">
              {t(
                "Miara-mihira, miara-midera ary mizara ny hafalian’ny hira.",
                "Chanter ensemble, célébrer notre foi et partager la joie de la musique.",
              )}
            </p>
            <div className="hero-actions">
              <Link className="button btn-dark" to="/evenements">
                {t("Hijery ny hetsika", "Voir les événements")} <ArrowUpRight size={17} />
              </Link>
              <Link className="hero-secondary" to="/a-propos">
                {t("Momba anay", "Nous découvrir")} <ArrowRight size={17} />
              </Link>
            </div>
          </div>
          <figure className="hero-photo">
            <img
              src="/images/stk-groupe.webp"
              alt={t(
                "Sarin’ny mpikambana ao amin’ny STK 3AFI",
                "Photo de groupe de la chorale STK 3AFI",
              )}
              fetchPriority="high"
              width={1600}
              height={958}
            />
            <figcaption>
              <span>
                <Music2 size={15} /> STK 3AFI
              </span>
              <span>{t("SARIN’NY CHORALE", "PORTRAIT DE LA CHORALE")}</span>
            </figcaption>
          </figure>
          <a
            className="scroll-mark"
            href="#asa"
            aria-label={t("Hijery ny asa ataonay", "Voir nos activités")}
          >
            <ArrowDown size={20} />
          </a>
        </div>
      </section>
      <div className="ticker">
        <div className="shell">
          <span>
            <Music2 size={17} /> {t("Fihirana", "Chant")}
          </span>
          <b>✦</b>
          <span>{t("Fiderana", "Louange")}</span>
          <b>✦</b>
          <span>{t("Firaisankina", "Communauté")}</span>
          <b className="ticker-extra">✦</b>
          <span className="ticker-extra">STK 3AFI</span>
        </div>
      </div>
      <Activities />
      <section className="spotlight">
        <div className="shell spotlight-grid">
          <div className="spotlight-img">
            <img
              src="/images/stk-concert.webp"
              alt={t(
                "Ny STK 3AFI mihira ao am-piangonana",
                "La chorale STK 3AFI chante dans une église",
              )}
              loading="lazy"
            />
            <span>{t("STK 3AFI · FIDERANA", "STK 3AFI · LOUANGE")}</span>
          </div>
          <div className="spotlight-copy">
            <span className="kicker">
              <i />
              02 / {t("FOTOANA IOMBONANA", "TEMPS FORTS")}
            </span>
            <h2>{t("Andao hihaona!", "Retrouvons-nous !")}</h2>
            <p>
              {t(
                "Fampisehoana, fiderana na fihaonana: araho eto ny vaovao sy ny fotoana manaraka.",
                "Concerts, louanges ou rencontres : retrouvez ici les annonces et les prochains rendez-vous de la chorale.",
              )}
            </p>
            <Link className="button btn-dark" to="/evenements">
              {t("Ny fandaharam-potoana", "Voir le programme")} <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </section>
      <ContactStrip />
    </>
  );
}
function ContactStrip() {
  const { t } = useLanguage();
  return (
    <section className="quote-band">
      <div className="shell">
        <span className="kicker">✦ STK 3AFI</span>
        <h2>{t("Andao hifandray.", "Entrons en contact.")}</h2>
        <Link className="button btn-dark" to="/contact">
          {t("Handefa hafatra", "Nous écrire")} <ArrowUpRight size={16} />
        </Link>
      </div>
    </section>
  );
}
function PageIntro({ index, title, text }: { index: string; title: string; text: string }) {
  const { t } = useLanguage();
  return (
    <section className="subhero">
      <div className="shell">
        <Link className="back-link" to="/">
          <ArrowLeft size={15} /> {t("Fandraisana", "Accueil")}
        </Link>
        <span className="kicker">
          <i />
          STK 3AFI / {index}
        </span>
        <h1>
          {title}
          <em>.</em>
        </h1>
        <p>{text}</p>
        <ArrowDownRight className="sub-arrow" size={100} strokeWidth={0.7} />
      </div>
    </section>
  );
}
function About() {
  const { t } = useLanguage();
  return (
    <>
      <PageIntro
        index="01"
        title={t("Momba anay", "À propos")}
        text={t("Feo maro, fo iray.", "Plusieurs voix, un seul cœur.")}
      />
      <section className="shell inner-section spotlight-grid">
        <img
          className="about-image"
          src="/images/stk-chorale-eglise.webp"
          alt={t(
            "Sarin’ny STK 3AFI ao am-piangonana",
            "Photo de groupe de STK 3AFI dans une église",
          )}
        />
        <div>
          <span className="kicker">
            <i />
            {t("NY CHORALE", "LA CHORALE")}
          </span>
          <h2>{t("Hira mampiray.", "Le chant nous réunit.")}</h2>
          <p>
            {t(
              "Ny STK 3AFI dia antoko mpihira miara-mizara ny hafalian’ny hira sy ny fiderana. Samy manana ny feony ny tsirairay, fa iray ny hafaliana rehefa mihira miaraka.",
              "STK 3AFI est une chorale qui partage la joie du chant et de la louange. Chaque voix est différente ; ensemble, elles trouvent une même harmonie.",
            )}
          </p>
          <Link to="/membres" className="button btn-dark">
            {t("Ireo mpikambana", "Découvrir les membres")} <ArrowRight size={16} />
          </Link>
        </div>
      </section>
      <PhotoGallery />
    </>
  );
}
const gallery = [
  ["stk-plein-air", "Fiarahana an-kalamanjana", "Un moment en plein air"],
  ["stk-devant-eglise", "Sary eo anoloan’ny fiangonana", "Photo devant l’église"],
  ["stk-rassemblement", "Fotoana niarahana", "Un moment ensemble"],
  ["stk-chant-eglise", "Fihirana ao am-piangonana", "Chant à l’église"],
  ["stk-rencontre", "Fihaonana", "Une rencontre"],
  ["stk-communaute", "Sary iombonana", "En communauté"],
] as const;
function PhotoGallery() {
  const { t } = useLanguage();
  return (
    <section className="photo-gallery" id="sary">
      <div className="shell">
        <span className="kicker">
          <i /> STK 3AFI / {t("SARY", "GALERIE")}
        </span>
        <h2>{t("Ny fiainanay an-tsary", "La chorale en images")}</h2>
        <div className="photo-grid">
          {gallery.map(([file, mg, fr]) => (
            <a
              className="photo-card"
              key={file}
              href={`/images/${file}.webp`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${t(mg, fr)} — ${t("Sokafy ny sary amin’ny takelaka vaovao", "Ouvrir la photo dans un nouvel onglet")}`}
            >
              <img src={`/images/${file}.webp`} loading="lazy" alt={t(mg, fr)} />
              <span>
                {t(mg, fr)} <ArrowUpRight size={16} />
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
function Events() {
  const { t, lang } = useLanguage();
  const q = useQuery(publicEvents());
  const [filter, setFilter] = useState<"next" | "past">("next");
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Indian/Antananarivo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  const items = q.data?.filter((x) => (filter === "next" ? x.day >= today : x.day < today)) ?? [];
  if (filter === "past") items.reverse();
  return (
    <>
      <PageIntro
        index="02"
        title={t("Hetsika", "Événements")}
        text={t(
          "Ireo fotoana hiarahana mihira sy mifampizara.",
          "Les rendez-vous pour chanter et se retrouver.",
        )}
      />
      <section className="shell inner-section">
        <div className="tabs">
          <button onClick={() => setFilter("next")} aria-pressed={filter === "next"}>
            {t("Ho avy", "À venir")}
          </button>
          <button onClick={() => setFilter("past")} aria-pressed={filter === "past"}>
            {t("Efa lasa", "Passés")}
          </button>
        </div>
        {q.isLoading ? (
          <output>{t("Eo am-pamakiana…", "Chargement…")}</output>
        ) : q.isError ? (
          <p role="alert">
            {t("Tsy azo vakina ny hetsika.", "Impossible de charger les événements.")}
          </p>
        ) : items.length ? (
          <div className="event-list">
            {items.map((x) => (
              <article className="event-card" key={x.id}>
                <div className="event-date">
                  <b>{x.day.slice(-2)}</b>
                  <span>
                    {new Intl.DateTimeFormat(lang === "fr" ? "fr-FR" : "mg-MG", {
                      month: "short",
                      year: "numeric",
                      timeZone: "UTC",
                    }).format(new Date(x.day))}
                  </span>
                </div>
                <div>
                  <h3>{lang === "mg" ? x.titleMg : x.titleFr}</h3>
                  <p>{lang === "mg" ? x.descriptionMg : x.descriptionFr}</p>
                  <div className="event-meta">
                    <span>
                      <MapPin size={16} /> {x.location}
                    </span>
                    {x.time && (
                      <span>
                        <Clock3 size={16} /> {x.time}
                      </span>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty">
            <CalendarDays size={31} />
            <h3>
              {filter === "next"
                ? t("Tsy mbola misy hetsika voalahatra.", "Aucun événement à venir pour le moment.")
                : t("Tsy misy hetsika taloha.", "Aucun événement passé.")}
            </h3>
            <p>
              {t(
                "Jereo indray eto raha vao misy vaovao.",
                "Les prochains rendez-vous seront annoncés ici.",
              )}
            </p>
          </div>
        )}
      </section>
      <ContactStrip />
    </>
  );
}
function Members() {
  const { t } = useLanguage();
  const q = useQuery(publicMembers());
  return (
    <>
      <PageIntro
        index="03"
        title={t("Mpikambana", "Membres")}
        text={t(
          "Ireo feo mampiaina ny chorale STK 3AFI.",
          "Les voix qui font vivre la chorale STK 3AFI.",
        )}
      />
      <section className="shell inner-section">
        {q.isLoading ? (
          <output>{t("Eo am-pamakiana…", "Chargement…")}</output>
        ) : q.isError ? (
          <p role="alert">{t("Tsy azo vakina ny lisitra.", "Impossible de charger la liste.")}</p>
        ) : q.data?.length ? (
          <div className="activity-grid">
            {q.data.map((x) => (
              <article className="member-card" key={x.id}>
                <div>
                  {x.name
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((w) => w[0])
                    .join("")
                    .toUpperCase()}
                </div>
                <h3>{x.name}</h3>
                <p>{x.voice}</p>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty">
            <Users size={29} />
            <h3>
              {t("Tsy mbola misy mpikambana aseho.", "Aucun profil n’est publié pour le moment.")}
            </h3>
            <Link to="/contact" className="inline-link">
              {t("Te hiaraka aminay?", "Vous souhaitez nous rejoindre ?")} <ArrowRight size={16} />
            </Link>
          </div>
        )}
      </section>
      <ContactStrip />
    </>
  );
}
function Contact() {
  const { t } = useLanguage();
  const m = useMutation(sendContact());
  function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = e.currentTarget;
    const d = new FormData(f);
    m.mutate(
      {
        name: String(d.get("name")),
        email: String(d.get("email")),
        subject: String(d.get("subject")),
        body: String(d.get("body")),
        fax: String(d.get("fax") || ""),
      },
      { onSuccess: () => f.reset() },
    );
  }
  return (
    <>
      <PageIntro
        index="04"
        title={t("Fifandraisana", "Contact")}
        text={t(
          "Fanontaniana, fanasana sa te hihira miaraka aminay?",
          "Une question, une invitation ou envie de chanter avec nous ?",
        )}
      />
      <section className="shell inner-section contact-grid">
        <div>
          <span className="kicker">
            <i />
            {t("MANORATA AMINAY", "ÉCRIVEZ-NOUS")}
          </span>
          <h2>{t("Henoinay ianao.", "On vous écoute.")}</h2>
          <p>
            {t(
              "Alefaso aminay ny hafatrao amin’ity taratasy ity.",
              "Utilisez ce formulaire pour envoyer un message à l’équipe de la chorale.",
            )}
          </p>
        </div>
        <form className="form contact-form" onSubmit={send}>
          <label>
            {t("Anarana", "Nom")}
            <input
              aria-label={t("Anarana", "Nom")}
              name="name"
              autoComplete="name"
              maxLength={100}
              required
            />
          </label>
          <label>
            {t("Mailaka", "Adresse e-mail")}
            <input
              aria-label={t("Mailaka", "Adresse e-mail")}
              name="email"
              autoComplete="email"
              type="email"
              maxLength={250}
              required
            />
          </label>
          <label>
            {t("Lohahevitra", "Objet")}
            <input aria-label={t("Lohahevitra", "Objet")} name="subject" maxLength={140} required />
          </label>
          <label>
            {t("Hafatra", "Message")}
            <textarea
              aria-label={t("Hafatra", "Message")}
              name="body"
              rows={5}
              maxLength={4000}
              required
            />
          </label>
          <label className="honey" aria-hidden="true">
            Fax
            <input aria-label="Fax" name="fax" tabIndex={-1} autoComplete="off" />
          </label>
          <button className="button btn-dark" disabled={m.isPending}>
            <Mail size={16} />
            {m.isPending
              ? t("Eo am-pandefasana…", "Envoi en cours…")
              : t("Handefa ny hafatra", "Envoyer le message")}
          </button>
          {m.isSuccess && (
            <output className="status success">
              {t("Voaray ny hafatrao. Misaotra!", "Votre message a bien été envoyé. Merci !")}
            </output>
          )}
          {m.isError && (
            <p className="status error" role="alert">
              {t("Tsy tafavoaka ny hafatra. Andramo indray.", "L’envoi a échoué. Réessayez.")}
            </p>
          )}
        </form>
      </section>
    </>
  );
}
export default function PublicSite() {
  const [path] = useLocation();
  const [lang, setLang] = useState<Language>(() =>
    localStorage.getItem("stk-lang") === "fr" ? "fr" : "mg",
  );
  useEffect(() => {
    document.documentElement.lang = lang;
    localStorage.setItem("stk-lang", lang);
  }, [lang]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [path]);
  return (
    <LanguageContext.Provider value={lang}>
      <Header lang={lang} setLang={setLang} />
      <main id="main">
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/a-propos" component={About} />
          <Route path="/evenements" component={Events} />
          <Route path="/membres" component={Members} />
          <Route path="/contact" component={Contact} />
          <Route>
            <PageIntro
              index="404"
              title={lang === "fr" ? "Page introuvable" : "Tsy hita ny pejy"}
              text="STK 3AFI"
            />
          </Route>
        </Switch>
      </main>
      <Footer />
    </LanguageContext.Provider>
  );
}
