import { supabase } from "./supabase";
import AuthGate from "./AuthGate";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Moon, Stars, Heart, Image, Pencil, Feather, Mail, Sparkles,
  Music2, Upload, LockKeyhole, Menu, X, ArrowDown, Send, Volume2
} from "lucide-react";

const sections = [
  { id: "home", label: "Home", icon: Moon },
  { id: "sketches", label: "The Gallery of You", icon: Pencil },
  { id: "photos", label: "Through My Eyes", icon: Image },
  { id: "words", label: "Words for You", icon: Feather },
  { id: "reasons", label: "A Thousand Reasons", icon: Heart },
  { id: "letters", label: "Open When…", icon: Mail },
  { id: "corner", label: "Your Little Corner", icon: Sparkles },
];

const reasons = [
  "The way you make ordinary days feel a little less ordinary.",
  "Your sleepy little world — yes, my favourite Kumbhkaran.",
  "The way you laugh when something genuinely makes you happy.",
  "All the little things you probably don't realise I notice.",
  "Because being yourself is already more than enough.",
  "Because, somehow, even silence feels warm with you."
];

const letters = [
  { title: "Open when you're missing me", body: "Imagine I'm sitting beside you, stealing a little of your blanket and reminding you that you're loved. Until I can say it in person, let these words give you a tiny hug." },
  { title: "Open when you've had a difficult day", body: "Take a breath, Khushbu. You don't have to solve everything today. Rest for a while. I'm proud of you, even on the days when you don't feel particularly strong." },
  { title: "Open when you can't sleep", body: "My Kumbhkaran, this is your official permission to stop scrolling and get some rest. The stars can keep watch tonight. Sweet dreams." },
  { title: "Open when you need a smile", body: "Reminder: somewhere, someone is smiling because you exist. Also, your Kumbhkaran title is permanent. No appeals accepted." }
];

function Starscape() {
  const [shootingStar, setShootingStar] = useState(null);
  const stars = useMemo(() => Array.from({ length: 95 }, (_, i) => ({
    left: `${(i * 37.17) % 100}%`,
    top: `${(i * 61.31) % 100}%`,
    delay: `${(i % 9) * 0.42}s`,
    size: i % 11 === 0 ? 3 : 1.5
  })), []);

  return <div className="starscape" aria-label="Interactive starry sky">
    {stars.map((s, i) => (
      <button
        key={i}
        type="button"
        className={`interactive-star${shootingStar === i ? " is-shooting" : ""}`}
        style={{
          left: s.left,
          top: s.top,
          width: `${s.size}px`,
          height: `${s.size}px`,
          "--twinkle-delay": s.delay
        }}
        aria-label={`Shoot star ${i + 1}`}
        title="Click to send this star flying"
        onClick={() => {
          if (shootingStar === null) setShootingStar(i);
        }}
        onAnimationEnd={(event) => {
          if (event.animationName === "star-launch") {
            setShootingStar(current => current === i ? null : current);
          }
        }}
        disabled={shootingStar !== null && shootingStar !== i}
      />
    ))}
  </div>;
}

function FloatingDecorations() {
  return <div className="floating-decorations" aria-hidden="true">
    <div className="floating-moon"><Moon size={54} strokeWidth={1.05} fill="currentColor" /></div>
    <Heart className="floating-heart heart-one" size={17} strokeWidth={1.3} fill="currentColor" />
    <Heart className="floating-heart heart-two" size={12} strokeWidth={1.4} fill="currentColor" />
    <Heart className="floating-heart heart-three" size={20} strokeWidth={1.2} fill="currentColor" />
    <Heart className="floating-heart heart-four" size={14} strokeWidth={1.3} fill="currentColor" />
  </div>;
}

function UploadTile({ title, description, accept = "image/*", onFiles }) {
  const inputRef = useRef(null);
  return <button className="upload-tile" onClick={() => inputRef.current?.click()}>
    <Upload size={22} />
    <strong>{title}</strong>
    <span>{description}</span>
    <input ref={inputRef} type="file" accept={accept} multiple hidden onChange={e => {
      const files = [...(e.target.files || [])];
      if (files.length) onFiles(files);
      e.target.value = "";
    }} />
  </button>;
}

function AppContent() {
  const [entered, setEntered] = useState(false);
  const [active, setActive] = useState("home");
  const [menuOpen, setMenuOpen] = useState(false);
  const [sketches, setSketches] = useState([]);
  const [photos, setPhotos] = useState([]);
  const [notes, setNotes] = useState([]);
  const [loadingMemories, setLoadingMemories] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [noteText, setNoteText] = useState("");
  const [reasonIndex, setReasonIndex] = useState(0);
  const [openLetter, setOpenLetter] = useState(null);
  const [selectedMemory, setSelectedMemory] = useState(null);
  const [compliment, setCompliment] = useState("You make the universe feel a little kinder.");
  const [musicOn, setMusicOn] = useState(false);

  useEffect(() => {
    const handleKeyDown = event => {
      if (event.key === "Escape") {
        setSelectedMemory(null);
        setOpenLetter(null);
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
  loadMemories();
  loadNotes();
}, []);

  // Load saved photos and sketches from Supabase
const loadMemories = async () => {
  setLoadingMemories(true);

  try {
    const { data, error } = await supabase
      .from("memories")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    const items = await Promise.all(
      (data || []).map(async (item) => {
        const { data: signed, error: urlError } = await supabase
          .storage
          .from("private-vault")
          .createSignedUrl(item.storage_path, 3600);

        if (urlError) throw urlError;

        return {
          id: item.id,
          name: item.title,
          url: signed.signedUrl,
          storage_path: item.storage_path
        };
      })
    );

    setSketches(items.filter((item, i) => data[i].category === "sketch"));
    setPhotos(items.filter((item, i) => data[i].category === "photo"));
  } catch (error) {
    console.error("Loading memories:", error);
    alert("Could not load your memories: " + error.message);
  } finally {
    setLoadingMemories(false);
  }
};

// Upload files permanently to Supabase
const addFiles = async (files, category) => {
  setUploading(true);

  try {
    const { data: { user }, error: userError } =
      await supabase.auth.getUser();

    if (userError || !user) {
      throw userError || new Error("Please log in again.");
    }

    for (const file of files) {
      if (!file.type.startsWith("image/")) {
        throw new Error("Please upload image files only.");
      }

      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");

      const path =
        `${user.id}/${category}/${crypto.randomUUID()}-${safeName}`;

      // Save the actual image
      const { error: uploadError } = await supabase.storage
        .from("private-vault")
        .upload(path, file, {
          contentType: file.type,
          upsert: false
        });

      if (uploadError) throw uploadError;

      // Save its information in the database
      const { error: dbError } = await supabase
        .from("memories")
        .insert({
          category,
          title: file.name,
          caption: "",
          storage_path: path
        });

      if (dbError) throw dbError;
    }

    await loadMemories();
    alert("Your memories have been saved successfully ♡");
  } catch (error) {
    console.error("Upload error:", error);
    alert("Upload failed: " + error.message);
  } finally {
    setUploading(false);
  }
};

// Load shared notes
const loadNotes = async () => {
  const { data, error } = await supabase
    .from("vault_notes")
    .select("*")
    .eq("section", "corner")
    .order("updated_at", { ascending: false });

  if (error) {
    console.error("Loading notes:", error);
    return;
  }

  setNotes(data || []);
};

// Save a note permanently
const saveNote = async () => {
  if (!noteText.trim()) return;

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    alert("Please log in again.");
    return;
  }

  const { error } = await supabase
    .from("vault_notes")
    .insert({
      section: "corner",
      title: "A little note",
      body: noteText.trim()
    });

  if (error) {
    alert("Could not save note: " + error.message);
    return;
  }

  setNoteText("");
  await loadNotes();
};
  const go = id => { setActive(id); setMenuOpen(false); setOpenLetter(null); };

  const renderGallery = (items, emptyTitle, emptyText) => items.length
    ? <>
        <div className="gallery-toolbar"><span>{items.length} {items.length === 1 ? "memory" : "memories"} saved in your private gallery</span><span>SELECT A MEMORY TO VIEW</span></div>
        <div className="gallery-grid">{items.map((item, i) => <button className="memory-card" key={`${item.name}-${i}`} onClick={() => setSelectedMemory(item)} aria-label={`View ${item.name}`}>
          <span className="memory-image-wrap"><img src={item.url} alt={item.name} /><span className="memory-view">View memory ↗</span></span>
          <span className="memory-caption"><strong>{item.name.replace(/\.[^/.]+$/, "")}</strong><small>A little moment, kept forever</small></span>
        </button>)}</div>
        {selectedMemory && <div className="memory-lightbox" onClick={() => setSelectedMemory(null)} role="presentation">
          <div className="memory-lightbox-panel" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={`Viewing ${selectedMemory.name}`}>
            <button className="memory-lightbox-close" onClick={() => setSelectedMemory(null)} aria-label="Close image"><X size={20}/></button>
            <img src={selectedMemory.url} alt={selectedMemory.name}/>
            <p>{selectedMemory.name.replace(/\.[^/.]+$/, "")}</p>
            <span>A little moment, kept forever ♡</span>
          </div>
        </div>}
      </>
    : <div className="empty-state"><div className="empty-orbit"><Moon size={30}/></div><h3>{emptyTitle}</h3><p>{emptyText}</p><span className="hint">This space is ready whenever you are. Your uploads will appear here as a little gallery.</span></div>;

  return <div className="app-shell">
    <Starscape />
    <FloatingDecorations />
    
{!entered ? (
  <main className="cinematic-intro">

    {/* Background atmosphere */}
    <div className="cinema-vignette" />
    {/* Shooting stars in the background */}
<div className="shooting-stars" aria-hidden="true">
  <span className="shooting-star star-one" />
  <span className="shooting-star star-two" />
  <span className="shooting-star star-three" />
</div>

    {/* Animated moon and orbit */}
    <div className="cinema-moon-wrap">
      <div className="cinema-orbit orbit-one" />
      <div className="cinema-orbit orbit-two" />

      <div className="cinema-moon">
        <Moon size={88} strokeWidth={0.85} />
      </div>

      <span className="cinema-planet planet-a" />
      <span className="cinema-planet planet-b" />
      <span className="cinema-planet planet-c" />
    </div>

    {/* Cinematic text */}
    <div className="cinema-copy">

      <p className="cinema-kicker">
        A LITTLE UNIVERSE, MADE JUST FOR YOU
      </p>

      <h1 className="cinema-title">
        For You,<br />
        <em>Always.</em>
      </h1>

      <p className="cinema-line">
        Somewhere in this universe,<br />
        my favourite person is you.
      </p>

      {/* The personal surprise */}
      <p className="cinema-reveal">
        And you, my sleepy little
        <em> Kumbhkaran.</em> ♡
      </p>

      <button
        className="primary-button cinema-enter"
        onClick={() => setEntered(true)}
      >
        Enter your universe
        <Heart size={16} fill="currentColor" />
      </button>

    </div>

    <span className="cinema-signature">
      WITH LOVE, JUST FOR KHUSHBU
    </span>

    <button
      className="skip-intro"
      onClick={() => setEntered(true)}
    >
      Skip intro <ArrowDown size={13} />
    </button>

  </main>
) : (
  <>

      <header className="topbar">
        <button className="brand" onClick={() => go("home")}><span className="brand-moon"><Moon size={19}/></span><span>For Her, <i>Always.</i></span></button>
        <nav className="desktop-nav">{sections.map(s => <button key={s.id} className={active === s.id ? "nav-link active" : "nav-link"} onClick={() => go(s.id)}>{s.label}</button>)}</nav>
        <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">{menuOpen ? <X/> : <Menu/>}</button>
      </header>
      {menuOpen && <nav className="mobile-nav">{sections.map(s => <button key={s.id} onClick={() => go(s.id)}>{s.label}</button>)}</nav>}

      <main className="content">
        {active === "home" && <section className="hero-page">
          <div className="hero-copy">
            <p className="eyebrow"><Sparkles size={14}/> A SPACE THAT IS ONLY YOURS</p>
            <h1>Dear Khushbu,<br/><em>my favourite star.</em></h1>
            <p className="lead">I wanted to make a little place for all the things that remind me of you — the sketches, the photographs, the words, and the moments that deserve to stay.</p>
            <p className="signature">Yours, in every little universe. <span>♡</span></p>
            <button className="text-button" onClick={() => go("sketches")}>Wander around <ArrowDown size={16}/></button>
          </div>
          <div className="hero-art"><div className="big-orbit orbit-a"/><div className="big-orbit orbit-b"/><div className="hero-moon"><Moon size={104} strokeWidth={0.8}/></div><span className="planet p1"/><span className="planet p2"/><span className="planet p3"/><span className="hero-star">✦</span><span className="hero-star star2">✧</span></div>
          <div className="home-footer"><span>SCROLL THROUGH OUR LITTLE UNIVERSE</span><span>✦ &nbsp; MADE WITH LOVE &nbsp; ✦</span></div>
        </section>}

        {active === "sketches" && <section className="section-page">
          <SectionHeading eyebrow="LINES, SHADES & LITTLE DETAILS" title={<>The Gallery <em>of You</em></>} subtitle="Every sketch is a small attempt to hold on to a moment."/>
          <UploadTile title="Add your sketches" description="Add sketches, portraits, or scanned drawings" onFiles={f => addFiles(f, "sketch")}/>
          {renderGallery(sketches, "A gallery waiting for its first masterpiece", "Upload the sketches you've made of her. They'll appear here in your private little gallery.") }
        </section>}

        {active === "photos" && <section className="section-page">
          <SectionHeading eyebrow="MOMENTS I WANT TO KEEP" title={<>Through <em>My Eyes</em></>} subtitle="A collection of little moments that look like you."/>
          <UploadTile title="Add photographs" description="Add favourite pictures, candid moments, and little memories" onFiles={f => addFiles(f, "photo")}/>
          {renderGallery(photos, "A few empty frames, just for now", "Add photographs of Khushbu and turn this into a little memory wall.") }
        </section>}

        {active === "words" && <section className="section-page narrow">
          <SectionHeading eyebrow="THOUGHTS THAT FOUND THEIR WAY TO YOU" title={<>Words <em>for You</em></>} subtitle="Some things are easier to write when the world is quiet."/>
          <article className="letter-paper"><span className="paper-star">✦</span><p className="paper-kicker">A NOTE FOR KHUSHBU</p><h2>To my favourite person,</h2><p>I don't always know how to put everything into words. So I've made this little corner where the words can stay, even when I don't say them out loud.</p><p>There are a thousand things I could write, but perhaps the simplest one is this: I'm really glad our paths crossed.</p><p className="paper-sign">For you, always. <span>♡</span></p></article>
          <p className="small-note">Replace this sample letter with your own words in <code>src/App.jsx</code>.</p>
        </section>}

        {active === "reasons" && <section className="section-page narrow center">
          <SectionHeading eyebrow="A NEVER-ENDING LIST" title={<>A Thousand <em>Reasons</em></>} subtitle="One little reminder at a time."/>
          <div className="reason-card"><span className="reason-number">NO. {String(reasonIndex + 1).padStart(2, "0")}</span><Heart className="reason-heart" size={28}/><p>{reasons[reasonIndex]}</p><button className="primary-button" onClick={() => setReasonIndex((reasonIndex + 1) % reasons.length)}>Another reason <Sparkles size={15}/></button></div>
        </section>}

        {active === "letters" && <section className="section-page">
          <SectionHeading eyebrow="LITTLE ENVELOPES FOR DIFFERENT DAYS" title={<>Open <em>When…</em></>} subtitle="For the days when a small reminder might make things better."/>
          <div className="envelope-grid">{letters.map((letter, i) => <button className="envelope-card" key={letter.title} onClick={() => setOpenLetter(letter)}><span className="envelope-icon"><Mail size={28}/></span><span className="envelope-label">A LETTER FOR YOU</span><strong>{letter.title}</strong><span className="open-hint">Open this letter ↗</span></button>)}</div>
          {openLetter && <div className="modal-backdrop" onClick={() => setOpenLetter(null)}><article className="letter-modal" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={openLetter.title}><button className="modal-close" onClick={() => setOpenLetter(null)}><X/></button><span className="paper-kicker">A LITTLE LETTER</span><h2>{openLetter.title}</h2><p>{openLetter.body}</p><span className="paper-sign">With love, always ♡</span></article></div>}
        </section>}

        {active === "corner" && <section className="section-page narrow">
          <SectionHeading eyebrow="THIS SPACE IS YOURS TOO" title={<>Your Little <em>Corner</em></>} subtitle="Leave a thought, a tiny update, a picture, or anything you want to keep here."/>
          <div className="note-composer"><label htmlFor="note">Leave a little note</label><textarea id="note" value={noteText} onChange={e => setNoteText(e.target.value)} placeholder="Write anything you like, Khushbu…" rows="4"/><button className="primary-button" onClick={saveNote}>Save this note <Send size={15}/></button></div>
          <UploadTile title="Add your own photographs"  onFiles={f => addFiles(f, setPhotos)}/>
          <div className="saved-notes">{notes.map((n) => (
  <article className="saved-note" key={n.id}>
    <p>{n.body}</p>
    <span>{new Date(n.updated_at).toLocaleDateString()}</span>
  </article>
))}</div>
          <p className="small-note">Prototype note: notes stay in this browser only. Online sharing and private cloud storage will be added in the backend stage.</p>
        </section>}
      </main>

      <footer className="site-footer"><span>FOR KHUSHBU, ALWAYS <Heart size={12} fill="currentColor"/></span><span>UNDER THE SAME SKY ✦</span><button onClick={() => setCompliment(reasons[Math.floor(Math.random() * reasons.length)])}><Sparkles size={13}/> A little reminder</button></footer>
      <div className="compliment-toast" key={compliment}>{compliment}</div>
    </>)}
  </div>;
}

function SectionHeading({ eyebrow, title, subtitle }) {
  return <div className="section-heading"><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p>{subtitle}</p></div>;
}

export default function App() {
  return (
    <AuthGate>
      <AppContent />
    </AuthGate>
  );
}