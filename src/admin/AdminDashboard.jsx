import React, { useState, useEffect, useMemo } from 'react';
import {
  Lock, KeyRound, LogOut, Phone, MessageCircle, MapPin, Zap, Calendar,
  Download, Plus, Trash2, CheckCircle2, AlertCircle, Eye, EyeOff, Search,
  Filter, Building2, ShieldCheck, ExternalLink, RefreshCw, Layers, Star,
  Settings, Image as ImageIcon, Users, DollarSign, ToggleLeft, ToggleRight, ArrowLeft
} from 'lucide-react';
import {
  adminAuth, adminLeads, adminProjects, adminTestimonials, adminSettings
} from './adminStore';
import { IMAGE_ASSETS } from '../data/imageAssets';

export default function AdminDashboard({ onExit }) {
  const [isAuthenticated, setIsAuthenticated] = useState(adminAuth.isAuthenticated());
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Active Tab: 'leads' | 'projects' | 'testimonials' | 'settings'
  const [activeTab, setActiveTab] = useState('leads');

  // Leads state
  const [leads, setLeads] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [isAddLeadModalOpen, setIsAddLeadModalOpen] = useState(false);
  const [newLeadForm, setNewLeadForm] = useState({
    name: '',
    phone: '',
    location: 'Mayyil, Kannur',
    bill: '₹3,000 - ₹5,000 / month',
    system: '3 kW System (Max ₹78,000 Subsidy)',
    notes: '',
    status: 'New',
  });

  // Projects CMS state
  const [showProjects, setShowProjects] = useState(adminProjects.getShowFlag());
  const [projectsList, setProjectsList] = useState(adminProjects.getAll());
  const [isAddProjectModalOpen, setIsAddProjectModalOpen] = useState(false);
  const [newProjectForm, setNewProjectForm] = useState({
    title: '',
    systemType: '3 kW On-Grid System',
    location: 'Kannur',
    imageFile: null,
    imagePreview: '/images/installation-1.jpg',
  });

  // Testimonials CMS state
  const [showTestimonials, setShowTestimonials] = useState(adminTestimonials.getShowFlag());
  const [testimonialsList, setTestimonialsList] = useState(adminTestimonials.getAll());
  const [isAddReviewModalOpen, setIsAddReviewModalOpen] = useState(false);
  const [newReviewForm, setNewReviewForm] = useState({
    name: '',
    location: 'Mayyil, Kannur',
    system: '3 kW On-Grid System',
    text: '',
    rating: 5,
    savings: 'Saved 90% on electricity bill',
  });

  // Settings state
  const [settings, setSettings] = useState(adminSettings.getAll());
  const [newPassword, setNewPassword] = useState('');
  const [settingsSavedToast, setSettingsSavedToast] = useState(false);

  // Load data on mount & whenever auth changes
  useEffect(() => {
    if (isAuthenticated) {
      setLeads(adminLeads.getAll());
      setProjectsList(adminProjects.getAll());
      setShowProjects(adminProjects.getShowFlag());
      setTestimonialsList(adminTestimonials.getAll());
      setShowTestimonials(adminTestimonials.getShowFlag());
      setSettings(adminSettings.getAll());
    }
  }, [isAuthenticated]);

  // Handle Login
  const handleLoginSubmit = (e) => {
    e.preventDefault();
    setLoginError('');
    const res = adminAuth.login(username, password);
    if (res.success) {
      setIsAuthenticated(true);
    } else {
      setLoginError(res.message);
    }
  };

  // Handle Logout
  const handleLogout = () => {
    adminAuth.logout();
    setIsAuthenticated(false);
    setPassword('');
  };

  // Filtered Leads
  const filteredLeads = useMemo(() => {
    return leads.filter((l) => {
      const matchSearch =
        (l.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (l.phone || '').includes(searchQuery) ||
        (l.location || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (l.system || '').toLowerCase().includes(searchQuery.toLowerCase());
      const matchStatus = statusFilter === 'All' || l.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [leads, searchQuery, statusFilter]);

  // Status counts
  const stats = useMemo(() => {
    const total = leads.length;
    const newCount = leads.filter((l) => l.status === 'New').length;
    const siteVisits = leads.filter((l) => l.status === 'Site Survey Scheduled').length;
    const closed = leads.filter((l) => l.status === 'Installed / Closed').length;
    return { total, newCount, siteVisits, closed };
  }, [leads]);

  // Status update handler
  const handleStatusChange = (id, newStatus) => {
    adminLeads.update(id, { status: newStatus });
    setLeads(adminLeads.getAll());
  };

  // Lead delete handler
  const handleDeleteLead = (id) => {
    if (window.confirm('Are you sure you want to delete this lead?')) {
      adminLeads.delete(id);
      setLeads(adminLeads.getAll());
    }
  };

  // Add Manual Lead
  const handleAddManualLead = (e) => {
    e.preventDefault();
    if (!newLeadForm.name || !newLeadForm.phone) return;
    adminLeads.save({
      ...newLeadForm,
      source: 'Direct Phone / Office Walk-in',
    });
    setLeads(adminLeads.getAll());
    setIsAddLeadModalOpen(false);
    setNewLeadForm({
      name: '',
      phone: '',
      location: 'Mayyil, Kannur',
      bill: '₹3,000 - ₹5,000 / month',
      system: '3 kW System (Max ₹78,000 Subsidy)',
      notes: '',
      status: 'New',
    });
  };

  // Toggle Project visibility on public site
  const handleToggleProjects = () => {
    const nextVal = !showProjects;
    setShowProjects(nextVal);
    adminProjects.setShowFlag(nextVal);
  };

  // Add New Project
  const handleAddProject = (e) => {
    e.preventDefault();
    if (!newProjectForm.title) return;
    adminProjects.add({
      title: newProjectForm.title,
      systemType: newProjectForm.systemType,
      location: newProjectForm.location,
      src: newProjectForm.imagePreview || '/images/installation-1.jpg',
      alt: newProjectForm.title,
    });
    setProjectsList(adminProjects.getAll());
    setIsAddProjectModalOpen(false);
    setNewProjectForm({
      title: '',
      systemType: '3 kW On-Grid System',
      location: 'Kannur',
      imageFile: null,
      imagePreview: '/images/installation-1.jpg',
    });
  };

  // Image Upload to Base64
  const handleImageFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewProjectForm((prev) => ({
          ...prev,
          imageFile: file,
          imagePreview: reader.result,
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  // Delete Project
  const handleDeleteProject = (id) => {
    if (window.confirm('Delete this project installation?')) {
      adminProjects.delete(id);
      setProjectsList(adminProjects.getAll());
    }
  };

  // Toggle Testimonials visibility
  const handleToggleTestimonials = () => {
    const nextVal = !showTestimonials;
    setShowTestimonials(nextVal);
    adminTestimonials.setShowFlag(nextVal);
  };

  // Add Review
  const handleAddReview = (e) => {
    e.preventDefault();
    if (!newReviewForm.name || !newReviewForm.text) return;
    adminTestimonials.add(newReviewForm);
    setTestimonialsList(adminTestimonials.getAll());
    setIsAddReviewModalOpen(false);
    setNewReviewForm({
      name: '',
      location: 'Mayyil, Kannur',
      system: '3 kW On-Grid System',
      text: '',
      rating: 5,
      savings: 'Saved 90% on electricity bill',
    });
  };

  // Delete Review
  const handleDeleteReview = (name) => {
    if (window.confirm(`Delete review from ${name}?`)) {
      adminTestimonials.delete(name);
      setTestimonialsList(adminTestimonials.getAll());
    }
  };

  // Save Settings
  const handleSaveSettings = (e) => {
    e.preventDefault();
    adminSettings.save(settings);
    if (newPassword.trim()) {
      adminAuth.changePassword(newPassword.trim());
      setNewPassword('');
    }
    setSettingsSavedToast(true);
    setTimeout(() => setSettingsSavedToast(false), 3000);
  };

  // Direct WhatsApp follow-up URL
  const getWhatsAppFollowupUrl = (lead) => {
    const cleanPhone = (lead.phone || '').replace(/\D/g, '');
    const phoneWithCountry = cleanPhone.startsWith('91') ? cleanPhone : `91${cleanPhone}`;
    const text = `Namaskaram ${lead.name}, regarding your rooftop solar inquiry on Horizon Solar Power Solutions (Mayyil, Kannur) for a ${lead.system}. When would be convenient for a free rooftop site assessment?`;
    return `https://wa.me/${phoneWithCountry}?text=${encodeURIComponent(text)}`;
  };

  // -------------------------------------------------------------
  // VIEW 1: LOGIN SCREEN (if unauthenticated)
  // -------------------------------------------------------------
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 selection:bg-teal-700 selection:text-white font-['Plus_Jakarta_Sans',sans-serif]">
        
        {/* Subtle background glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl">
          
          {/* Logo Header */}
          <div className="text-center mb-6">
            <div className="w-20 h-20 mx-auto mb-3 rounded-2xl bg-white/10 p-2 border border-white/20 shadow-lg flex items-center justify-center">
              <img
                src={IMAGE_ASSETS.brand.emblem.src}
                alt="Horizon Solar"
                className="w-full h-full object-contain"
              />
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight uppercase">
              HORIZON SOLAR
            </h1>
            <p className="text-xs font-bold text-teal-400 tracking-widest uppercase mt-0.5">
              Staff & Admin Portal
            </p>
            <p className="text-[11px] text-slate-400 mt-1">
              Mayyil Office Management • Kannur, Kerala
            </p>
          </div>

          {/* Error Message */}
          {loginError && (
            <div className="mb-4 p-3 rounded-xl bg-red-950/60 border border-red-500/40 text-red-200 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span>{loginError}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                Username / Mobile
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 placeholder-slate-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                Password / PIN
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password or PIN"
                  className="w-full px-4 py-3 pr-11 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 placeholder-slate-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 p-1"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-black text-xs uppercase tracking-widest shadow-lg shadow-teal-900/30 transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
            >
              <KeyRound className="w-4 h-4" />
              <span>Secure Login</span>
            </button>
          </form>

          {/* Password Hint Card */}
          <div className="mt-5 pt-4 border-t border-slate-800 text-center">
            <p className="text-[11px] text-slate-400">
              Default password: <code className="bg-slate-800 text-teal-300 px-1.5 py-0.5 rounded font-mono font-bold">horizon@mayyil2026</code>
              <br />
              or backup PIN: <code className="bg-slate-800 text-teal-300 px-1.5 py-0.5 rounded font-mono font-bold">99471</code>
            </p>
          </div>

          {/* Back to Website */}
          <div className="mt-4 text-center">
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Public Website</span>
            </button>
          </div>

        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // VIEW 2: FULL ADMIN DASHBOARD (when authenticated)
  // -------------------------------------------------------------
  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-['Plus_Jakarta_Sans',sans-serif]">
      
      {/* 1. Header Bar */}
      <header className="bg-slate-950/90 backdrop-blur-md border-b border-slate-800 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 p-1 flex items-center justify-center border border-white/20 shrink-0">
              <img
                src={IMAGE_ASSETS.brand.emblem.src}
                alt="Horizon Solar"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base sm:text-lg font-black text-white tracking-tight leading-none uppercase">
                  HORIZON SOLAR
                </span>
                <span className="px-2 py-0.5 text-[9px] font-black uppercase tracking-wider rounded bg-teal-500/20 text-teal-300 border border-teal-500/30">
                  ADMIN PORTAL
                </span>
              </div>
              <span className="text-[10px] text-slate-400 font-medium leading-none block mt-1">
                Mayyil, Kannur • GSTIN: {settings.gstin}
              </span>
            </div>
          </div>

          {/* Quick Actions: View Site & Logout */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={onExit}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-colors flex items-center gap-1.5 border border-slate-700 cursor-pointer"
              title="Open public website view"
            >
              <ExternalLink className="w-3.5 h-3.5 text-teal-400" />
              <span className="hidden sm:inline">Live Website</span>
            </button>

            <button
              onClick={handleLogout}
              className="px-3.5 py-2 rounded-xl bg-red-950/40 hover:bg-red-900/60 text-red-200 text-xs font-bold transition-colors flex items-center gap-1.5 border border-red-800/40 cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>

        </div>
      </header>

      {/* 2. Top Metric Cards Strip */}
      <section className="bg-slate-950/40 border-b border-slate-800 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            
            {/* Total Leads */}
            <div className="p-4 rounded-2xl bg-slate-850/80 border border-slate-800 flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-teal-950/80 border border-teal-500/30 flex items-center justify-center shrink-0">
                <Users className="w-5 h-5 text-teal-400" />
              </div>
              <div>
                <span className="text-2xl font-black text-white leading-tight block">
                  {stats.total}
                </span>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  Total Leads
                </span>
              </div>
            </div>

            {/* New Leads */}
            <div className="p-4 rounded-2xl bg-slate-850/80 border border-slate-800 flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-emerald-950/80 border border-emerald-500/30 flex items-center justify-center shrink-0">
                <Zap className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <span className="text-2xl font-black text-emerald-400 leading-tight block">
                  {stats.newCount}
                </span>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  New Uncontacted
                </span>
              </div>
            </div>

            {/* Site Surveys Scheduled */}
            <div className="p-4 rounded-2xl bg-slate-850/80 border border-slate-800 flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-amber-950/80 border border-amber-500/30 flex items-center justify-center shrink-0">
                <Calendar className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <span className="text-2xl font-black text-amber-400 leading-tight block">
                  {stats.siteVisits}
                </span>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  Surveys Booked
                </span>
              </div>
            </div>

            {/* Projects Live Status */}
            <div className="p-4 rounded-2xl bg-slate-850/80 border border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  Projects Gallery
                </span>
                <span className={`text-xs font-black uppercase mt-1 inline-flex items-center gap-1.5 ${
                  showProjects ? 'text-emerald-400' : 'text-slate-400'
                }`}>
                  <span className={`w-2 h-2 rounded-full ${showProjects ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`} />
                  {showProjects ? 'LIVE ON SITE' : 'HIDDEN (Startup)'}
                </span>
              </div>
              <button
                onClick={handleToggleProjects}
                className="cursor-pointer"
                title={showProjects ? 'Hide projects from website' : 'Show projects on website'}
              >
                {showProjects ? (
                  <ToggleRight className="w-8 h-8 text-emerald-400" />
                ) : (
                  <ToggleLeft className="w-8 h-8 text-slate-600" />
                )}
              </button>
            </div>

          </div>
        </div>
      </section>

      {/* 3. Navigation Tabs */}
      <section className="bg-slate-950 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center gap-2 overflow-x-auto py-2.5">
            
            <button
              onClick={() => setActiveTab('leads')}
              className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
                activeTab === 'leads'
                  ? 'bg-teal-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-850'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Customer Leads (CRM)</span>
              {stats.newCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] font-black bg-emerald-400 text-slate-950">
                  {stats.newCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('projects')}
              className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
                activeTab === 'projects'
                  ? 'bg-teal-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-850'
              }`}
            >
              <ImageIcon className="w-4 h-4" />
              <span>Completed Projects (CMS)</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-300">
                {projectsList.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('testimonials')}
              className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
                activeTab === 'testimonials'
                  ? 'bg-teal-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-850'
              }`}
            >
              <Star className="w-4 h-4" />
              <span>Customer Reviews (CMS)</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-300">
                {testimonialsList.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('settings')}
              className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
                activeTab === 'settings'
                  ? 'bg-teal-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-850'
              }`}
            >
              <Settings className="w-4 h-4" />
              <span>Company & Rates Settings</span>
            </button>

          </nav>
        </div>
      </section>

      {/* 4. Tab Content Area */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        
        {/* ============================================================= */}
        {/* TAB 1: LEADS & INQUIRIES CRM */}
        {/* ============================================================= */}
        {activeTab === 'leads' && (
          <div className="space-y-6">
            
            {/* Action Bar: Search, Filter, Export, Add */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-950 p-4 rounded-2xl border border-slate-800">
              
              {/* Search & Status Filter */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 flex-1">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search by customer name, phone, or location..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs sm:text-sm text-white focus:outline-none focus:ring-1 focus:ring-teal-500 placeholder-slate-500"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-slate-400 shrink-0" />
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:ring-1 focus:ring-teal-500"
                  >
                    <option value="All">All Statuses ({leads.length})</option>
                    <option value="New">New ({stats.newCount})</option>
                    <option value="Site Survey Scheduled">Site Survey Scheduled ({stats.siteVisits})</option>
                    <option value="Quoted">Quoted</option>
                    <option value="Installed / Closed">Installed / Closed</option>
                    <option value="Lost">Lost</option>
                  </select>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-2 md:pt-0 border-t md:border-t-0 border-slate-800">
                <button
                  onClick={() => adminLeads.exportCSV()}
                  className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-colors flex items-center gap-2 border border-slate-700 cursor-pointer"
                  title="Export all leads to Excel CSV file"
                >
                  <Download className="w-4 h-4 text-teal-400" />
                  <span>Download Excel/CSV</span>
                </button>

                <button
                  onClick={() => setIsAddLeadModalOpen(true)}
                  className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-md cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Log Phone Lead</span>
                </button>
              </div>

            </div>

            {/* Leads Table / Card View */}
            {filteredLeads.length === 0 ? (
              <div className="text-center py-16 bg-slate-950 rounded-2xl border border-slate-800">
                <Users className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                <h3 className="text-base font-bold text-white">No inquiries found</h3>
                <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                  {searchQuery || statusFilter !== 'All'
                    ? 'No leads match your current filter. Try clearing your search.'
                    : 'Customer inquiries submitted through your website forms will appear here in real time.'}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredLeads.map((lead) => {
                  const whatsappUrl = getWhatsAppFollowupUrl(lead);

                  return (
                    <div
                      key={lead.id}
                      className="bg-slate-950 border border-slate-800 hover:border-slate-700 rounded-2xl p-4 sm:p-5 transition-all shadow-sm space-y-3"
                    >
                      {/* Top Row: Name, System, Status, Date */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-850">
                        <div>
                          <div className="flex items-center gap-2.5 flex-wrap">
                            <h3 className="text-base font-black text-white">
                              {lead.name}
                            </h3>
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-teal-950 text-teal-300 border border-teal-800">
                              {lead.system}
                            </span>
                            <span className="text-[10px] text-slate-500">
                              • {lead.source || 'Website'}
                            </span>
                          </div>
                          <div className="flex items-center gap-3 text-xs text-slate-400 mt-1 flex-wrap">
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-teal-500" />
                              {lead.location}
                            </span>
                            <span className="flex items-center gap-1">
                              <DollarSign className="w-3.5 h-3.5 text-amber-500" />
                              KSEB Bill: <strong className="text-slate-200">{lead.bill}</strong>
                            </span>
                          </div>
                        </div>

                        {/* Status Select & Date */}
                        <div className="flex items-center gap-2 sm:self-start">
                          <select
                            value={lead.status || 'New'}
                            onChange={(e) => handleStatusChange(lead.id, e.target.value)}
                            className={`text-xs font-black uppercase px-2.5 py-1.5 rounded-lg border focus:outline-none cursor-pointer ${
                              lead.status === 'New'
                                ? 'bg-emerald-950 text-emerald-300 border-emerald-700'
                                : lead.status === 'Site Survey Scheduled'
                                ? 'bg-amber-950 text-amber-300 border-amber-700'
                                : lead.status === 'Quoted'
                                ? 'bg-blue-950 text-blue-300 border-blue-700'
                                : lead.status === 'Installed / Closed'
                                ? 'bg-teal-950 text-teal-300 border-teal-700'
                                : 'bg-slate-800 text-slate-300 border-slate-700'
                            }`}
                          >
                            <option value="New">● New</option>
                            <option value="Site Survey Scheduled">● Site Survey Scheduled</option>
                            <option value="Quoted">● Quoted</option>
                            <option value="Installed / Closed">● Installed / Closed</option>
                            <option value="Lost">● Lost</option>
                          </select>

                          <button
                            onClick={() => handleDeleteLead(lead.id)}
                            className="p-1.5 text-slate-500 hover:text-red-400 rounded-lg hover:bg-slate-800 transition-colors"
                            title="Delete Lead"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Middle Row: Notes / Requirements */}
                      {lead.notes && (
                        <div className="text-xs text-slate-300 bg-slate-900/90 p-2.5 rounded-xl border border-slate-800/80 leading-relaxed">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">
                            Customer Notes:
                          </span>
                          "{lead.notes}"
                        </div>
                      )}

                      {/* Bottom Row: Direct Call & WhatsApp Action Buttons */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                        <span className="text-[11px] text-slate-500">
                          Received: {new Date(lead.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
                        </span>

                        <div className="flex items-center gap-2">
                          <a
                            href={`tel:${lead.phone}`}
                            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-colors flex items-center gap-1.5 border border-slate-700"
                          >
                            <Phone className="w-3.5 h-3.5 text-teal-400" />
                            <span>Call {lead.phone}</span>
                          </a>

                          <a
                            href={whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors flex items-center gap-1.5 shadow-sm"
                          >
                            <MessageCircle className="w-3.5 h-3.5 fill-current" />
                            <span>Chat on WhatsApp</span>
                          </a>
                        </div>
                      </div>

                    </div>
                  );
                })}
              </div>
            )}

          </div>
        )}

        {/* ============================================================= */}
        {/* TAB 2: PROJECTS & INSTALLATION GALLERY CMS */}
        {/* ============================================================= */}
        {activeTab === 'projects' && (
          <div className="space-y-6">
            
            {/* Visibility Toggle Banner */}
            <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-black text-white uppercase tracking-tight">
                    Website Gallery Visibility
                  </h3>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                    showProjects ? 'bg-emerald-950 text-emerald-300 border border-emerald-700' : 'bg-slate-800 text-slate-400'
                  }`}>
                    {showProjects ? 'Currently Visible' : 'Currently Hidden'}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1 max-w-xl">
                  {showProjects
                    ? 'The "Our Projects & Installations" gallery is live on your public homepage.'
                    : 'Projects are currently hidden on the website so your startup appears clean until real installation photos are added.'}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={handleToggleProjects}
                  className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 ${
                    showProjects
                      ? 'bg-amber-600 hover:bg-amber-500 text-white'
                      : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                  }`}
                >
                  {showProjects ? 'Hide From Website' : 'Publish Gallery to Website'}
                </button>

                <button
                  onClick={() => setIsAddProjectModalOpen(true)}
                  className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Project</span>
                </button>
              </div>
            </div>

            {/* Project Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {projectsList.map((proj) => (
                <div
                  key={proj.id}
                  className="bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 hover:border-slate-700 transition-all flex flex-col justify-between"
                >
                  <div className="relative aspect-[4/3] w-full bg-slate-900 overflow-hidden">
                    <img
                      src={proj.src}
                      alt={proj.alt || proj.title}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-2.5 left-2.5 bg-slate-950/85 text-teal-300 text-[10px] font-black uppercase px-2 py-0.5 rounded shadow">
                      {proj.systemType}
                    </span>
                  </div>

                  <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-1 text-[11px] text-slate-400 mb-1">
                        <MapPin className="w-3.5 h-3.5 text-teal-400" />
                        <span>{proj.location}</span>
                      </div>
                      <h4 className="text-sm font-bold text-white leading-snug">
                        {proj.title}
                      </h4>
                    </div>

                    <div className="pt-2 border-t border-slate-850 flex justify-end">
                      <button
                        onClick={() => handleDeleteProject(proj.id)}
                        className="text-xs text-red-400 hover:text-red-300 transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

          </div>
        )}

        {/* ============================================================= */}
        {/* TAB 3: CUSTOMER REVIEWS CMS */}
        {/* ============================================================= */}
        {activeTab === 'testimonials' && (
          <div className="space-y-6">
            
            {/* Visibility Toggle Banner */}
            <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-black text-white uppercase tracking-tight">
                    Customer Reviews Visibility
                  </h3>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                    showTestimonials ? 'bg-emerald-950 text-emerald-300 border border-emerald-700' : 'bg-slate-800 text-slate-400'
                  }`}>
                    {showTestimonials ? 'Currently Visible' : 'Currently Hidden'}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1 max-w-xl">
                  {showTestimonials
                    ? 'Customer testimonials are visible on the public website.'
                    : 'Customer reviews are currently hidden so you only show verified client testimonials when ready.'}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={handleToggleTestimonials}
                  className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 ${
                    showTestimonials
                      ? 'bg-amber-600 hover:bg-amber-500 text-white'
                      : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                  }`}
                >
                  {showTestimonials ? 'Hide Reviews From Site' : 'Publish Reviews to Site'}
                </button>

                <button
                  onClick={() => setIsAddReviewModalOpen(true)}
                  className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Review</span>
                </button>
              </div>
            </div>

            {/* Testimonials List */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {testimonialsList.map((t, idx) => (
                <div
                  key={idx}
                  className="bg-slate-950 rounded-2xl p-5 border border-slate-800 flex flex-col justify-between space-y-3"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-1 text-amber-400">
                        {[...Array(t.rating || 5)].map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                        ))}
                      </div>
                      <span className="text-[10px] font-bold bg-teal-950 text-teal-300 px-2 py-0.5 rounded border border-teal-800">
                        {t.savings}
                      </span>
                    </div>

                    <p className="text-xs text-slate-300 italic leading-relaxed">
                      "{t.text}"
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-850 flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-white">{t.name}</h4>
                      <p className="text-[10px] text-slate-400">{t.location} • {t.system}</p>
                    </div>

                    <button
                      onClick={() => handleDeleteReview(t.name)}
                      className="text-slate-500 hover:text-red-400 p-1 transition-colors"
                      title="Delete review"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

          </div>
        )}

        {/* ============================================================= */}
        {/* TAB 4: COMPANY SETTINGS & PASSWORD */}
        {/* ============================================================= */}
        {activeTab === 'settings' && (
          <div className="max-w-3xl mx-auto space-y-6">
            
            {settingsSavedToast && (
              <div className="p-4 rounded-2xl bg-emerald-950/80 border border-emerald-500/40 text-emerald-200 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Settings saved successfully! Website reflects the changes.</span>
              </div>
            )}

            <form onSubmit={handleSaveSettings} className="bg-slate-950 p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-6">
              
              <div>
                <h3 className="text-base font-black text-white uppercase tracking-tight">
                  Company Contact Information
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Changes updated here will immediately display on your header, footer, and contact sections.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                    Primary Phone (WhatsApp)
                  </label>
                  <input
                    type="text"
                    value={settings.phone1 || ''}
                    onChange={(e) => setSettings({ ...settings, phone1: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                    Secondary Phone
                  </label>
                  <input
                    type="text"
                    value={settings.phone2 || ''}
                    onChange={(e) => setSettings({ ...settings, phone2: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                    Official Email
                  </label>
                  <input
                    type="email"
                    value={settings.email || ''}
                    onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                    GSTIN
                  </label>
                  <input
                    type="text"
                    value={settings.gstin || ''}
                    onChange={(e) => setSettings({ ...settings, gstin: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:ring-1 focus:ring-teal-500 font-mono"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                    Office Address
                  </label>
                  <input
                    type="text"
                    value={settings.address || ''}
                    onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                </div>
              </div>

              {/* Social Media Links */}
              <div className="pt-4 border-t border-slate-800">
                <h4 className="text-xs font-bold text-slate-300 uppercase mb-3">
                  Social Media Links
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 mb-1">
                      Facebook URL
                    </label>
                    <input
                      type="text"
                      value={settings.social?.facebook || ''}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          social: { ...settings.social, facebook: e.target.value },
                        })
                      }
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:ring-1 focus:ring-teal-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 mb-1">
                      Instagram URL
                    </label>
                    <input
                      type="text"
                      value={settings.social?.instagram || ''}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          social: { ...settings.social, instagram: e.target.value },
                        })
                      }
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:ring-1 focus:ring-teal-500"
                    />
                  </div>
                </div>
              </div>

              {/* Change Password */}
              <div className="pt-4 border-t border-slate-800">
                <h4 className="text-xs font-bold text-slate-300 uppercase mb-2">
                  Change Admin Password / PIN
                </h4>
                <div className="max-w-sm">
                  <input
                    type="password"
                    placeholder="Enter new password (optional)"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:ring-1 focus:ring-teal-500 placeholder-slate-500"
                  />
                  <span className="text-[10px] text-slate-400 mt-1 block">
                    Leave blank to keep your current password.
                  </span>
                </div>
              </div>

              {/* Submit */}
              <div className="pt-2">
                <button
                  type="submit"
                  className="px-6 py-3 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-black text-xs uppercase tracking-wider shadow-lg transition-all cursor-pointer"
                >
                  Save Changes
                </button>
              </div>

            </form>

          </div>
        )}

      </main>

      {/* ============================================================= */}
      {/* MODAL 1: ADD MANUAL PHONE LEAD */}
      {/* ============================================================= */}
      {isAddLeadModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-4 animate-fadeIn">
            <h3 className="text-base font-black text-white">
              Log Direct Phone Inquiry
            </h3>

            <form onSubmit={handleAddManualLead} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                  Customer Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh Kumar"
                  value={newLeadForm.name}
                  onChange={(e) => setNewLeadForm({ ...newLeadForm, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  placeholder="e.g. 99471XXXXX"
                  value={newLeadForm.phone}
                  onChange={(e) => setNewLeadForm({ ...newLeadForm, phone: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                  Location in Kannur
                </label>
                <input
                  type="text"
                  placeholder="e.g. Mayyil, Taliparamba"
                  value={newLeadForm.location}
                  onChange={(e) => setNewLeadForm({ ...newLeadForm, location: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                  Solar Preference
                </label>
                <select
                  value={newLeadForm.system}
                  onChange={(e) => setNewLeadForm({ ...newLeadForm, system: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:ring-1 focus:ring-teal-500"
                >
                  <option value="3 kW System (Max ₹78,000 Subsidy)">3 kW System (Max ₹78,000 Subsidy)</option>
                  <option value="2 kW System (₹60,000 Subsidy)">2 kW System (₹60,000 Subsidy)</option>
                  <option value="5 kW to 10 kW Residential Plant">5 kW to 10 kW Residential Plant</option>
                  <option value="Hybrid Solar System (With Battery)">Hybrid Solar System (With Battery)</option>
                  <option value="Commercial Rooftop">Commercial Rooftop</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                  Notes
                </label>
                <textarea
                  rows="2"
                  placeholder="e.g. Called inquiring about Canara Bank solar loan."
                  value={newLeadForm.notes}
                  onChange={(e) => setNewLeadForm({ ...newLeadForm, notes: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:ring-1 focus:ring-teal-500 resize-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddLeadModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs"
                >
                  Save Lead
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================= */}
      {/* MODAL 2: ADD NEW PROJECT */}
      {/* ============================================================= */}
      {isAddProjectModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-4 animate-fadeIn">
            <h3 className="text-base font-black text-white">
              Add Completed Installation
            </h3>

            <form onSubmit={handleAddProject} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                  Project Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 3 kW Residential Rooftop Plant"
                  value={newProjectForm.title}
                  onChange={(e) => setNewProjectForm({ ...newProjectForm, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                  Location in Kannur *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Taliparamba, Kannur"
                  value={newProjectForm.location}
                  onChange={(e) => setNewProjectForm({ ...newProjectForm, location: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                  System Type
                </label>
                <select
                  value={newProjectForm.systemType}
                  onChange={(e) => setNewProjectForm({ ...newProjectForm, systemType: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:ring-1 focus:ring-teal-500"
                >
                  <option value="3 kW On-Grid System">3 kW On-Grid System</option>
                  <option value="2 kW On-Grid System">2 kW On-Grid System</option>
                  <option value="5 kW Hybrid System">5 kW Hybrid System</option>
                  <option value="10 kW Commercial Plant">10 kW Commercial Plant</option>
                  <option value="Off-Grid Power Plant">Off-Grid Power Plant</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                  Upload Site Photo
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageFileChange}
                  className="w-full text-xs text-slate-400 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-slate-800 file:text-slate-200 hover:file:bg-slate-700"
                />
                {newProjectForm.imagePreview && (
                  <div className="mt-2 aspect-[4/3] rounded-xl overflow-hidden border border-slate-700 bg-slate-950">
                    <img
                      src={newProjectForm.imagePreview}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddProjectModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs"
                >
                  Save Installation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================= */}
      {/* MODAL 3: ADD CUSTOMER REVIEW */}
      {/* ============================================================= */}
      {isAddReviewModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-4 animate-fadeIn">
            <h3 className="text-base font-black text-white">
              Add Verified Customer Review
            </h3>

            <form onSubmit={handleAddReview} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                  Customer Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dr. K. Jayarajan"
                  value={newReviewForm.name}
                  onChange={(e) => setNewReviewForm({ ...newReviewForm, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                    Location
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Mayyil, Kannur"
                    value={newReviewForm.location}
                    onChange={(e) => setNewReviewForm({ ...newReviewForm, location: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                    Star Rating (1-5)
                  </label>
                  <select
                    value={newReviewForm.rating}
                    onChange={(e) => setNewReviewForm({ ...newReviewForm, rating: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:ring-1 focus:ring-teal-500"
                  >
                    <option value="5">⭐⭐⭐⭐⭐ 5 Stars</option>
                    <option value="4">⭐⭐⭐⭐ 4 Stars</option>
                    <option value="3">⭐⭐⭐ 3 Stars</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                  System Installed
                </label>
                <input
                  type="text"
                  placeholder="e.g. 3 kW On-Grid System"
                  value={newReviewForm.system}
                  onChange={(e) => setNewReviewForm({ ...newReviewForm, system: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                  Customer Review Text *
                </label>
                <textarea
                  rows="3"
                  required
                  placeholder="e.g. Horizon Solar installed our 3kW system in 2 days. My KSEB bill dropped from ₹4,200 to ₹140!"
                  value={newReviewForm.text}
                  onChange={(e) => setNewReviewForm({ ...newReviewForm, text: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:ring-1 focus:ring-teal-500 resize-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddReviewModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs"
                >
                  Publish Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
