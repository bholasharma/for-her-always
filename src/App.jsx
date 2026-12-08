
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Moon,
  Heart,
  Image,
  Pencil,
  Feather,
  Mail,
  Sparkles,
  Upload,
  Menu,
  X,
  ArrowDown,
  Send,
  Trash2,
  LoaderCircle,
} from "lucide-react";

import { supabase } from "./supabase";
import AuthGate from "./AuthGate";

// Your Supabase Auth user ID.
// Only this account can upload or delete gallery memories.
const OWNER_ID = "3a063643-b5fc-4f50-864d-750096afc7a4";

const STORAGE_BUCKET = "private-vault";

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
  "Because, somehow, even silence feels warm with you.",
  "Your eyes hold a thousand little stories.",
  "You look beautiful even when you don't realise it.",
  "You have a beauty that photographs cannot fully capture.",
  "You look lovely even when you're being silly.",
  "Your natural self is my favourite version of you.",
  "No sunset has ever looked quite as beautiful as you do.",
  "You are wonderfully, unapologetically yourself.",
  "You have a way of making things interesting.",
  "You care in ways people sometimes don't notice.",
  "Your innocence makes me smile.",
  "You are more special than you give yourself credit for.",
  "There is nobody quite like you.",
  "The way you talk is special to me.",
  "Even your random messages make me happy.",
  "I love hearing about the smallest details of your day.",
  "Your silly side is one of my favourites.",
  "You make me smile at my phone.",
  "Your unexpected messages can make my entire day.",
  "I love the little things you probably don't even notice.",
  "Your way of expressing yourself is uniquely yours.",
  "Even your complaints are sometimes adorable.",
  "You make the simplest moments worth remembering.",
  "You give me reasons to smile without knowing it.",
  "You make my heart feel something words cannot explain.",
  "You remind me that happiness can be found in little things.",
  "You occupy a beautiful corner of my thoughts.",
  "Being able to care for you is itself a beautiful feeling.",
  "You are a combination of a thousand beautiful little things.",
  "Your perspective makes me see things differently.",
  "You don't need to be perfect to be precious.",
  "You are irreplaceable in your own way."
];

const letters = [
  {
    title: "Open when you're missing me",
    body: "Imagine I'm sitting beside you, stealing a little of your blanket and reminding you that you're loved. Until I can say it in person, let these words give you a tiny hug.",
  },
  {
    title: "Open when you've had a difficult day",
    body: "Take a breath, Khushbu. You don't have to solve everything today. Rest for a while. I'm proud of you, even on the days when you don't feel particularly strong.",
  },
  {
    title: "Open when you can't sleep",
    body: "My Kumbhkaran, this is your official permission to stop scrolling and get some rest. The stars can keep watch tonight. Sweet dreams.",
  },
  {
    title: "Open when you need a smile",
    body: "Reminder: somewhere, someone is smiling because you exist. Also, your Kumbhkaran title is permanent. No appeals accepted.",
  },
];

function Starscape() {
  const [shootingStar, setShootingStar] = useState(null);

  const stars = useMemo(
    () =>
      Array.from({ length: 95 }, (_, i) => ({
        left: `${(i * 37.17) % 100}%`,
        top: `${(i * 61.31) % 100}%`,
        delay: `${(i % 9) * 0.42}s`,
        size: i % 11 === 0 ? 3 : 1.5,
      })),
    []
  );

  return (
    <div className="starscape" aria-label="Interactive starry sky">
      {stars.map((star, i) => (
        <button
          key={i}
          type="button"
          className={`interactive-star${
            shootingStar === i ? " is-shooting" : ""
          }`}
          style={{
            left: star.left,
            top: star.top,
            width: `${star.size}px`,
            height: `${star.size}px`,
            "--twinkle-delay": star.delay,
          }}
          aria-label={`Shoot star ${i + 1}`}
          title="Click to send this star flying"
          onClick={() => {
            if (shootingStar === null) setShootingStar(i);
          }}
          onAnimationEnd={(event) => {
            if (event.animationName === "star-launch") {
              setShootingStar((current) =>
                current === i ? null : current
              );
            }
          }}
          disabled={shootingStar !== null && shootingStar !== i}
        />
      ))}
    </div>
  );
}

function FloatingDecorations() {
  return (
    <div className="floating-decorations" aria-hidden="true">
      <div className="floating-moon">
        <Moon size={54} strokeWidth={1.05} fill="currentColor" />
      </div>
      <Heart
        className="floating-heart heart-one"
        size={17}
        strokeWidth={1.3}
        fill="currentColor"
      />
      <Heart
        className="floating-heart heart-two"
        size={12}
        strokeWidth={1.4}
        fill="currentColor"
      />
      <Heart
        className="floating-heart heart-three"
        size={20}
        strokeWidth={1.2}
        fill="currentColor"
      />
      <Heart
        className="floating-heart heart-four"
        size={14}
        strokeWidth={1.3}
        fill="currentColor"
      />
    </div>
  );
}

function UploadTile({
  title,
  description,
  accept = "image/*",
  onFiles,
  disabled = false,
  uploading = false,
}) {
  const inputRef = useRef(null);

  return (
    <button
      type="button"
      className="upload-tile"
      disabled={disabled || uploading}
      onClick={() => inputRef.current?.click()}
    >
      {uploading ? (
        <LoaderCircle size={22} className="spin" />
      ) : (
        <Upload size={22} />
      )}

      <strong>{uploading ? "Uploading..." : title}</strong>
      <span>{uploading ? "Please wait a moment" : description}</span>

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple
        hidden
        disabled={disabled || uploading}
        onChange={(event) => {
          const files = [...(event.target.files || [])];
          if (files.length) onFiles(files);
          event.target.value = "";
        }}
      />
    </button>
  );
}

function App() {
  return (
    <AuthGate>
      <AppContent />
    </AuthGate>
  );
}

function AppContent() {
  const [entered, setEntered] = useState(false);
  const [active, setActive] = useState("home");
  const [menuOpen, setMenuOpen] = useState(false);

  const [currentUser, setCurrentUser] = useState(null);

  const [sketches, setSketches] = useState([]);
  const [photos, setPhotos] = useState([]);

  const [notes, setNotes] = useState([]);
  const [noteText, setNoteText] = useState("");

  const [loadingMemories, setLoadingMemories] = useState(true);
  const [loadingNotes, setLoadingNotes] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [savingNote, setSavingNote] = useState(false);

  const [reasonIndex, setReasonIndex] = useState(0);
  const [openLetter, setOpenLetter] = useState(null);
  const [selectedMemory, setSelectedMemory] = useState(null);

  const [compliment, setCompliment] = useState(
    "You make the universe feel a little kinder."
  );

  const isOwner = currentUser?.id === OWNER_ID;

  // Get the signed-in user and load the private content.
  useEffect(() => {
    let mounted = true;

    const initialise = async () => {
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();

      if (!mounted) return;

      if (error) {
        console.error("Could not get current user:", error.message);
        setLoadingMemories(false);
        setLoadingNotes(false);
        return;
      }

      setCurrentUser(user);

      await Promise.all([loadMemories(), loadNotes()]);
    };

    initialise();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;

      const user = session?.user ?? null;
      setCurrentUser(user);

      if (user) {
        loadMemories();
        loadNotes();
      } else {
        setSketches([]);
        setPhotos([]);
        setNotes([]);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
    // The authenticated user is managed by AuthGate and Supabase.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Close dialogs with Escape.
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setSelectedMemory(null);
        setOpenLetter(null);
        setMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Load memories and create temporary signed URLs for private files.
  const loadMemories = async () => {
    setLoadingMemories(true);

    try {
      const { data, error } = await supabase
        .from("memories")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      const memoriesWithUrls = await Promise.all(
        (data || []).map(async (memory) => {
          const { data: signedData, error: signedError } =
            await supabase.storage
              .from(STORAGE_BUCKET)
              .createSignedUrl(memory.storage_path, 60 * 60);

          if (signedError) {
            console.error(
              "Could not create signed URL:",
              signedError.message
            );
            return null;
          }

          return {
            id: memory.id,
            name: memory.title,
            caption: memory.caption || "",
            category: memory.category,
            storage_path: memory.storage_path,
            url: signedData.signedUrl,
            created_by: memory.created_by,
          };
        })
      );

      const validMemories = memoriesWithUrls.filter(Boolean);

      setSketches(
        validMemories.filter((memory) => memory.category === "sketch")
      );

      setPhotos(
        validMemories.filter((memory) => memory.category === "photo")
      );
    } catch (error) {
      console.error("Could not load memories:", error.message);
      alert("Could not load the gallery. Please refresh the page.");
    } finally {
      setLoadingMemories(false);
    }
  };

  // Load notes saved in Supabase.
  const loadNotes = async () => {
    setLoadingNotes(true);

    try {
      const { data, error } = await supabase
        .from("vault_notes")
        .select("*")
        .eq("section", "corner")
        .order("updated_at", { ascending: false });

      if (error) throw error;

      setNotes(
        (data || []).map((note) => ({
          id: note.id,
          text: note.body,
          date: note.updated_at
            ? new Date(note.updated_at).toLocaleDateString()
            : "",
        }))
      );
    } catch (error) {
      console.error("Could not load notes:", error.message);
    } finally {
      setLoadingNotes(false);
    }
  };

  // Only the owner can upload files.
  const addFiles = async (files, category) => {
    if (!isOwner) {
      alert("Only the owner can upload memories.");
      return;
    }

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user || user.id !== OWNER_ID) {
      alert("You are not authorised to upload memories.");
      return;
    }

    setUploading(true);

    try {
      for (const file of files) {
        if (!file.type.startsWith("image/")) {
          alert(`${file.name} is not an image. It was skipped.`);
          continue;
        }

        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");

        const path = `${user.id}/${category}/${crypto.randomUUID()}-${safeName}`;

        // Upload the original file to the private Storage bucket.
        const { error: uploadError } = await supabase.storage
          .from(STORAGE_BUCKET)
          .upload(path, file, {
            cacheControl: "3600",
            upsert: false,
            contentType: file.type,
          });

        if (uploadError) throw uploadError;

        // Save the file's metadata in the memories table.
        const { error: insertError } = await supabase
          .from("memories")
          .insert({
            category,
            title: file.name,
            caption: "",
            storage_path: path,
            created_by: user.id,
          });

        // If the database insert fails, remove the uploaded file.
        if (insertError) {
          await supabase.storage.from(STORAGE_BUCKET).remove([path]);
          throw insertError;
        }
      }

      await loadMemories();
    } catch (error) {
      console.error("Upload failed:", error.message);
      alert(`Upload failed: ${error.message}`);
    } finally {
      setUploading(false);
    }
  };

  // Only the owner can delete memories.
  const deleteMemory = async (item) => {
    if (!isOwner) {
      alert("Only the owner can delete memories.");
      return;
    }

    const confirmed = window.confirm(
      `Delete "${item.name}" permanently?\n\nThis will remove it from the gallery and private storage.`
    );

    if (!confirmed) return;

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user || user.id !== OWNER_ID) {
      alert("You are not authorised to delete memories.");
      return;
    }

    setDeletingId(item.id);

    try {
      // Delete the database record first.
      const { error: databaseError } = await supabase
        .from("memories")
        .delete()
        .eq("id", item.id)
        .eq("created_by", user.id);

      if (databaseError) throw databaseError;

      // Then delete the original file from private Storage.
      const { error: storageError } = await supabase.storage
        .from(STORAGE_BUCKET)
        .remove([item.storage_path]);

      if (storageError) {
        console.error(
          "The memory record was deleted, but the file could not be removed:",
          storageError.message
        );

        alert(
          "The gallery entry was deleted, but its stored file could not be removed. Please check Supabase Storage."
        );
      }

      if (selectedMemory?.id === item.id) {
        setSelectedMemory(null);
      }

      await loadMemories();
    } catch (error) {
      console.error("Delete failed:", error.message);
      alert(`Could not delete this memory: ${error.message}`);
    } finally {
      setDeletingId(null);
    }
  };

  // Save a note in Supabase.
  const saveNote = async () => {
    const trimmedNote = noteText.trim();

    if (!trimmedNote) return;

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      alert("Please sign in again to save your note.");
      return;
    }

    setSavingNote(true);

    try {
      const { error } = await supabase.from("vault_notes").insert({
        section: "corner",
        title: "A little note",
        body: trimmedNote,
        updated_by: user.id,
      });

      if (error) throw error;

      setNoteText("");
      await loadNotes();
    } catch (error) {
      console.error("Could not save note:", error.message);
      alert(`Could not save your note: ${error.message}`);
    } finally {
      setSavingNote(false);
    }
  };

  const go = (id) => {
    setActive(id);
    setMenuOpen(false);
    setOpenLetter(null);
    setSelectedMemory(null);
  };

  // Gallery component shared by both gallery sections.
  const renderGallery = (items, emptyTitle, emptyText) => {
    if (loadingMemories) {
      return (
        <div className="empty-state">
          <LoaderCircle size={28} className="spin" />
          <h3>Gathering your memories...</h3>
          <p>Just a little moment.</p>
        </div>
      );
    }

    if (!items.length) {
      return (
        <div className="empty-state">
          <div className="empty-orbit">
            <Moon size={30} />
          </div>
          <h3>{emptyTitle}</h3>
          <p>{emptyText}</p>
        </div>
      );
    }

    return (
      <>
        <div className="gallery-toolbar">
          <span>
            {items.length} {items.length === 1 ? "memory" : "memories"} saved
            in your universe
          </span>
          <span>SELECT A MEMORY TO VIEW</span>
        </div>

        <div className="gallery-grid">
          {items.map((item) => (
            <div className="memory-card-wrap" key={item.id}>
              <button
                type="button"
                className="memory-card"
                onClick={() => setSelectedMemory(item)}
                aria-label={`View ${item.name}`}
              >
                <span className="memory-image-wrap">
                  <img src={item.url} alt={item.name} />
                  <span className="memory-view">View memory ↗</span>
                </span>

                <span className="memory-caption">
                  <strong>
                    {item.name.replace(/\.[^/.]+$/, "")}
                  </strong>
                  <small>
                    {item.caption || "A little moment, kept forever"}
                  </small>
                </span>
              </button>

              {isOwner && (
                <button
                  type="button"
                  className="delete-memory-button"
                  title="Delete this memory"
                  aria-label={`Delete ${item.name}`}
                  disabled={deletingId === item.id}
                  onClick={() => deleteMemory(item)}
                  style={{
                    position: "absolute",
                    top: "12px",
                    right: "12px",
                    zIndex: 3,
                    width: "36px",
                    height: "36px",
                    borderRadius: "50%",
                    border: "1px solid rgba(255,255,255,0.25)",
                    background: "rgba(20, 16, 35, 0.82)",
                    color: "#fff",
                    display: "grid",
                    placeItems: "center",
                    cursor: "pointer",
                    opacity: deletingId === item.id ? 0.5 : 1,
                  }}
                >
                  {deletingId === item.id ? (
                    <LoaderCircle size={16} className="spin" />
                  ) : (
                    <Trash2 size={16} />
                  )}
                </button>
              )}
            </div>
          ))}
        </div>

        {selectedMemory && (
          <div
            className="memory-lightbox"
            onClick={() => setSelectedMemory(null)}
            role="presentation"
          >
            <div
              className="memory-lightbox-panel"
              onClick={(event) => event.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label={`Viewing ${selectedMemory.name}`}
            >
              <button
                className="memory-lightbox-close"
                onClick={() => setSelectedMemory(null)}
                aria-label="Close image"
              >
                <X size={20} />
              </button>

              <img
                src={selectedMemory.url}
                alt={selectedMemory.name}
              />

              <p>
                {selectedMemory.name.replace(/\.[^/.]+$/, "")}
              </p>

              <span>A little moment, kept forever ♡</span>

              {isOwner && (
                <button
                  type="button"
                  className="text-button"
                  onClick={() => deleteMemory(selectedMemory)}
                  disabled={deletingId === selectedMemory.id}
                >
                  <Trash2 size={15} />
                  Delete this memory
                </button>
              )}
            </div>
          </div>
        )}
      </>
    );
  };

  return (
    <div className="app-shell">
      <Starscape />
      <FloatingDecorations />

      {!entered ? (
        <main className="cinematic-intro">
          <div className="cinema-vignette" />

          <div className="shooting-stars" aria-hidden="true">
            <span className="shooting-star star-one" />
            <span className="shooting-star star-two" />
            <span className="shooting-star star-three" />
          </div>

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

          <div className="cinema-copy">
            <p className="cinema-kicker">
              A LITTLE UNIVERSE, MADE JUST FOR YOU
            </p>

            <h1 className="cinema-title">
              For You,
              <br />
              <em>Always.</em>
            </h1>

            <p className="cinema-line">
              Somewhere in this universe,
              <br />
              my favourite person is you.
            </p>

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
            <button className="brand" onClick={() => go("home")}>
              <span className="brand-moon">
                <Moon size={19} />
              </span>
              <span>
                For you, <i>Always.</i>
              </span>
            </button>

            <nav className="desktop-nav">
              {sections.map((section) => (
                <button
                  key={section.id}
                  className={
                    active === section.id
                      ? "nav-link active"
                      : "nav-link"
                  }
                  onClick={() => go(section.id)}
                >
                  {section.label}
                </button>
              ))}
            </nav>

            <button
              className="mobile-menu"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Toggle menu"
            >
              {menuOpen ? <X /> : <Menu />}
            </button>
          </header>

          {menuOpen && (
            <nav className="mobile-nav">
              {sections.map((section) => (
                <button
                  key={section.id}
                  onClick={() => go(section.id)}
                >
                  {section.label}
                </button>
              ))}
            </nav>
          )}

          <main className="content">
            {active === "home" && (
              <section className="hero-page">
                <div className="hero-copy">
                  <p className="eyebrow">
                    <Sparkles size={14} /> A SPACE THAT IS ONLY YOURS
                  </p>

                  <h1>
                    Dear Khushbu,
                    <br />
                    <em>my favourite star.</em>
                  </h1>

                  <p className="lead">
                    I wanted to make a little place for all the things
                    that remind me of you — the sketches, the photographs,
                    the words, and the moments that deserve to stay.
                  </p>

                  <p className="signature">
                    Yours, in every little universe. <span>♡</span>
                  </p>

                  <button
                    className="text-button"
                    onClick={() => go("sketches")}
                  >
                    Wander around <ArrowDown size={16} />
                  </button>
                </div>

                <div className="hero-art">
                  <div className="big-orbit orbit-a" />
                  <div className="big-orbit orbit-b" />
                  <div className="hero-moon">
                    <Moon size={104} strokeWidth={0.8} />
                  </div>
                  <span className="planet p1" />
                  <span className="planet p2" />
                  <span className="planet p3" />
                  <span className="hero-star">✦</span>
                  <span className="hero-star star2">✧</span>
                </div>

                <div className="home-footer">
                  <span>SCROLL THROUGH OUR LITTLE UNIVERSE</span>
                  <span>✦ &nbsp; MADE WITH LOVE &nbsp; ✦</span>
                </div>
              </section>
            )}

            {active === "sketches" && (
              <section className="section-page">
                <SectionHeading
                  eyebrow="LINES, SHADES & LITTLE DETAILS"
                  title={
                    <>
                      The Gallery <em>of You</em>
                    </>
                  }
                  subtitle="Every sketch is a small attempt to hold on to a moment."
                />

                {isOwner && (
                  <UploadTile
                    title="Add your sketches"
                    description="Add sketches, portraits, or scanned drawings"
                    onFiles={(files) => addFiles(files, "sketch")}
                    uploading={uploading}
                  />
                )}

                {!isOwner && (
                  <p className="small-note">
                    A little gallery of memories, collected with love.
                  </p>
                )}

                {renderGallery(
                  sketches
                )}
              </section>
            )}

            {active === "photos" && (
              <section className="section-page">
                <SectionHeading
                  eyebrow="MOMENTS I WANT TO KEEP"
                  title={
                    <>
                      Through <em>My Eyes</em>
                    </>
                  }
                  subtitle="A collection of little moments that look like you."
                />

                {isOwner && (
                  <UploadTile
                    title="Add photographs"
                    description="Add favourite pictures, candid moments, and little memories"
                    onFiles={(files) => addFiles(files, "photo")}
                    uploading={uploading}
                  />
                )}

                {!isOwner && (
                  <p className="small-note">
                    A collection of little moments, just for you.
                  </p>
                )}

                {renderGallery(
                  photos,
                  "A few empty frames, just for now",
                  "This little memory wall is waiting for its photographs."
                )}
              </section>
            )}

            {active === "words" && (
              <section className="section-page narrow">
                <SectionHeading
                  eyebrow="THOUGHTS THAT FOUND THEIR WAY TO YOU"
                  title={
                    <>
                      Words <em>for You</em>
                    </>
                  }
                  subtitle="Some things are easier to write when the world is quiet."
                />

                <article className="letter-paper">
                  <span className="paper-star">✦</span>
                  <p className="paper-kicker">A NOTE FOR KHUSHBU</p>
                  <h2>To my jaan,</h2>
                  <p>
                    I don't always know how to put everything into words.
                    So I've made this little corner where the words can
                    stay, even when I don't say them out loud.
                  </p>
                  <p>
                    Saying you are my life doesn't mean I have no life without you. It means that when you are with me, my life is full of you.
                  </p>
                  <p>
                    Someone once wrote, "Whatever path we take, life is hard anyway. So be with someone you would be happy to see each morning, so when life gives you tangerines, you won't be afraid to face the bitter, sweet and sour mix life has to offer." Those aren't my words, but they say what I feel. For me, that person is you. Whenever your message comes, it lights up my day. Whenever I see your face, my sadness disappears. Whenever I'm with you, I forget time.
                  </p>
                  <p>
                    I know how much you carry for everyone at home, and how strong you have had to be for so long. I'm not here to take that away from you. I just want you to know that with me, you never have to be strong alone. I know you are caught between your heart and the respect you have for your uncle and your family. I understand it, and I admire you for it. I am not writing this to pressure you into any decision. I don't want you to carry the weight of choosing right now.
                  </p>
                  <p>
                    All I want is for you to feel loved and safe with me, without fear and without judgement. Whatever happens in the future, I will always want your happiness before mine. Even if our paths don't end in marriage, I will still love you, and I will never regret the time we had. Your smile matters more to me than anything, and I would never want to be the reason it fades.
                  </p>
                  <p>
                    There are a thousand things I could write, but perhaps
                    the simplest one is this: I'm really glad our paths
                    crossed.
                  </p>
                  <p className="paper-sign">
                    Your Aditya. <span>♡</span>
                  </p>
                </article>
              </section>
            )}

            {active === "reasons" && (
              <section className="section-page narrow center">
                <SectionHeading
                  eyebrow="A NEVER-ENDING LIST"
                  title={
                    <>
                      A Thousand <em>Reasons</em>
                    </>
                  }
                  subtitle="One little reminder at a time."
                />

                <div className="reason-card">
                  <span className="reason-number">
                    NO. {String(reasonIndex + 1).padStart(2, "0")}
                  </span>

                  <Heart className="reason-heart" size={28} />

                  <p>{reasons[reasonIndex]}</p>

                  <button
                    className="primary-button"
                    onClick={() =>
                      setReasonIndex(
                        (reasonIndex + 1) % reasons.length
                      )
                    }
                  >
                    Another reason <Sparkles size={15} />
                  </button>
                </div>
              </section>
            )}

            {active === "letters" && (
              <section className="section-page">
                <SectionHeading
                  eyebrow="LITTLE ENVELOPES FOR DIFFERENT DAYS"
                  title={
                    <>
                      Open <em>When…</em>
                    </>
                  }
                  subtitle="For the days when a small reminder might make things better."
                />

                <div className="envelope-grid">
                  {letters.map((letter) => (
                    <button
                      className="envelope-card"
                      key={letter.title}
                      onClick={() => setOpenLetter(letter)}
                    >
                      <span className="envelope-icon">
                        <Mail size={28} />
                      </span>
                      <span className="envelope-label">
                        A LETTER FOR YOU
                      </span>
                      <strong>{letter.title}</strong>
                      <span className="open-hint">
                        Open this letter ↗
                      </span>
                    </button>
                  ))}
                </div>

                {openLetter && (
                  <div
                    className="modal-backdrop"
                    onClick={() => setOpenLetter(null)}
                  >
                    <article
                      className="letter-modal"
                      onClick={(event) => event.stopPropagation()}
                      role="dialog"
                      aria-modal="true"
                      aria-label={openLetter.title}
                    >
                      <button
                        className="modal-close"
                        onClick={() => setOpenLetter(null)}
                      >
                        <X />
                      </button>

                      <span className="paper-kicker">
                        A LITTLE LETTER
                      </span>

                      <h2>{openLetter.title}</h2>
                      <p>{openLetter.body}</p>

                      <span className="paper-sign">
                        With love, always ♡
                      </span>
                    </article>
                  </div>
                )}
              </section>
            )}

            {active === "corner" && (
              <section className="section-page narrow">
                <SectionHeading
                  eyebrow="THIS SPACE IS YOURS TOO"
                  title={
                    <>
                      Your Little <em>Corner</em>
                    </>
                  }
                  subtitle="Leave a thought, a tiny update, or anything you want to keep here."
                />

                <div className="note-composer">
                  <label htmlFor="note">Leave a little note</label>

                  <textarea
                    id="note"
                    value={noteText}
                    onChange={(event) => setNoteText(event.target.value)}
                    placeholder="Write anything you like, Khushbu…"
                    rows="4"
                  />

                  <button
                    className="primary-button"
                    onClick={saveNote}
                    disabled={savingNote || !noteText.trim()}
                  >
                    {savingNote ? "Saving..." : "Save this note"}
                    <Send size={15} />
                  </button>
                </div>

                <div className="saved-notes">
                  {loadingNotes ? (
                    <p className="small-note">Loading your little notes...</p>
                  ) : notes.length ? (
                    notes.map((note) => (
                      <article className="saved-note" key={note.id}>
                        <p>{note.text}</p>
                        <span>{note.date}</span>
                      </article>
                    ))
                  ) : (
                    <p className="small-note">
                      No notes here yet. Leave the first little thought.
                    </p>
                  )}
                </div>

                <p className="small-note">
                  Your notes are saved privately in your little universe.
                </p>
              </section>
            )}
          </main>

          <footer className="site-footer">
            <span>
              FOR KHUSHBU, ALWAYS <Heart size={12} fill="currentColor" />
            </span>
            <span>UNDER THE SAME SKY ✦</span>
            <button
              onClick={() =>
                setCompliment(
                  reasons[Math.floor(Math.random() * reasons.length)]
                )
              }
            >
              <Sparkles size={13} /> A little reminder
            </button>
          </footer>

          <div className="compliment-toast" key={compliment}>
            {compliment}
          </div>
        </>
      )}
    </div>
  );
}

function SectionHeading({ eyebrow, title, subtitle }) {
  return (
    <div className="section-heading">
      <p className="eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      <p>{subtitle}</p>
    </div>
  );
}

export default App;
