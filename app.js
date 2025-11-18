import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const galleryGrid = document.querySelector("#gallery-grid");
const galleryMessage = document.querySelector("#gallery-message");
const galleryStatus = document.querySelector("[data-gallery-status]");

const placeholderData = [
  {
    id: "demo-1",
    title: 'Pinillet "Raíces"',
    description:
      "Capas de lino, tonos tierra y mini bolsillos para cartas familiares.",
    price: "Desde 65€",
    tags: ["portafotos", "familia"],
    image_url:
      "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "demo-2",
    title: 'Pinillet "Constelación"',
    description:
      "Tarjeta desplegable con constelaciones bordadas y bolsillos secretos.",
    price: "Desde 25€",
    tags: ["tarjeta", "cosmos"],
    image_url:
      "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "demo-3",
    title: 'Pinillet "Tesoro"',
    description:
      "Caja magnética con compartimentos modulares y relieves botánicos.",
    price: "Desde 80€",
    tags: ["caja", "botánica"],
    image_url:
      "https://images.unsplash.com/photo-1452860606245-08befc0ff44b?auto=format&fit=crop&w=900&q=80",
  },
];

const config = window.PINILLETS_CONFIG || {};
const hasValidSupabaseConfig =
  Boolean(config.supabaseUrl && config.supabaseKey && config.table) &&
  !config.supabaseUrl.includes("your-project") &&
  !config.supabaseKey.includes("public-anon-key");

function setMessage(text, state = "info") {
  if (!galleryMessage) return;
  galleryMessage.textContent = text;
  galleryMessage.dataset.state = state;
  galleryMessage.hidden = false;
  if (galleryStatus) {
    galleryStatus.textContent =
      state === "success"
        ? "Galería conectada"
        : state === "warning"
        ? "Galería en modo demo"
        : "Galería";
  }
}

function renderGallery(items) {
  if (!galleryGrid) return;
  galleryGrid.innerHTML = "";
  items.forEach((item) => {
    const article = document.createElement("article");
    article.className = "gallery-card";
    article.innerHTML = `
      <div class="gallery-card__media">
        <img src="${item.image_url}" alt="${item.title}" loading="lazy" />
      </div>
      <div class="gallery-card__body">
        <p class="gallery-card__tags">${(item.tags || [])
          .map((tag) => `#${tag}`)
          .join(" ")}</p>
        <h3>${item.title}</h3>
        <p>${item.description || ""}</p>
        <p class="gallery-card__price">${item.price || ""}</p>
      </div>
    `;
    galleryGrid.appendChild(article);
  });
}

async function fetchFromSupabase() {
  const client = createClient(config.supabaseUrl, config.supabaseKey);
  const { data, error } = await client
    .from(config.table)
    .select("id,title,description,price,image_url,tags")
    .order("created_at", { ascending: false })
    .limit(12);
  if (error) throw error;
  return data || [];
}

async function bootstrapGallery() {
  if (!galleryGrid) return;
  if (!hasValidSupabaseConfig) {
    renderGallery(placeholderData);
    setMessage(
      "Estás viendo datos de ejemplo. Actualiza config.js con tu URL y clave de Supabase para mostrar tus Pinillets reales.",
      "warning"
    );
    return;
  }
  try {
    setMessage("Cargando tus Pinillets desde Supabase...");
    const records = await fetchFromSupabase();
    if (!records.length) {
      setMessage(
        "La tabla no tiene registros aún. Carga tus fotos en Supabase y actualiza la página.",
        "warning"
      );
      renderGallery(placeholderData);
      return;
    }
    renderGallery(records);
    setMessage(`Mostrando ${records.length} Pinillets directamente desde Supabase.`, "success");
  } catch (error) {
    console.error("Error al conectar con Supabase", error);
    renderGallery(placeholderData);
    setMessage(
      "No pudimos conectar con Supabase. Verifica las credenciales o los permisos de la API.",
      "warning"
    );
  }
}

bootstrapGallery();