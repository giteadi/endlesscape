import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import multer from 'multer';
import { askTravelAssistant } from './services/ragService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.join(__dirname, 'data', 'database.json');
const UPLOADS_DIR = path.join(__dirname, 'uploads');

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Multer storage configuration for clean, web-optimized image filenames
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.webp';
    const safeExt = ['.webp', '.jpg', '.jpeg', '.png', '.avif'].includes(ext) ? ext : '.webp';
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
    cb(null, `expedition-${uniqueSuffix}${safeExt}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 }, // 25MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are permitted'));
    }
  }
});

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());
app.use('/api/uploads', express.static(UPLOADS_DIR));

// Disable browser caching for all dynamic API endpoints
app.use('/api', (req, res, next) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  next();
});

const DEFAULT_BLOGS = [
  {
    id: 'blog-sahara-silence',
    slug: 'silence-of-the-sahara-astronomer-camp',
    title: 'THE SILENCE OF THE SAHARA: INSIDE OUR PRIVATE ASTRONOMER CAMP',
    subtitle: 'Why the world’s most sought-after luxury is no longer a marble lobby, but an uninterrupted horizon.',
    category: 'EXPEDITION JOURNAL',
    author: 'Elena Vance, Editorial Director',
    readTime: '6 MIN READ',
    coverImage: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1600&q=85',
    excerpt: 'Deep beyond the Erg Chebbi dunes, a lantern-lit canvas sanctuary awaits—complete with a resident astrophysicist and wood-fired Berber gastronomy.',
    content: `There is a particular hour in the Moroccan Sahara—twenty minutes after sunset—when the terracotta dunes cool from amber to indigo and the first constellations pierce the desert ceiling.\n\n## Beyond the Conventional Safari\n\nModern luxury travellers are increasingly turning away from predictable five-star corridors toward experiences defined by rarity and stillness. At Endlesscape, our private desert encampments are erected exclusively for one party at a time, miles from any commercial route.\n\n## Dining Under Zero Light Pollution\n\nAs evening settles, a private chef prepares slow-braised Atlas lamb over aromatic cedar embers while an Oxford-trained astrophysicist guides you through the southern sky using research-grade optics. Every detail is calibrated to evoke awe without sacrificing effortless comfort.`,
    tags: ['Morocco', 'Sahara', 'Private Camp', 'Stargazing'],
    status: 'Published',
    featured: true,
    publishedAt: '2026-11-18T10:00:00.000Z',
    updatedAt: '2026-11-18T10:00:00.000Z'
  },
  {
    id: 'blog-kyoto-after-hours',
    slug: 'kyoto-after-hours-private-temple-access',
    title: 'KYOTO AFTER HOURS: PRIVATE ACCESS TO ANCIENT ZEN SANCTUARIES',
    subtitle: 'Stepping past the velvet rope into Kyoto’s hidden tea houses, master ateliers, and moonlit moss gardens.',
    category: 'CULTURE & GASTRONOMY',
    author: 'Kenji Takahashi, Asia Specialist',
    readTime: '5 MIN READ',
    coverImage: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1600&q=85',
    excerpt: 'When the daytime crowds depart Arashiyama, a quiet key turns in a 400-year-old wooden gate—opening Kyoto as few outsiders ever witness it.',
    content: `To experience Kyoto in silence is to understand why emperors and poets guarded its gardens for centuries. Through longstanding personal relationships with head monks and hereditary artisans, Endlesscape arranges private twilight entry long after public hours close.\n\n## The Art of Kaiseki in Seclusion\n\nFollowing a guided meditation beside raked white gravel, guests are escorted to an unmarked machiya townhouse in Gion. Here, a third-generation chef serves an eleven-course seasonal kaiseki menu paired with rare small-batch junmai daiginjo sake.\n\n## Bespoke Craftsmanship\n\nThe following morning, visit a private kimono-dyeing studio and a centuries-old swordsmith workshop, turning observation into deeply personal cultural immersion.`,
    tags: ['Japan', 'Kyoto', 'Private Access', 'Gastronomy'],
    status: 'Published',
    featured: false,
    publishedAt: '2026-11-05T09:30:00.000Z',
    updatedAt: '2026-11-05T09:30:00.000Z'
  },
  {
    id: 'blog-antarctica-superyacht',
    slug: 'sailing-the-white-continent-private-icebreaker',
    title: 'SAILING THE WHITE CONTINENT: ABOARD A PRIVATE ICE-CLASS EXPLORER',
    subtitle: 'Helicopter landings on untouched glaciers, polar kayaking, and champagne on the seventh continent.',
    category: 'POLAR & MARINE',
    author: 'Marcus Sterling, Chief Concierge',
    readTime: '7 MIN READ',
    coverImage: 'https://images.unsplash.com/photo-1517411032315-54ef2cb783bb?auto=format&fit=crop&w=1600&q=85',
    excerpt: 'Cross the Drake Passage in stabilizers-engaged serenity or fly directly to King George Island to board your private polar expedition vessel.',
    content: `Antarctica humbles even the most seasoned global explorer. Towering tabular icebergs drift like cathedrals of sapphire glass while humpback whales surface beside your Zodiac.\n\n## Fly-Cruise Without Compromise\n\nFor travellers short on time, private charter flights from Punta Arenas bypass the Drake Passage altogether, landing directly on the Antarctic Peninsula where your ice-class yacht awaits.\n\n## Expedition Meets Sanctuary\n\nAfter mornings spent snowshoeing along virgin ridges with polar biologists, return aboard for Scandinavian sauna sessions, heated observation lounges, and cellar-curated vintages overlooking Lemaire Channel.`,
    tags: ['Antarctica', 'Polar', 'Superyacht', 'Expedition'],
    status: 'Published',
    featured: false,
    publishedAt: '2026-10-22T14:15:00.000Z',
    updatedAt: '2026-10-22T14:15:00.000Z'
  }
];

// Helper to read and write database
function readDB() {
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.blogs)) {
      parsed.blogs = DEFAULT_BLOGS;
      writeDB(parsed);
    }
    return parsed;
  } catch (err) {
    console.error('Error reading database:', err);
    return { itineraries: [], enquiries: [], blogs: DEFAULT_BLOGS };
  }
}

function writeDB(data) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch (err) {
    console.error('Error writing database:', err);
    return false;
  }
}

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'Endlesscape Ultra-Luxury Travel Engine', timestamp: new Date().toISOString() });
});

// Admin Authentication Login
app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body || {};
  const cleanUsername = (username || '').trim().toLowerCase();
  const cleanPassword = (password || '').trim();

  // Valid credentials for endlesscape concierge admin
  if (
    (cleanUsername === 'admin' || cleanUsername === 'concierge') &&
    (cleanPassword === 'endlesscape2026' || cleanPassword === 'admin123' || cleanPassword === 'admin')
  ) {
    const token = `auth-token-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    return res.json({
      success: true,
      token,
      user: {
        username: 'admin',
        role: 'admin',
        name: 'Chief Concierge',
      },
    });
  }

  return res.status(401).json({
    success: false,
    error: 'Invalid administrator credentials. Please check your username and access key.',
  });
});

// Admin Token Verify
app.get('/api/admin/verify', (req, res) => {
  res.json({ success: true, status: 'authenticated' });
});


// Admin Stats
app.get('/api/stats', (req, res) => {
  const db = readDB();
  const totalEnquiries = db.enquiries.length;
  const newEnquiries = db.enquiries.filter(e => e.status === 'New').length;
  const proposalsSent = db.enquiries.filter(e => e.status === 'Proposal Sent').length;
  const totalItineraries = db.itineraries.length;
  const blogs = db.blogs || [];
  const totalBlogs = blogs.length;
  const publishedBlogs = blogs.filter(b => b.status === 'Published').length;

  res.json({
    totalEnquiries,
    newEnquiries,
    proposalsSent,
    totalItineraries,
    totalBlogs,
    publishedBlogs,
    estimatedPipeline: `£${(totalEnquiries * 12500).toLocaleString()}`,
  });
});

// GET Itineraries (with optional region or keyword search)
app.get('/api/itineraries', (req, res) => {
  const db = readDB();
  const { region, search } = req.query;
  let items = db.itineraries || [];

  if (region && region !== 'all') {
    items = items.filter(it => it.region === region);
  }

  if (search) {
    const q = search.toLowerCase().trim();
    items = items.filter(it =>
      it.title.toLowerCase().includes(q) ||
      it.country.toLowerCase().includes(q) ||
      it.tagline.toLowerCase().includes(q) ||
      (it.highlights && it.highlights.some(h => h.toLowerCase().includes(q)))
    );
  }

  res.json(items);
});

// GET single itinerary
app.get('/api/itineraries/:id', (req, res) => {
  const db = readDB();
  const item = db.itineraries.find(it => it.id === req.params.id);
  if (!item) {
    return res.status(404).json({ error: 'Itinerary not found' });
  }
  res.json(item);
});

// POST Upload multiple images (Admin)
app.post('/api/upload', upload.array('images', 12), (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'No files were uploaded' });
    }
    const urls = req.files.map(file => `/api/uploads/${file.filename}`);
    res.json({ success: true, urls });
  } catch (err) {
    console.error('File upload error:', err);
    res.status(500).json({ error: 'File upload failed' });
  }
});

// POST Create itinerary (Admin)
app.post('/api/itineraries', (req, res) => {
  const db = readDB();
  const heroImg = req.body.image || (Array.isArray(req.body.gallery) && req.body.gallery[0]) || 'https://images.unsplash.com/photo-1517411032315-54ef2cb783bb?auto=format&fit=crop&w=1200&q=85';
  const galleryImgs = Array.isArray(req.body.gallery) && req.body.gallery.length > 0
    ? req.body.gallery
    : (heroImg ? [heroImg] : []);

  const newItem = {
    id: req.body.id || `trip-${Date.now()}`,
    nights: Number(req.body.nights) || 7,
    country: req.body.country?.toUpperCase() || 'UNKNOWN DESTINATION',
    region: req.body.region || 'mediterranean',
    title: req.body.title?.toUpperCase() || 'UNTITLED EXPEDITION',
    tagline: req.body.tagline || 'Extraordinary luxury journey tailored around feeling.',
    image: heroImg,
    gallery: galleryImgs,
    tag: req.body.tag || 'EXCLUSIVE DEPARTURE',
    startingPrice: req.body.startingPrice || '£9,500 per person',
    bestSeason: req.body.bestSeason || 'Year-Round',
    highlights: Array.isArray(req.body.highlights) ? req.body.highlights : ['Private helicopter transit', 'Relais & Châteaux accommodation'],
    description: req.body.description || 'A rarefied journey designed exclusively for discerning travelers.',
    itineraryOutline: Array.isArray(req.body.itineraryOutline) ? req.body.itineraryOutline : [
      { day: 'Day 1-2', title: 'Private Arrival & VIP Lodge Check-in', detail: 'Chauffeured luxury transit and evening welcome tasting.' }
    ]
  };

  db.itineraries.unshift(newItem);
  writeDB(db);
  res.status(201).json(newItem);
});

// PUT Update itinerary (Admin)
app.put('/api/itineraries/:id', (req, res) => {
  const db = readDB();
  const index = db.itineraries.findIndex(it => it.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Itinerary not found' });
  }

  db.itineraries[index] = {
    ...db.itineraries[index],
    ...req.body,
    id: req.params.id
  };

  writeDB(db);
  res.json(db.itineraries[index]);
});

// DELETE itinerary (Admin)
app.delete('/api/itineraries/:id', (req, res) => {
  const db = readDB();
  const initialLength = db.itineraries.length;
  db.itineraries = db.itineraries.filter(it => it.id !== req.params.id);

  if (db.itineraries.length === initialLength) {
    return res.status(404).json({ error: 'Itinerary not found' });
  }

  writeDB(db);
  res.json({ message: 'Itinerary deleted successfully' });
});

// GET Enquiries (Admin)
app.get('/api/enquiries', (req, res) => {
  const db = readDB();
  res.json(db.enquiries || []);
});

// POST Submit enquiry (Public Website form)
app.post('/api/enquiries', (req, res) => {
  const db = readDB();
  const newEnquiry = {
    id: `enq-${Date.now()}`,
    fullName: req.body.fullName || 'Anonymous Guest',
    email: req.body.email || 'guest@domain.com',
    phone: req.body.phone || 'N/A',
    destination: req.body.destination || req.body.selectedRegion || 'Global Custom',
    travelParty: req.body.travelParty || req.body.selectedParty || 'Couples Escape',
    feeling: req.body.feeling || req.body.selectedFeeling || 'Awe & Wonder',
    travelMonth: req.body.travelMonth || 'Flexible',
    notes: req.body.notes || '',
    status: 'New',
    createdAt: new Date().toISOString()
  };

  db.enquiries.unshift(newEnquiry);
  writeDB(db);
  res.status(201).json({ success: true, enquiry: newEnquiry });
});

// PATCH Update enquiry status (Admin)
app.patch('/api/enquiries/:id', (req, res) => {
  const db = readDB();
  const item = db.enquiries.find(e => e.id === req.params.id);
  if (!item) {
    return res.status(404).json({ error: 'Enquiry not found' });
  }

  if (req.body.status) item.status = req.body.status;
  if (req.body.assignedSpecialist) item.assignedSpecialist = req.body.assignedSpecialist;

  writeDB(db);
  res.json(item);
});

// DELETE Enquiry (Admin)
app.delete('/api/enquiries/:id', (req, res) => {
  const db = readDB();
  db.enquiries = db.enquiries.filter(e => e.id !== req.params.id);
  writeDB(db);
  res.json({ message: 'Enquiry archived/deleted' });
});

// ==========================================
// BLOGS / EDITORIAL JOURNAL CRUD ENDPOINTS
// ==========================================

function slugifyTitle(title) {
  return (title || 'untitled-journal')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || `journal-${Date.now()}`;
}

// GET all blogs (supports ?status=Published|Draft, ?category=..., ?search=...)
app.get('/api/blogs', (req, res) => {
  const db = readDB();
  let items = db.blogs || [];
  const { status, category, search } = req.query;

  if (status && status !== 'all') {
    items = items.filter(b => (b.status || 'Published').toLowerCase() === String(status).toLowerCase());
  }

  if (category && category !== 'all') {
    items = items.filter(b => (b.category || '').toLowerCase() === String(category).toLowerCase());
  }

  if (search) {
    const q = String(search).toLowerCase().trim();
    items = items.filter(b =>
      (b.title || '').toLowerCase().includes(q) ||
      (b.subtitle || '').toLowerCase().includes(q) ||
      (b.excerpt || '').toLowerCase().includes(q) ||
      (b.category || '').toLowerCase().includes(q) ||
      (Array.isArray(b.tags) && b.tags.some(t => t.toLowerCase().includes(q)))
    );
  }

  res.json(items);
});

// GET single blog by ID or slug
app.get('/api/blogs/:id', (req, res) => {
  const db = readDB();
  const item = (db.blogs || []).find(b => b.id === req.params.id || b.slug === req.params.id);
  if (!item) {
    return res.status(404).json({ error: 'Blog post not found' });
  }
  res.json(item);
});

// POST Create blog post (Admin)
app.post('/api/blogs', (req, res) => {
  const db = readDB();
  if (!Array.isArray(db.blogs)) db.blogs = [];

  const title = (req.body.title || 'UNTITLED EDITORIAL').trim().toUpperCase();
  const now = new Date().toISOString();
  const contentText = (req.body.content || '').trim();
  const wordCount = contentText ? contentText.split(/\s+/).length : 120;
  const computedReadTime = `${Math.max(2, Math.ceil(wordCount / 180))} MIN READ`;

  const newBlog = {
    id: req.body.id || `blog-${Date.now()}`,
    slug: req.body.slug ? slugifyTitle(req.body.slug) : `${slugifyTitle(title)}-${Date.now().toString().slice(-4)}`,
    title,
    seoTitle: (req.body.seoTitle || '').trim(),
    metaDescription: (req.body.metaDescription || '').trim(),
    subtitle: (req.body.subtitle || 'A bespoke editorial dispatch from our global specialists.').trim(),
    category: (req.body.category || 'EXPEDITION JOURNAL').trim().toUpperCase(),
    author: (req.body.author || 'Chief Concierge').trim(),
    readTime: (req.body.readTime || computedReadTime).trim().toUpperCase(),
    coverImage: req.body.coverImage || 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1600&q=85',
    imageAlt: (req.body.imageAlt || title).trim(),
    excerpt: (req.body.excerpt || contentText.slice(0, 180) || 'Curated perspectives on ultra-luxury travel.').trim(),
    content: contentText || 'Editorial narrative coming soon.',
    faqs: Array.isArray(req.body.faqs)
      ? req.body.faqs.filter(f => f && f.question && f.answer).map(f => ({
          question: String(f.question).trim(),
          answer: String(f.answer).trim()
        }))
      : [],
    tags: Array.isArray(req.body.tags)
      ? req.body.tags
      : typeof req.body.tags === 'string'
        ? req.body.tags.split(',').map(t => t.trim()).filter(Boolean)
        : ['Luxury Travel'],
    status: req.body.status === 'Draft' ? 'Draft' : 'Published',
    featured: Boolean(req.body.featured),
    publishedAt: req.body.publishedAt || now,
    updatedAt: now,
  };

  if (newBlog.featured) {
    db.blogs = db.blogs.map(b => ({ ...b, featured: false }));
  }

  db.blogs.unshift(newBlog);
  writeDB(db);
  res.status(201).json(newBlog);
});

// PUT Update blog post (Admin)
app.put('/api/blogs/:id', (req, res) => {
  const db = readDB();
  if (!Array.isArray(db.blogs)) db.blogs = [];
  const index = db.blogs.findIndex(b => b.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Blog post not found' });
  }

  const existing = db.blogs[index];
  const updatedTitle = req.body.title !== undefined ? String(req.body.title).trim().toUpperCase() : existing.title;
  const updatedTags = Array.isArray(req.body.tags)
    ? req.body.tags
    : typeof req.body.tags === 'string'
      ? req.body.tags.split(',').map(t => t.trim()).filter(Boolean)
      : existing.tags;

  const updated = {
    ...existing,
    ...req.body,
    id: req.params.id,
    title: updatedTitle,
    seoTitle: req.body.seoTitle !== undefined ? String(req.body.seoTitle).trim() : (existing.seoTitle || ''),
    metaDescription: req.body.metaDescription !== undefined ? String(req.body.metaDescription).trim() : (existing.metaDescription || ''),
    imageAlt: req.body.imageAlt !== undefined ? String(req.body.imageAlt).trim() : (existing.imageAlt || updatedTitle),
    faqs: Array.isArray(req.body.faqs)
      ? req.body.faqs.filter(f => f && f.question && f.answer).map(f => ({
          question: String(f.question).trim(),
          answer: String(f.answer).trim()
        }))
      : (existing.faqs || []),
    category: req.body.category !== undefined ? String(req.body.category).trim().toUpperCase() : existing.category,
    tags: updatedTags,
    slug: req.body.slug ? slugifyTitle(req.body.slug) : existing.slug,
    updatedAt: new Date().toISOString(),
  };

  if (updated.featured) {
    db.blogs = db.blogs.map(b => (b.id === req.params.id ? updated : { ...b, featured: false }));
  } else {
    db.blogs[index] = updated;
  }

  writeDB(db);
  res.json(updated);
});

// PATCH Partial update blog post (e.g., status or featured toggle)
app.patch('/api/blogs/:id', (req, res) => {
  const db = readDB();
  if (!Array.isArray(db.blogs)) db.blogs = [];
  const index = db.blogs.findIndex(b => b.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Blog post not found' });
  }

  const updated = {
    ...db.blogs[index],
    ...req.body,
    id: req.params.id,
    updatedAt: new Date().toISOString(),
  };

  if (req.body.featured === true) {
    db.blogs = db.blogs.map(b => (b.id === req.params.id ? updated : { ...b, featured: false }));
  } else {
    db.blogs[index] = updated;
  }

  writeDB(db);
  res.json(updated);
});

// DELETE blog post (Admin)
app.delete('/api/blogs/:id', (req, res) => {
  const db = readDB();
  if (!Array.isArray(db.blogs)) db.blogs = [];
  const initialLength = db.blogs.length;
  db.blogs = db.blogs.filter(b => b.id !== req.params.id);

  if (db.blogs.length === initialLength) {
    return res.status(404).json({ error: 'Blog post not found' });
  }

  writeDB(db);
  res.json({ message: 'Blog post deleted successfully' });
});

// AI Concierge Chat RAG Endpoint
app.post('/api/chat', async (req, res) => {
  try {
    const { message, history } = req.body || {};
    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'A query message is required.' });
    }

    const result = await askTravelAssistant({ message, history });
    return res.json({
      success: true,
      reply: result.reply,
      relevantPackages: result.relevantPackages || [],
      suggestedQuestions: result.suggestedQuestions || [],
    });
  } catch (error) {
    console.error('Chat endpoint error:', error);
    return res.status(500).json({
      success: false,
      error: 'An unexpected error occurred while consulting the travel concierge.',
    });
  }
});

// ==========================================
// SEO: ROBOTS.TXT, DYNAMIC SITEMAP.XML & SSR HTML
// ==========================================

const SITE_URL = 'https://endlesscape.com';

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getHtmlTemplate() {
  const candidates = [
    path.join(__dirname, '..', 'client', 'dist', 'index.html'),
    '/var/www/covershield/index.html',
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return fs.readFileSync(candidate, 'utf-8');
    }
  }
  return '<!doctype html><html lang="en"><head><meta charset="UTF-8" /><title>Endlesscape</title><meta name="description" content="" /></head><body><div id="root"></div></body></html>';
}

function travelAgencySchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'TravelAgency',
    name: 'Endlesscape',
    url: SITE_URL,
    telephone: '+91-81302-16668',
    priceRange: '$$$$',
    description: 'Bespoke ultra-luxury travel agency serving Delhi, Gurugram, Noida (Delhi NCR), and discerning travellers across India with private expeditions and tailor-made holidays.',
    serviceArea: {
      '@type': 'GeoCircle',
      geoMidpoint: {
        '@type': 'GeoCoordinates',
        latitude: 28.5355,
        longitude: 77.2410,
      },
      geoRadius: '60000',
    },
    areaServed: [
      { '@type': 'City', name: 'New Delhi' },
      { '@type': 'City', name: 'South Delhi' },
      { '@type': 'City', name: 'Delhi' },
      { '@type': 'City', name: 'Gurugram' },
      { '@type': 'City', name: 'Gurgaon' },
      { '@type': 'City', name: 'Noida' },
      { '@type': 'City', name: 'Faridabad' },
      { '@type': 'AdministrativeArea', name: 'Delhi NCR' },
      { '@type': 'Country', name: 'India' },
    ],
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        opens: '09:00',
        closes: '21:00',
      },
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: '+91-81302-16668',
      contactType: 'customer service',
      areaServed: 'IN',
      availableLanguage: ['English', 'Hindi'],
    },
  };
}

function renderSsrPage({ title, description, canonicalPath, ogImage, ogType = 'website', schemas = [], bodyHtml }) {
  let html = getHtmlTemplate();
  const safeTitle = escapeHtml(title);
  const safeDesc = escapeHtml(description);
  const canonicalUrl = `${SITE_URL}${canonicalPath}`;
  const imageUrl = escapeHtml(ogImage || `${SITE_URL}/assets/images/hero-poster.jpg`);

  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`);
  if (/<meta\s+name="description"[^>]*>/i.test(html)) {
    html = html.replace(
      /<meta\s+name="description"[^>]*>/i,
      `<meta name="description" content="${safeDesc}" />`
    );
  } else {
    html = html.replace('</head>', `  <meta name="description" content="${safeDesc}" />\n  </head>`);
  }

  const schemaScripts = [travelAgencySchema(), ...schemas]
    .map((s) => `<script type="application/ld+json">${JSON.stringify(s)}</script>`)
    .join('\n    ');

  const ogTags = `
    <meta property="og:type" content="${escapeHtml(ogType)}" />
    <meta property="og:title" content="${safeTitle}" />
    <meta property="og:description" content="${safeDesc}" />
    <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />
    <meta property="og:image" content="${imageUrl}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${safeTitle}" />
    <meta name="twitter:description" content="${safeDesc}" />
    <meta name="twitter:image" content="${imageUrl}" />`;

  const headInject = `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />${ogTags}\n    ${schemaScripts}\n  </head>`;
  html = html.replace('</head>', headInject);

  html = html.replace(
    /<div id="root"><\/div>/i,
    `<div id="root">${bodyHtml}</div>`
  );

  return html;
}

// Dynamic robots.txt (blocks admin routes)
app.get('/robots.txt', (req, res) => {
  res.type('text/plain').send(
    `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/admin\n\nSitemap: ${SITE_URL}/sitemap.xml\n`
  );
});

// Dynamic sitemap.xml generated from database.json
app.get('/sitemap.xml', (req, res) => {
  const db = readDB();
  const publishedBlogs = (db.blogs || []).filter((b) => b.status === 'Published');
  const itineraries = db.itineraries || [];
  const today = new Date().toISOString().split('T')[0];

  const urls = [
    { loc: `${SITE_URL}/`, lastmod: today, priority: '1.0' },
    { loc: `${SITE_URL}/blog`, lastmod: today, priority: '0.9' },
    { loc: `${SITE_URL}/experiences`, lastmod: today, priority: '0.8' },
    { loc: `${SITE_URL}/luxury-travel-agency-delhi`, lastmod: today, priority: '0.85' },
    { loc: `${SITE_URL}/luxury-travel-agency-gurugram`, lastmod: today, priority: '0.85' },
    { loc: `${SITE_URL}/luxury-travel-agency-noida`, lastmod: today, priority: '0.85' },
    ...publishedBlogs.map((b) => ({
      loc: `${SITE_URL}/blog/${encodeURIComponent(b.slug || b.id)}`,
      lastmod: (b.updatedAt || b.publishedAt || today).split('T')[0],
      priority: '0.85',
    })),
    ...itineraries.map((it) => ({
      loc: `${SITE_URL}/itinerary/${encodeURIComponent(it.id)}`,
      lastmod: today,
      priority: '0.8',
    })),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map(
      (u) =>
        `  <url>\n    <loc>${escapeHtml(u.loc)}</loc>\n    <lastmod>${escapeHtml(u.lastmod)}</lastmod>\n    <priority>${u.priority}</priority>\n  </url>`
    )
    .join('\n')}\n</urlset>`;

  res.type('application/xml').send(xml);
});

// SSR Home Page
app.get('/', (req, res) => {
  const db = readDB();
  const publishedBlogs = (db.blogs || []).filter((b) => b.status === 'Published').slice(0, 6);
  const itineraries = (db.itineraries || []).slice(0, 8);

  const bodyHtml = `
    <main style="background:#08090b;color:#fff;padding:4rem 2rem;font-family:sans-serif">
      <h1>THE LUXURY TRAVEL EXPERTS</h1>
      <p>Tailor-made trips, private expeditions, and award-winning luxury travel journeys across the globe.</p>
      <section>
        <h2>Curated Itineraries</h2>
        <ul>${itineraries.map((it) => `<li><a href="/itinerary/${escapeHtml(it.id)}">${escapeHtml(it.title)} — ${escapeHtml(it.country)}</a></li>`).join('')}</ul>
      </section>
      <section>
        <h2>The Endlesscape Journal</h2>
        <ul>${publishedBlogs.map((b) => `<li><a href="/blog/${escapeHtml(b.slug || b.id)}">${escapeHtml(b.title)}</a> — ${escapeHtml(b.excerpt)}</li>`).join('')}</ul>
      </section>
    </main>`;

  res.status(200).type('html').send(
    renderSsrPage({
      title: 'Endlesscape | Tailor-Made Luxury Travel & Extraordinary Journeys',
      description: 'Endlesscape crafts award-winning luxury travel experiences, private expeditions, and tailor-made holidays across the world’s most breathtaking destinations.',
      canonicalPath: '/',
      bodyHtml,
    })
  );
});

// SSR Blog Listing Page
app.get(['/blog', '/blogs'], (req, res) => {
  const db = readDB();
  const publishedBlogs = (db.blogs || []).filter((b) => b.status === 'Published');

  const bodyHtml = `
    <main style="background:#08090b;color:#fff;padding:4rem 2rem;font-family:sans-serif">
      <h1>STORIES OF REMARKABLE PLACES — THE ENDLESSCAPE JOURNAL</h1>
      <p>Intimate dispatches, insider itineraries, and reflections on the art of transformative travel.</p>
      ${publishedBlogs
        .map(
          (b) => `
        <article>
          <h2><a href="/blog/${escapeHtml(b.slug || b.id)}">${escapeHtml(b.title)}</a></h2>
          <p>${escapeHtml(b.subtitle)}</p>
          <p>${escapeHtml(b.excerpt)}</p>
        </article>`
        )
        .join('')}
    </main>`;

  res.status(200).type('html').send(
    renderSsrPage({
      title: 'The Endlesscape Journal | Luxury Travel Stories & Insider Guides',
      description: 'Read curated travel dispatches, visa & destination insights, and private expedition stories from Endlesscape.',
      canonicalPath: '/blog',
      bodyHtml,
    })
  );
});

// SSR Single Blog Article Page (HTTP 200 if found, real HTTP 404 if not found)
app.get(['/blog/:slug', '/blogs/:slug'], (req, res) => {
  const db = readDB();
  const slugParam = decodeURIComponent(req.params.slug);
  const blog = (db.blogs || []).find(
    (b) => b.status === 'Published' && (b.slug === slugParam || b.id === slugParam)
  );

  if (!blog) {
    return res.status(404).type('html').send(
      renderSsrPage({
        title: '404 — Article Not Found | Endlesscape',
        description: 'The requested journal article could not be found.',
        canonicalPath: `/blog/${slugParam}`,
        bodyHtml: `<main style="background:#08090b;color:#fff;padding:4rem 2rem"><h1>404 — Article Not Found</h1><p>Return to <a href="/blog">The Endlesscape Journal</a>.</p></main>`,
      })
    );
  }

  const paragraphs = (blog.content || '')
    .split(/\n\s*\n/)
    .filter(Boolean)
    .map((block) =>
      block.startsWith('## ')
        ? `<h2>${escapeHtml(block.replace(/^##\s+/, ''))}</h2>`
        : `<p>${escapeHtml(block)}</p>`
    )
    .join('\n');

  const faqs = Array.isArray(blog.faqs) ? blog.faqs.filter((f) => f.question && f.answer) : [];
  const faqHtml = faqs.length
    ? `<section><h2>Frequently Asked Questions</h2>${faqs
        .map((f) => `<div><h3>${escapeHtml(f.question)}</h3><p>${escapeHtml(f.answer)}</p></div>`)
        .join('')}</section>`
    : '';

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: blog.seoTitle || blog.title,
    description: blog.metaDescription || blog.excerpt,
    image: blog.coverImage,
    author: { '@type': 'Person', name: blog.author || 'Chief Concierge' },
    publisher: { '@type': 'Organization', name: 'Endlesscape' },
    datePublished: blog.publishedAt,
    dateModified: blog.updatedAt || blog.publishedAt,
    mainEntityOfPage: `${SITE_URL}/blog/${blog.slug || blog.id}`,
  };

  const schemas = [articleSchema];
  if (faqs.length > 0) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map((f) => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: { '@type': 'Answer', text: f.answer },
      })),
    });
  }

  const bodyHtml = `
    <main style="background:#08090b;color:#fff;padding:4rem 2rem;font-family:sans-serif">
      <article>
        <p>${escapeHtml(blog.category)} • ${escapeHtml(blog.author)} • ${escapeHtml(blog.readTime)}</p>
        <h1>${escapeHtml(blog.title)}</h1>
        <p><em>${escapeHtml(blog.subtitle)}</em></p>
        <img src="${escapeHtml(blog.coverImage)}" alt="${escapeHtml(blog.imageAlt || blog.title)}" />
        ${paragraphs}
        ${faqHtml}
      </article>
    </main>`;

  return res.status(200).type('html').send(
    renderSsrPage({
      title: `${blog.seoTitle || blog.title} | Endlesscape`,
      description: blog.metaDescription || blog.excerpt,
      canonicalPath: `/blog/${blog.slug || blog.id}`,
      ogImage: blog.coverImage,
      ogType: 'article',
      schemas,
      bodyHtml,
    })
  );
});

// SSR Itinerary Detail Page (HTTP 200 if found, real HTTP 404 if not found)
app.get('/itinerary/:id', (req, res) => {
  const db = readDB();
  const item = (db.itineraries || []).find((it) => it.id === req.params.id);

  if (!item) {
    return res.status(404).type('html').send(
      renderSsrPage({
        title: '404 — Itinerary Not Found | Endlesscape',
        description: 'The requested luxury itinerary could not be found.',
        canonicalPath: `/itinerary/${req.params.id}`,
        bodyHtml: `<main style="background:#08090b;color:#fff;padding:4rem 2rem"><h1>404 — Itinerary Not Found</h1><p>Return to <a href="/">Endlesscape</a>.</p></main>`,
      })
    );
  }

  const bodyHtml = `
    <main style="background:#08090b;color:#fff;padding:4rem 2rem;font-family:sans-serif">
      <article>
        <p>${escapeHtml(item.country)} • ${item.nights} NIGHTS • ${escapeHtml(item.startingPrice)}</p>
        <h1>${escapeHtml(item.title)}</h1>
        <p>${escapeHtml(item.tagline)}</p>
        <p>${escapeHtml(item.description)}</p>
        ${(item.itineraryOutline || [])
          .map((d) => `<section><h2>${escapeHtml(d.day)}: ${escapeHtml(d.title)}</h2><p>${escapeHtml(d.detail)}</p></section>`)
          .join('')}
      </article>
    </main>`;

  return res.status(200).type('html').send(
    renderSsrPage({
      title: `${item.title} (${item.country}) | Endlesscape`,
      description: item.tagline || item.description,
      canonicalPath: `/itinerary/${item.id}`,
      bodyHtml,
    })
  );
});

// SSR Experiences Page
app.get('/experiences', (req, res) => {
  res.status(200).type('html').send(
    renderSsrPage({
      title: 'Luxury Experiences & Seasonal Travel Calendar | Endlesscape',
      description: 'Discover bespoke honeymoons, private island escapes, and seasonal luxury journeys around the world.',
      canonicalPath: '/experiences',
      bodyHtml: `<main style="background:#08090b;color:#fff;padding:4rem 2rem"><h1>LUXURY EXPERIENCES & SEASONAL CALENDAR</h1><p>Explore tailor-made journeys by season and travel style.</p></main>`,
    })
  );
});

// SSR Local SEO Landing Pages: Delhi & Gurugram (Service Area Only, No Physical Address)
const LOCAL_CITY_PAGES = {
  '/luxury-travel-agency-delhi': {
    city: 'Delhi & New Delhi',
    title: 'Luxury Travel Agency in Delhi | Bespoke International Holidays — Endlesscape',
    description: 'Private luxury travel concierge serving South Delhi, Lutyens Delhi, and New Delhi. Custom honeymoons, private jet & yacht charters, and curated international expeditions.',
    h1: 'BESPOKE LUXURY TRAVEL CONCIERGE IN DELHI',
    intro: 'Serving discerning travellers across South Delhi, Chanakyapuri, Vasant Vihar, and Greater Kailash with tailor-made international journeys, private villas, and 24/7 concierge care.',
    faqs: [
      {
        question: 'Does Endlesscape offer private home or video consultations in Delhi?',
        answer: 'Yes, our senior travel specialists provide private virtual and bespoke concierge consultations for clients across New Delhi and South Delhi.'
      },
      {
        question: 'Which luxury destinations are most popular from Delhi (DEL)?',
        answer: 'Direct and seamless luxury routes from Indira Gandhi International Airport (DEL) include Italy, Switzerland, France, Japan, Maldives, Kenya, and Antarctica.'
      }
    ]
  },
  '/luxury-travel-agency-gurugram': {
    city: 'Gurugram (Gurgaon)',
    title: 'Luxury Travel Agency in Gurugram | Tailor-Made Holidays — Endlesscape',
    description: 'Bespoke ultra-luxury travel designers serving Gurugram (DLF Phase 1–5, Golf Course Road, Cyber City). Custom family holidays, luxury honeymoons, and private safaris.',
    h1: 'BESPOKE LUXURY TRAVEL CONCIERGE IN GURUGRAM',
    intro: 'Crafted for executives, entrepreneurs, and families across Gurugram—from DLF Golf Course Road to Sohna Road—with seamless visa support, private transfers, and rarefied global access.',
    faqs: [
      {
        question: 'Can Endlesscape plan custom multi-generational family trips from Gurugram?',
        answer: 'Yes, we design end-to-end private villa stays, yacht charters, and guided cultural expeditions tailored for families travelling from Gurugram.'
      },
      {
        question: 'How do I start planning a bespoke trip from Gurugram?',
        answer: 'You can enquire online or connect directly with our concierge on WhatsApp (+91 81302 16668) for a tailored proposal within 24 hours.'
      }
    ]
  },
  '/luxury-travel-agency-noida': {
    city: 'Noida & Greater Noida',
    title: 'Luxury Travel Agency in Noida | Bespoke Holidays — Endlesscape',
    description: 'Bespoke ultra-luxury travel concierge serving Noida, Sector 15A, Sector 44, and Greater Noida. Custom international honeymoons, private safaris, and visa assistance.',
    h1: 'BESPOKE LUXURY TRAVEL CONCIERGE IN NOIDA',
    intro: 'Serving discerning travellers across Noida and Delhi NCR with private villa escapes, curated European & Japanese itineraries, and seamless door-to-door concierge service.',
    faqs: [
      {
        question: 'Does Endlesscape serve clients in Noida and Greater Noida?',
        answer: 'Yes, our luxury travel specialists provide private consultations and end-to-end trip planning for clients across Noida, Greater Noida, and Delhi NCR.'
      },
      {
        question: 'Are visa and private airport transfers included?',
        answer: 'Yes, we handle bespoke visa guidance, VIP airport meet-and-greet at IGI Delhi (DEL), and private chauffeured transfers worldwide.'
      }
    ]
  }
};

app.get(['/luxury-travel-agency-delhi', '/luxury-travel-agency-gurugram', '/luxury-travel-agency-noida'], (req, res) => {
  const cfg = LOCAL_CITY_PAGES[req.path];
  const db = readDB();
  const itineraries = (db.itineraries || []).slice(0, 6);
  const blogs = (db.blogs || []).filter((b) => b.status === 'Published').slice(0, 4);

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: cfg.faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  };

  const bodyHtml = `
    <main style="background:#08090b;color:#fff;padding:4rem 2rem;font-family:sans-serif">
      <h1>${escapeHtml(cfg.h1)}</h1>
      <p>${escapeHtml(cfg.intro)}</p>
      <section>
        <h2>Curated Luxury Journeys from ${escapeHtml(cfg.city)}</h2>
        <ul>${itineraries.map((it) => `<li><a href="/itinerary/${escapeHtml(it.id)}">${escapeHtml(it.title)} — ${escapeHtml(it.country)}</a></li>`).join('')}</ul>
      </section>
      <section>
        <h2>Travel Journal & Visa Guides</h2>
        <ul>${blogs.map((b) => `<li><a href="/blog/${escapeHtml(b.slug || b.id)}">${escapeHtml(b.title)}</a></li>`).join('')}</ul>
      </section>
      <section>
        <h2>Frequently Asked Questions</h2>
        ${cfg.faqs.map((f) => `<div><h3>${escapeHtml(f.question)}</h3><p>${escapeHtml(f.answer)}</p></div>`).join('')}
      </section>
    </main>`;

  return res.status(200).type('html').send(
    renderSsrPage({
      title: cfg.title,
      description: cfg.description,
      canonicalPath: req.path,
      schemas: [faqSchema],
      bodyHtml,
    })
  );
});

// Real HTTP 404 for unknown non-API routes
app.use((req, res, next) => {
  if (req.path.startsWith('/api/') || req.path.startsWith('/assets/')) {
    return next();
  }
  return res.status(404).type('html').send(
    renderSsrPage({
      title: '404 — Page Not Found | Endlesscape',
      description: 'The page you are looking for does not exist.',
      canonicalPath: req.path,
      bodyHtml: `<main style="background:#08090b;color:#fff;padding:4rem 2rem"><h1>404 — Page Not Found</h1><p>Return to <a href="/">Endlesscape Home</a> or <a href="/blog">The Endlesscape Journal</a>.</p></main>`,
    })
  );
});

app.listen(PORT, () => {
  console.log(`Endlesscape Luxury Travel Engine running on port ${PORT}`);
});
