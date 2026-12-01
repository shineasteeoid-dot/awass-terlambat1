/**
 * SCHOOL SURVIVAL - Supabase Online Leaderboard & Local Fallback
 *
 * Uses Supabase public `anon` key + RLS policies (never `service_role`).
 * Gracefully falls back to localStorage when offline or unconfigured.
 */
(function (global) {
  'use strict';

  const { CONFIG } = global.SchoolSurvival;
  const { STORAGE_KEYS, SUPABASE } = CONFIG;

  class LeaderboardService {
    constructor() {
      this.client = null;
      this._envConfig = { url: '', anonKey: '' };
      this._envLoaded = false;
      this._envPromise = null;
      this._initClient();
      this.ensureEnvConfig();
    }

    /**
     * Loads public Supabase config from Vercel /api/config if deployed with env vars.
     */
    async ensureEnvConfig() {
      if (this._envLoaded) return;
      if (this._envPromise) return this._envPromise;

      const hasStaticOrOverride = this._hasDirectCredentials();
      if (hasStaticOrOverride || !/^https?:$/i.test(global.location?.protocol || '')) {
        this._envLoaded = true;
        return;
      }

      this._envPromise = fetch('/api/config', { headers: { Accept: 'application/json' } })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data && typeof data.url === 'string' && typeof data.anonKey === 'string') {
            this._envConfig = {
              url: data.url.trim().replace(/\/+$/, ''),
              anonKey: data.anonKey.trim()
            };
            this._initClient();
          }
        })
        .catch(() => {
          // Ignore when running on pure static hosts without /api/config
        })
        .finally(() => {
          this._envLoaded = true;
        });

      return this._envPromise;
    }

    _hasDirectCredentials() {
      let url = (SUPABASE.URL || '').trim();
      let anonKey = (SUPABASE.ANON_KEY || '').trim();
      if (url && anonKey) return true;
      try {
        const overrideRaw = localStorage.getItem(STORAGE_KEYS.CUSTOM_SUPABASE);
        if (overrideRaw) {
          const override = JSON.parse(overrideRaw);
          return Boolean((override.url || '').trim() && (override.anonKey || '').trim());
        }
      } catch (_) {}
      return false;
    }

    /**
     * Reads credentials from config.js, browser override, or Vercel /api/config.
     */
    getCredentials() {
      let url = (SUPABASE.URL || '').trim();
      let anonKey = (SUPABASE.ANON_KEY || '').trim();

      if (!url || !anonKey) {
        try {
          const overrideRaw = localStorage.getItem(STORAGE_KEYS.CUSTOM_SUPABASE);
          if (overrideRaw) {
            const override = JSON.parse(overrideRaw);
            url = (override.url || '').trim();
            anonKey = (override.anonKey || '').trim();
          }
        } catch (_) {
          // Ignore malformed override
        }
      }

      if ((!url || !anonKey) && this._envConfig.url && this._envConfig.anonKey) {
        url = this._envConfig.url;
        anonKey = this._envConfig.anonKey;
      }
      return { url, anonKey };
    }

    isConfigured() {
      const { url, anonKey } = this.getCredentials();
      return Boolean(url && anonKey && /^https?:\/\//i.test(url));
    }

    setCustomCredentials(url, anonKey) {
      const cleanUrl = (url || '').trim().replace(/\/+$/, '');
      const cleanKey = (anonKey || '').trim();
      try {
        if (!cleanUrl && !cleanKey) {
          localStorage.removeItem(STORAGE_KEYS.CUSTOM_SUPABASE);
        } else {
          localStorage.setItem(
            STORAGE_KEYS.CUSTOM_SUPABASE,
            JSON.stringify({ url: cleanUrl, anonKey: cleanKey })
          );
        }
      } catch (_) {
        // Ignore storage error
      }
      this.client = null;
      this._initClient();
    }

    _initClient() {
      if (!this.isConfigured()) return;
      const { url, anonKey } = this.getCredentials();
      if (global.supabase && typeof global.supabase.createClient === 'function') {
        try {
          this.client = global.supabase.createClient(url, anonKey, {
            auth: { persistSession: false, autoRefreshToken: false }
          });
        } catch (_) {
          this.client = null;
        }
      }
    }

    sanitizeUsername(name) {
      const cleaned = String(name || '')
        .trim()
        .replace(/\s+/g, ' ')
        .slice(0, 20);
      return cleaned || 'Student';
    }

    /**
     * Submit a finished game score. Always stores locally and pushes to Supabase if configured.
     */
    async submitScore(rawUsername, rawScore) {
      const username = this.sanitizeUsername(rawUsername);
      const score = Math.max(0, Math.floor(Number(rawScore) || 0));
      const nowIso = new Date().toISOString();

      this._saveLocalEntry({ username, score, created_at: nowIso });

      await this.ensureEnvConfig();

      if (!this.isConfigured()) {
        return {
          ok: false,
          mode: 'local',
          message: 'Saved locally. Add Supabase URL & Anon Key to sync online.'
        };
      }

      try {
        if (this.client) {
          const { error } = await this.client
            .from(SUPABASE.TABLE)
            .insert([{ username, score }]);
          if (error) throw error;
        } else {
          // Direct Supabase PostgREST fallback (works even if CDN script is blocked)
          const { url, anonKey } = this.getCredentials();
          const res = await fetch(`${url}/rest/v1/${SUPABASE.TABLE}`, {
            method: 'POST',
            headers: {
              apikey: anonKey,
              Authorization: `Bearer ${anonKey}`,
              'Content-Type': 'application/json',
              Prefer: 'return=minimal'
            },
            body: JSON.stringify({ username, score })
          });
          if (!res.ok) {
            throw new Error(`HTTP ${res.status}`);
          }
        }

        return {
          ok: true,
          mode: 'online',
          message: 'Score submitted to Online Leaderboard!'
        };
      } catch (err) {
        return {
          ok: false,
          mode: 'offline',
          message: `Offline fallback: saved locally (${err.message || 'connection error'}).`
        };
      }
    }

    /**
     * Fetch Top 10 highest scores sorted descending.
     */
    async fetchTopScores() {
      await this.ensureEnvConfig();

      if (!this.isConfigured()) {
        return {
          mode: 'local',
          entries: this._getLocalEntries(),
          error: null,
          notice: 'Showing local scores. Configure Supabase to view the global Top 10.'
        };
      }

      try {
        let rows = [];
        if (this.client) {
          const { data, error } = await this.client
            .from(SUPABASE.TABLE)
            .select('id, username, score, created_at')
            .order('score', { ascending: false })
            .order('created_at', { ascending: true })
            .limit(SUPABASE.TOP_LIMIT);
          if (error) throw error;
          rows = data || [];
        } else {
          const { url, anonKey } = this.getCredentials();
          const endpoint =
            `${url}/rest/v1/${SUPABASE.TABLE}` +
            `?select=id,username,score,created_at` +
            `&order=score.desc,created_at.asc&limit=${SUPABASE.TOP_LIMIT}`;
          const res = await fetch(endpoint, {
            headers: {
              apikey: anonKey,
              Authorization: `Bearer ${anonKey}`
            }
          });
          if (!res.ok) {
            throw new Error(`HTTP ${res.status}`);
          }
          rows = await res.json();
        }

        return {
          mode: 'online',
          entries: rows,
          error: null,
          notice: null
        };
      } catch (err) {
        return {
          mode: 'offline',
          entries: this._getLocalEntries(),
          error: `Could not reach Supabase (${err.message || 'network error'}). Showing local scores instead.`,
          notice: null
        };
      }
    }

    _getLocalEntries() {
      try {
        const raw = localStorage.getItem(STORAGE_KEYS.LOCAL_LEADERBOARD);
        const parsed = raw ? JSON.parse(raw) : [];
        if (!Array.isArray(parsed)) return [];
        return parsed
          .sort((a, b) => b.score - a.score || new Date(a.created_at) - new Date(b.created_at))
          .slice(0, SUPABASE.TOP_LIMIT);
      } catch (_) {
        return [];
      }
    }

    _saveLocalEntry(entry) {
      try {
        const existing = this._getLocalEntries();
        existing.push(entry);
        const top = existing
          .sort((a, b) => b.score - a.score || new Date(a.created_at) - new Date(b.created_at))
          .slice(0, 25);
        localStorage.setItem(STORAGE_KEYS.LOCAL_LEADERBOARD, JSON.stringify(top));
      } catch (_) {
        // Ignore storage error
      }
    }
  }

  global.SchoolSurvival = global.SchoolSurvival || {};
  global.SchoolSurvival.LeaderboardService = LeaderboardService;
})(window);
