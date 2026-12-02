import { type FormEvent, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import {
  ArrowDownLeft,
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  CalendarRange,
  Download,
  LayoutDashboard,
  LogOut,
  Mail,
  Plus,
  Settings,
  Users,
  UserRoundPlus,
  Wallet,
  Pencil,
  Trash2,
  X,
  LockKeyhole,
} from "lucide-react";
import { client, orpc } from "../lib/api";
import { authClient, googleAvailable } from "../lib/auth";
import { adminData } from "../queries/choir";
import { Logo } from "./index";
type Data = Awaited<ReturnType<typeof client.management.snapshot>>;
type Tab = "dashboard" | "members" | "events" | "calendar" | "in" | "out" | "messages" | "admins" | "settings";
type Entity = "members" | "events" | "calendar" | "transactions" | "messages";
type Field = {
  key: string;
  label: string;
  kind?: "text" | "email" | "date" | "time" | "number" | "long" | "checkbox";
  optional?: boolean;
};
type Entry = { id: string };
const sections = [
  ["dashboard", "Tableau de bord", LayoutDashboard],
  ["members", "Membres", Users],
  ["events", "Événements", CalendarDays],
  ["calendar", "Tetiandro · Calendrier", CalendarRange],
  ["in", "Miditra · Recettes", ArrowDownLeft],
  ["out", "Mivoaka · Dépenses", ArrowUpRight],
  ["messages", "Messages", Mail],
  ["admins", "Administrateurs", UserRoundPlus],
  ["settings", "Paramètres & sauvegarde", Settings],
] as const;
const fields: Record<Exclude<Entity, "messages">, Field[]> = {
  members: [
    { key: "name", label: "Nom complet" },
    { key: "voice", label: "Pupitre / rôle" },
    { key: "email", label: "E-mail privé", kind: "email", optional: true },
    { key: "phone", label: "Téléphone privé", optional: true },
    { key: "published", label: "Publier le nom et le pupitre (avec accord)", kind: "checkbox" },
  ],
  events: [
    { key: "titleMg", label: "Titre — Malagasy" },
    { key: "titleFr", label: "Titre — Français" },
    { key: "descriptionMg", label: "Description — Malagasy", kind: "long", optional: true },
    { key: "descriptionFr", label: "Description — Français", kind: "long", optional: true },
    { key: "day", label: "Date", kind: "date" },
    { key: "time", label: "Heure", kind: "time", optional: true },
    { key: "location", label: "Lieu" },
    { key: "published", label: "Afficher sur le site public", kind: "checkbox" },
  ],
  calendar: [
    { key: "title", label: "Intitulé" },
    { key: "day", label: "Date", kind: "date" },
    { key: "time", label: "Heure", kind: "time", optional: true },
    { key: "location", label: "Lieu", optional: true },
    { key: "note", label: "Note interne", kind: "long", optional: true },
  ],
  transactions: [
    { key: "label", label: "Libellé" },
    { key: "category", label: "Catégorie" },
    { key: "amount", label: "Montant en Ar", kind: "number" },
    { key: "day", label: "Date", kind: "date" },
  ],
};
const money = (n: number) => `${new Intl.NumberFormat("fr-FR").format(n)} Ar`;
const date = (s: string) =>
  new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(s));
function SignIn({ forbidden = false }: { forbidden?: boolean }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [creatingLocalAdmin, setCreatingLocalAdmin] = useState(false);
  const localSetup = useQuery(
    orpc.management.localAdminSetupAvailable.queryOptions({ enabled: import.meta.env.DEV }),
  );
  const canSetupLocalAdmin = localSetup.data === true;
  async function login(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setPending(true);
    setError("");
    try {
      const r = await authClient.signIn.email({
        email: String(f.get("email")),
        password: String(f.get("password")),
      });
      if (r.error) setError("Adresse e-mail ou mot de passe incorrect.");
    } catch {
      setError("Connexion indisponible. Réessayez.");
    } finally {
      setPending(false);
    }
  }
  async function google() {
    setPending(true);
    setError("");
    try {
      const result = await authClient.managedAuth.signIn({ provider: "google" });
      if (result.error && result.error.code !== "POPUP_CLOSED")
        setError("Connexion Google indisponible. Réessayez.");
    } catch {
      setError("Connexion Google indisponible. Réessayez.");
    } finally {
      setPending(false);
    }
  }
  async function createLocalAdmin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setPending(true);
    setError("");
    try {
      const result = await authClient.signUp.email({
        name: String(f.get("name")),
        email: String(f.get("email")),
        password: String(f.get("password")),
      });
      if (result.error) throw new Error(result.error.message || "Création du compte impossible.");
      await client.management.claimLocalAdmin();
      window.location.assign("/admin");
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Création du compte administrateur local impossible.",
      );
    } finally {
      setPending(false);
    }
  }
  async function claimCurrentLocalAccount() {
    setPending(true);
    setError("");
    try {
      await client.management.claimLocalAdmin();
      window.location.assign("/admin");
    } catch {
      setError("Impossible d’activer ce compte comme administrateur local.");
    } finally {
      setPending(false);
    }
  }
  return (
    <div className="admin-login">
      <div className="login-art">
        <Logo />
        <span className="kicker">
          <i /> ESPACE PRIVÉ
        </span>
        <h1>
          STK
          <br />
          3AFI<span>.</span>
        </h1>
        <p>Feo maro, fo iray.</p>
      </div>
      <div className="login-main">
        <Link className="inline-link" to="/">
          <ArrowLeft size={16} /> Retour au site
        </Link>
        <div className="login-box">
          <span className="login-icon">
            <LockKeyhole size={22} />
          </span>
          <h2>{forbidden ? "Accès réservé" : "Administration"}</h2>
          <p>
            {forbidden
              ? "Ce compte ne dispose pas des droits administrateur."
              : "Connectez-vous pour accéder à la gestion de la chorale."}
          </p>
          {forbidden ? (
            <>
              {canSetupLocalAdmin && (
                <button
                  className="button btn-dark"
                  disabled={pending}
                  onClick={() => void claimCurrentLocalAccount()}
                >
                  {pending ? "Activation…" : "Utiliser ce compte comme premier admin local"}
                </button>
              )}
              <button className="button btn-outline" onClick={() => void authClient.signOut()}>
                Se déconnecter
              </button>
              {error && <p role="alert" className="status error">{error}</p>}
            </>
          ) : (
            <form className="form" onSubmit={creatingLocalAdmin ? createLocalAdmin : login}>
              {creatingLocalAdmin && (
                <label>
                  Nom
                  <input aria-label="Nom" autoComplete="name" name="name" required />
                </label>
              )}
              <label>
                Adresse e-mail
                <input
                  aria-label="Adresse e-mail"
                  autoComplete="username"
                  name="email"
                  type="email"
                  required
                />
              </label>
              <label>
                Mot de passe
                <input
                  aria-label="Mot de passe"
                  autoComplete="current-password"
                  name="password"
                  type="password"
                  minLength={12}
                  required
                />
              </label>
              {error && (
                <p role="alert" className="status error">
                  {error}
                </p>
              )}
              <button className="button btn-dark" disabled={pending}>
                {pending
                  ? creatingLocalAdmin
                    ? "Création…"
                    : "Connexion…"
                  : creatingLocalAdmin
                    ? "Créer le compte admin local"
                    : "Se connecter"}{" "}
                <ArrowRightIcon />
              </button>
              {googleAvailable && (
                <button
                  className="button btn-outline"
                  disabled={pending}
                  type="button"
                  onClick={() => void google()}
                >
                  Continuer avec Google
                </button>
              )}
              {canSetupLocalAdmin && (
                <button
                  className="button btn-outline"
                  disabled={pending}
                  type="button"
                  onClick={() => {
                    setCreatingLocalAdmin((value) => !value);
                    setError("");
                  }}
                >
                  {creatingLocalAdmin ? "J’ai déjà un compte" : "Créer le premier compte local"}
                </button>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
function ArrowRightIcon() {
  return <ArrowUpRight size={16} />;
}
export default function Admin() {
  const s = authClient.useSession();
  const q = useQuery(adminData(Boolean(s.data)));
  if (s.isPending) return <output className="admin-wait">Chargement de la session…</output>;
  if (!s.data) return <SignIn />;
  if (
    q.isError &&
    "code" in q.error &&
    ["FORBIDDEN", "UNAUTHORIZED"].includes(String(q.error.code))
  )
    return <SignIn forbidden />;
  return <Dashboard q={q} />;
}
function Dashboard({ q }: { q: ReturnType<typeof useQuery<Data, any>> }) {
  const [tab, setTab] = useState<Tab>("dashboard");
  const [editing, setEditing] = useState<Entry | null>(null);
  const [deleting, setDeleting] = useState<Entry | null>(null);
  const [feedback, setFeedback] = useState("");
  const qc = useQueryClient();
  const storage = q.data;
  const users = useQuery(orpc.management.listUsers.queryOptions({ enabled: tab === "admins" }));
  const entity: Entity | undefined =
    tab === "in" || tab === "out"
      ? "transactions"
      : tab === "dashboard" || tab === "settings" || tab === "admins"
        ? undefined
        : tab;
  const navigate = (v: Tab) => {
    setTab(v);
    setEditing(null);
    setDeleting(null);
    setFeedback("");
  };
  const save = useMutation({
    mutationFn: async (d: FormData) => {
      if (!entity || entity === "messages") return;
      const f = (k: string) => String(d.get(k) || "").trim();
      const id = editing?.id || undefined;
      if (entity === "members")
        return client.management.saveMember({
          id,
          name: f("name"),
          voice: f("voice"),
          email: f("email"),
          phone: f("phone"),
          published: d.has("published"),
        });
      if (entity === "events")
        return client.management.saveEvent({
          id,
          titleMg: f("titleMg"),
          titleFr: f("titleFr"),
          descriptionMg: f("descriptionMg"),
          descriptionFr: f("descriptionFr"),
          day: f("day"),
          time: f("time"),
          location: f("location"),
          published: d.has("published"),
        });
      if (entity === "calendar")
        return client.management.saveSlot({
          id,
          title: f("title"),
          day: f("day"),
          time: f("time"),
          location: f("location"),
          note: f("note"),
        });
      return client.management.saveMovement({
        id,
        direction: tab === "out" ? "out" : "in",
        label: f("label"),
        category: f("category"),
        amount: Number(f("amount")),
        day: f("day"),
      });
    },
    onSuccess: async () => {
      await q.refetch();
      setEditing(null);
      setFeedback("Enregistré.");
    },
    onError: () => setFeedback("Enregistrement impossible. Vérifiez les champs."),
  });
  const remove = useMutation({
    mutationFn: async () => {
      if (entity && deleting) await client.management.remove({ id: deleting.id, kind: entity });
    },
    onSuccess: async () => {
      await q.refetch();
      setDeleting(null);
      setFeedback("Supprimé.");
    },
    onError: () => setFeedback("Suppression impossible."),
  });
  const mark = useMutation({
    mutationFn: (id: string) => client.management.readMessage({ id }),
    onSuccess: () => q.refetch(),
    onError: () => setFeedback("Action impossible."),
  });
  const backup = useMutation({
    mutationFn: () => client.management.backup(),
    onSuccess: (data) => {
      const url = URL.createObjectURL(
        new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
      );
      const a = document.createElement("a");
      a.href = url;
      a.download = `stk-3afi-${data.exportedAt.slice(0, 10)}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 500);
      setFeedback("Sauvegarde téléchargée.");
    },
    onError: () => setFeedback("Téléchargement impossible."),
  });
  const promote = useMutation({
    mutationFn: (id: string) => client.management.grantAdmin({ id }),
    onSuccess: async () => {
      await users.refetch();
      setFeedback("Le compte a maintenant les droits administrateur.");
    },
    onError: () => setFeedback("Impossible d’accorder les droits administrateur."),
  });
  const list =
    entity && storage
      ? storage[entity].filter((x) => !("direction" in x) || x.direction === tab)
      : [];
  const incoming =
    storage?.transactions.filter((r) => r.direction === "in").reduce((a, r) => a + r.amount, 0) ||
    0;
  const outgoing =
    storage?.transactions.filter((r) => r.direction === "out").reduce((a, r) => a + r.amount, 0) ||
    0;
  return (
    <div className="admin-app">
      <aside className="admin-sidebar">
        <Logo />
        <span className="kicker">GESTION DE LA CHORALE</span>
        <nav aria-label="Administration">
          {sections.map(([v, label, Icon]) => (
            <button
              key={v}
              type="button"
              aria-current={tab === v ? "page" : undefined}
              onClick={() => navigate(v)}
            >
              <Icon size={18} />
              {label}
            </button>
          ))}
        </nav>
        <button
          className="logout"
          type="button"
          onClick={async () => {
            await authClient.signOut();
            qc.removeQueries({ queryKey: orpc.management.key() });
          }}
        >
          <LogOut size={17} /> Déconnexion
        </button>
      </aside>
      <main className="admin-main">
        <div className="admin-top">
          <Link to="/" className="inline-link">
            <ArrowLeft size={15} /> Site public
          </Link>
          {storage && <span className="storage-badge">{storage.storage}</span>}
        </div>
        <header className="admin-heading">
          <div>
            <span className="kicker">
              <i /> ADMINISTRATION
            </span>
            <h1>{sections.find((x) => x[0] === tab)?.[1]}</h1>
          </div>
          {entity && entity !== "messages" && !editing && storage && (
            <button
              className="button btn-dark"
              onClick={() => {
                setFeedback("");
                setEditing({ id: "" });
              }}
            >
              <Plus size={17} /> Ajouter
            </button>
          )}
        </header>
        {q.isLoading && <output>Chargement…</output>}
        {q.isError && (
          <p role="alert">
            Impossible de charger les données.{" "}
            <button onClick={() => void q.refetch()}>Réessayer</button>
          </p>
        )}
        {feedback && <output className="status">{feedback}</output>}
        {storage && tab === "dashboard" && (
          <>
            <div className="metrics">
              {[
                [Users, "Membres", storage.members.length],
                [CalendarDays, "Événements", storage.events.length],
                [Mail, "Messages non lus", storage.messages.filter((x) => !x.read).length],
                [Wallet, "Solde", money(incoming - outgoing)],
              ].map(([Icon, label, value]) => {
                const Metric = Icon as typeof Users;
                return (
                  <article key={String(label)}>
                    <Metric size={22} />
                    <p>{String(label)}</p>
                    <strong>{String(value)}</strong>
                  </article>
                );
              })}
            </div>
            <section className="admin-panel">
              <h2>Tetibola · Budget</h2>
              <div className="budget-row">
                <span>
                  Miditra · Recettes <b>{money(incoming)}</b>
                </span>
                <span>
                  Mivoaka · Dépenses <b>{money(outgoing)}</b>
                </span>
              </div>
            </section>
            <section className="admin-panel">
              <h2>Prochains rendez-vous</h2>
              {storage.calendar
                .filter((x) => x.day >= new Date().toISOString().slice(0, 10))
                .slice(0, 5)
                .map((x) => (
                  <p className="agenda-row" key={x.id}>
                    <b>{x.title}</b>
                    <span>
                      {date(x.day)} {x.time}
                    </span>
                  </p>
                ))}
              {!storage.calendar.some((x) => x.day >= new Date().toISOString().slice(0, 10)) && (
                <p>Aucun rendez-vous à venir dans le calendrier interne.</p>
              )}
            </section>
          </>
        )}
        {storage && tab === "settings" && (
          <section className="admin-panel">
            <h2>Sauvegarde des données</h2>
            <p>
              Le fichier JSON contient les membres, événements, rendez-vous, opérations financières
              et messages. Il ne contient pas les identifiants de connexion. Conservez-le dans un
              emplacement sécurisé.
            </p>
            {storage.storage !== "Neon" && (
              <p>
                <strong>Mode aperçu :</strong> ces données sont stockées localement, pas sur Neon.
              </p>
            )}
            <button
              type="button"
              className="button btn-dark"
              disabled={backup.isPending}
              onClick={() => backup.mutate()}
            >
              <Download size={17} />{" "}
              {backup.isPending ? "Export en cours…" : "Télécharger la sauvegarde"}
            </button>
          </section>
        )}
        {tab === "admins" && (
          <section className="admin-panel">
            <h2>Comptes administrateurs</h2>
            <p>
              Seuls les comptes déjà créés peuvent être ajoutés. La personne doit d’abord se
              connecter au site avec son compte pour apparaître dans cette liste.
            </p>
            {users.isLoading && <p>Chargement des comptes…</p>}
            {users.isError && (
              <p role="alert">
                Impossible de charger les comptes. <button onClick={() => void users.refetch()}>Réessayer</button>
              </p>
            )}
            {users.data?.map((account) => (
              <article className="admin-record" key={account.id}>
                <div>
                  <strong>{account.name}</strong>
                  <p>{account.email}</p>
                </div>
                {account.role === "admin" ? (
                  <span className="record-badge">Administrateur</span>
                ) : (
                  <button
                    className="button btn-outline"
                    disabled={promote.isPending}
                    onClick={() => promote.mutate(account.id)}
                  >
                    <UserRoundPlus size={16} /> Ajouter comme admin
                  </button>
                )}
              </article>
            ))}
            {users.data?.length === 0 && <p>Aucun compte utilisateur trouvé.</p>}
          </section>
        )}
        {editing && entity && entity !== "messages" && (
          <section className="admin-panel" key={`${entity}-${editing.id}`}>
            <div className="panel-head">
              <h2>{editing.id ? "Modifier" : "Nouvel enregistrement"}</h2>
              <button className="icon-button" aria-label="Fermer" onClick={() => setEditing(null)}>
                <X size={20} />
              </button>
            </div>
            <form
              className="form admin-form"
              onSubmit={(e) => {
                e.preventDefault();
                setFeedback("");
                save.mutate(new FormData(e.currentTarget));
              }}
            >
              {fields[entity].map((x) => {
                const value = (editing as unknown as Record<string, unknown>)[x.key];
                return (
                  <label
                    className={x.kind === "checkbox" ? "check" : x.kind === "long" ? "wide" : ""}
                    key={x.key}
                  >
                    {x.kind === "checkbox" ? (
                      <>
                        <input
                          aria-label={x.label}
                          type="checkbox"
                          name={x.key}
                          defaultChecked={Boolean(value)}
                        />
                        {x.label}
                      </>
                    ) : (
                      <>
                        {x.label}
                        {x.kind === "long" ? (
                          <textarea
                            aria-label={x.label}
                            name={x.key}
                            rows={3}
                            maxLength={4000}
                            defaultValue={String(value ?? "")}
                          />
                        ) : (
                          <input
                            type={x.kind || "text"}
                            aria-label={x.label}
                            name={x.key}
                            required={!x.optional}
                            defaultValue={String(value ?? "")}
                            min={x.kind === "number" ? 1 : undefined}
                            max={x.kind === "number" ? 2000000000 : undefined}
                            step={x.kind === "number" ? 1 : undefined}
                          />
                        )}
                      </>
                    )}
                  </label>
                );
              })}
              <div className="wide">
                <button className="button btn-dark" disabled={save.isPending}>
                  {save.isPending ? "Enregistrement…" : "Enregistrer"}
                </button>
              </div>
            </form>
          </section>
        )}
        {deleting && (
          <section className="admin-panel delete-box">
            <h2>Supprimer cet enregistrement ?</h2>
            <p>Cette action est définitive.</p>
            <button
              className="button btn-dark"
              disabled={remove.isPending}
              onClick={() => remove.mutate()}
            >
              {remove.isPending ? "Suppression…" : "Confirmer"}
            </button>{" "}
            <button className="button btn-outline" onClick={() => setDeleting(null)}>
              Annuler
            </button>
          </section>
        )}
        {storage && entity && (
          <section className="admin-panel">
            <h2>
              {list.length} {list.length === 1 ? "enregistrement" : "enregistrements"}
            </h2>
            {!list.length && <p>Aucune donnée pour le moment.</p>}
            {list.map((x) => (
              <article className="admin-record" key={x.id}>
                <div>
                  {"name" in x && "voice" in x ? (
                    <>
                      <strong>{x.name}</strong>
                      <p>{[x.voice, x.email, x.phone].filter(Boolean).join(" · ")}</p>
                    </>
                  ) : "titleFr" in x ? (
                    <>
                      <strong>
                        {x.titleFr} / {x.titleMg}
                      </strong>
                      <p>
                        {date(x.day)} · {x.location}
                      </p>
                    </>
                  ) : "title" in x ? (
                    <>
                      <strong>{x.title}</strong>
                      <p>{[date(x.day), x.time, x.location].filter(Boolean).join(" · ")}</p>
                      {x.note && <p>{x.note}</p>}
                    </>
                  ) : "direction" in x ? (
                    <>
                      <strong>
                        {x.label} · {money(x.amount)}
                      </strong>
                      <p>
                        {date(x.day)} · {x.category}
                      </p>
                    </>
                  ) : (
                    <>
                      <strong>
                        {x.subject} {!x.read && <span className="record-badge">Nouveau</span>}
                      </strong>
                      <p>
                        {x.name} · <a href={`mailto:${x.email}`}>{x.email}</a> ·{" "}
                        {date(x.createdAt.toISOString())}
                      </p>
                      <p className="message-body">{x.body}</p>
                    </>
                  )}
                  {"published" in x && (
                    <span className="record-badge">{x.published ? "Publié" : "Privé"}</span>
                  )}
                </div>
                <div className="record-actions">
                  {"read" in x ? (
                    !x.read && (
                      <button
                        className="icon-button"
                        title="Marquer comme lu"
                        aria-label="Marquer comme lu"
                        disabled={mark.isPending}
                        onClick={() => mark.mutate(x.id)}
                      >
                        <Mail size={18} />
                      </button>
                    )
                  ) : (
                    <button
                      className="icon-button"
                      title="Modifier"
                      aria-label="Modifier"
                      onClick={() => {
                        setEditing(x);
                        setFeedback("");
                        window.scrollTo(0, 0);
                      }}
                    >
                      <Pencil size={16} />
                    </button>
                  )}
                  <button
                    className="icon-button"
                    title="Supprimer"
                    aria-label="Supprimer"
                    onClick={() => {
                      setDeleting(x);
                      window.scrollTo(0, 0);
                    }}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </article>
            ))}
          </section>
        )}
      </main>
    </div>
  );
}
