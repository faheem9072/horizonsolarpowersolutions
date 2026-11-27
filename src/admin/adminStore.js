/**
 * Horizon Solar Power Solutions - Admin Store & Data Service
 * Provides local storage persistence, authentication, lead CRM management,
 * and CMS controls for projects, testimonials, and company details.
 */

import { COMPANY_INFO, FEATURE_FLAGS, TESTIMONIALS } from '../data/solarData';
import { IMAGE_ASSETS } from '../data/imageAssets';

const STORAGE_KEYS = {
  AUTH: 'horizon_admin_session',
  PASSWORD: 'horizon_admin_custom_password',
  LEADS: 'horizon_survey_leads',
  PROJECTS: 'horizon_custom_projects',
  SHOW_PROJECTS: 'horizon_flag_show_projects',
  TESTIMONIALS: 'horizon_custom_testimonials',
  SHOW_TESTIMONIALS: 'horizon_flag_show_testimonials',
  SETTINGS: 'horizon_custom_settings',
};

// Default Credentials: username "admin" / "horizon", password "horizon@mayyil2026" or PIN "99471"
const DEFAULT_USER = 'admin';
const DEFAULT_PASS = 'horizon@mayyil2026';
const BACKUP_PIN = '99471';

// Initial realistic leads so the CRM is demonstrably active on first load
const INITIAL_LEADS = [
  {
    id: 'lead-1',
    name: 'Ramesh Kumar',
    phone: '9947160826',
    location: 'Mayyil, Kannur',
    bill: '₹3,000 - ₹5,000 / month',
    system: '3 kW System (Max ₹78,000 Subsidy)',
    source: 'Website Free Assessment Modal',
    status: 'Site Survey Scheduled',
    notes: 'Concrete flat roof. Requested engineer visit on Saturday morning.',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(), // 4 hrs ago
  },
  {
    id: 'lead-2',
    name: 'Dr. Jayarajan K.',
    phone: '9846012345',
    location: 'Taliparamba, Kannur',
    bill: '₹5,000 - ₹8,000 / month',
    system: '5 kW to 10 kW Residential Plant',
    source: 'Website Free Assessment Modal',
    status: 'New',
    notes: 'Villa property with 3 ACs. Interested in KSEB net-metering & bank EMI.',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(), // 18 hrs ago
  },
  {
    id: 'lead-3',
    name: 'Muhammed Shafi',
    phone: '9447298765',
    location: 'Chalode, Kannur',
    bill: 'Above ₹8,000 / month',
    system: 'Hybrid Solar System (With Battery)',
    source: 'Contact Us Section Form',
    status: 'Quoted',
    notes: 'Needs 24/7 battery backup for clinic appliances during monsoon power cuts.',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 42).toISOString(), // 2 days ago
  },
];

// --- AUTHENTICATION ---
export const adminAuth = {
  isAuthenticated() {
    return localStorage.getItem(STORAGE_KEYS.AUTH) === 'true';
  },

  login(username, password) {
    const cleanUser = (username || '').trim().toLowerCase();
    const cleanPass = (password || '').trim();
    const savedPass = localStorage.getItem(STORAGE_KEYS.PASSWORD) || DEFAULT_PASS;

    if (
      (cleanUser === DEFAULT_USER || cleanUser === 'horizon') &&
      (cleanPass === savedPass || cleanPass === DEFAULT_PASS || cleanPass === BACKUP_PIN)
    ) {
      localStorage.setItem(STORAGE_KEYS.AUTH, 'true');
      return { success: true };
    }
    return { success: false, message: 'Invalid Username or Password. (Hint: password is horizon@mayyil2026 or PIN 99471)' };
  },

  logout() {
    localStorage.removeItem(STORAGE_KEYS.AUTH);
  },

  changePassword(newPassword) {
    if (newPassword && newPassword.length >= 4) {
      localStorage.setItem(STORAGE_KEYS.PASSWORD, newPassword.trim());
      return true;
    }
    return false;
  },
};

// --- LEADS CRM ---
export const adminLeads = {
  getAll() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.LEADS);
      if (!data) {
        // Initialize with default sample leads
        localStorage.setItem(STORAGE_KEYS.LEADS, JSON.stringify(INITIAL_LEADS));
        return INITIAL_LEADS;
      }
      return JSON.parse(data);
    } catch (e) {
      console.error('Failed reading leads:', e);
      return INITIAL_LEADS;
    }
  },

  save(lead) {
    try {
      const current = this.getAll();
      const newLead = {
        id: `lead-${Date.now()}`,
        name: lead.name || 'Anonymous',
        phone: lead.phone || '',
        location: lead.location || lead.districtPlace || 'Kannur, Kerala',
        bill: lead.bill || lead.monthlyBill || lead.bimonthlyBill || 'Not specified',
        system: lead.system || lead.capacity || '3 kW System',
        source: lead.source || 'Website Lead Form',
        status: lead.status || 'New',
        notes: lead.notes || lead.message || '',
        createdAt: new Date().toISOString(),
      };
      const updated = [newLead, ...current];
      localStorage.setItem(STORAGE_KEYS.LEADS, JSON.stringify(updated));
      return newLead;
    } catch (e) {
      console.error('Failed saving lead:', e);
      return null;
    }
  },

  update(id, updates) {
    try {
      const current = this.getAll();
      const updated = current.map((item) => (item.id === id ? { ...item, ...updates } : item));
      localStorage.setItem(STORAGE_KEYS.LEADS, JSON.stringify(updated));
      return true;
    } catch (e) {
      console.error('Failed updating lead:', e);
      return false;
    }
  },

  delete(id) {
    try {
      const current = this.getAll();
      const filtered = current.filter((item) => item.id !== id);
      localStorage.setItem(STORAGE_KEYS.LEADS, JSON.stringify(filtered));
      return true;
    } catch (e) {
      console.error('Failed deleting lead:', e);
      return false;
    }
  },

  exportCSV() {
    const leads = this.getAll();
    if (!leads.length) return;

    const headers = ['ID', 'Date', 'Name', 'Phone', 'Location', 'KSEB Bill', 'Preferred System', 'Status', 'Source', 'Notes'];
    const rows = leads.map((l) => [
      l.id,
      new Date(l.createdAt).toLocaleString('en-IN'),
      `"${(l.name || '').replace(/"/g, '""')}"`,
      `"${l.phone}"`,
      `"${(l.location || '').replace(/"/g, '""')}"`,
      `"${(l.bill || '').replace(/"/g, '""')}"`,
      `"${(l.system || '').replace(/"/g, '""')}"`,
      l.status || 'New',
      `"${(l.source || '').replace(/"/g, '""')}"`,
      `"${(l.notes || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `horizon_solar_leads_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  },
};

// --- PROJECTS & GALLERY CMS ---
export const adminProjects = {
  getShowFlag() {
    const saved = localStorage.getItem(STORAGE_KEYS.SHOW_PROJECTS);
    if (saved !== null) {
      return saved === 'true';
    }
    return FEATURE_FLAGS.SHOW_PROJECTS;
  },

  setShowFlag(val) {
    localStorage.setItem(STORAGE_KEYS.SHOW_PROJECTS, String(val));
    // Dispatch storage event so live UI updates without page reload
    window.dispatchEvent(new Event('horizon_cms_update'));
  },

  getAll() {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PROJECTS);
      if (saved) {
        return JSON.parse(saved);
      }
      return IMAGE_ASSETS.projectsGallery;
    } catch (e) {
      return IMAGE_ASSETS.projectsGallery;
    }
  },

  add(project) {
    try {
      const current = this.getAll();
      const newProj = {
        id: `proj-${Date.now()}`,
        title: project.title || 'New Solar Installation',
        systemType: project.systemType || 'On-Grid System',
        location: project.location || 'Kannur, Kerala',
        src: project.src || '/images/installation-1.jpg',
        alt: project.alt || project.title || 'Rooftop Solar Installation in Kannur',
        width: 800,
        height: 600,
      };
      const updated = [newProj, ...current];
      localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(updated));
      window.dispatchEvent(new Event('horizon_cms_update'));
      return newProj;
    } catch (e) {
      console.error(e);
      return null;
    }
  },

  delete(id) {
    try {
      const current = this.getAll();
      const filtered = current.filter((p) => p.id !== id);
      localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(filtered));
      window.dispatchEvent(new Event('horizon_cms_update'));
      return true;
    } catch (e) {
      return false;
    }
  },
};

// --- TESTIMONIALS CMS ---
export const adminTestimonials = {
  getShowFlag() {
    const saved = localStorage.getItem(STORAGE_KEYS.SHOW_TESTIMONIALS);
    if (saved !== null) {
      return saved === 'true';
    }
    return FEATURE_FLAGS.SHOW_TESTIMONIALS;
  },

  setShowFlag(val) {
    localStorage.setItem(STORAGE_KEYS.SHOW_TESTIMONIALS, String(val));
    window.dispatchEvent(new Event('horizon_cms_update'));
  },

  getAll() {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.TESTIMONIALS);
      if (saved) {
        return JSON.parse(saved);
      }
      return TESTIMONIALS;
    } catch (e) {
      return TESTIMONIALS;
    }
  },

  add(testimonial) {
    try {
      const current = this.getAll();
      const newReview = {
        name: testimonial.name || 'Client',
        location: testimonial.location || 'Kannur',
        system: testimonial.system || '3 kW On-Grid System',
        text: testimonial.text || 'Great service and very prompt subsidy processing.',
        rating: Number(testimonial.rating) || 5,
        savings: testimonial.savings || 'Saved up to 90%',
      };
      const updated = [newReview, ...current];
      localStorage.setItem(STORAGE_KEYS.TESTIMONIALS, JSON.stringify(updated));
      window.dispatchEvent(new Event('horizon_cms_update'));
      return newReview;
    } catch (e) {
      return null;
    }
  },

  delete(name) {
    try {
      const current = this.getAll();
      const filtered = current.filter((t) => t.name !== name);
      localStorage.setItem(STORAGE_KEYS.TESTIMONIALS, JSON.stringify(filtered));
      window.dispatchEvent(new Event('horizon_cms_update'));
      return true;
    } catch (e) {
      return false;
    }
  },
};

// --- COMPANY SETTINGS ---
export const adminSettings = {
  getAll() {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (saved) {
        return { ...COMPANY_INFO, ...JSON.parse(saved) };
      }
      return COMPANY_INFO;
    } catch (e) {
      return COMPANY_INFO;
    }
  },

  save(settings) {
    try {
      const updated = { ...this.getAll(), ...settings };
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(updated));
      window.dispatchEvent(new Event('horizon_cms_update'));
      return true;
    } catch (e) {
      return false;
    }
  },
};
