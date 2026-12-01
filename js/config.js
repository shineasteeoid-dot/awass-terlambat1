/**
 * SCHOOL SURVIVAL - Global Configuration & Game Constants
 *
 * SECURITY NOTE:
 * Only put your public Supabase Project URL and public `anon` key here.
 * NEVER place a `service_role` key in frontend JavaScript files.
 */
(function (global) {
  'use strict';

  const CONFIG = {
    // Logical canvas resolution (scaled crisply to fit desktop & mobile screens)
    CANVAS_WIDTH: 480,
    CANVAS_HEIGHT: 720,

    // Storage keys
    STORAGE_KEYS: {
      HIGH_SCORE: 'school_survival_high_score_v1',
      USERNAME: 'school_survival_username_v1',
      SOUND_PREFS: 'school_survival_sound_prefs_v1',
      LOCAL_LEADERBOARD: 'school_survival_local_leaderboard_v1',
      CUSTOM_SUPABASE: 'school_survival_supabase_override_v1'
    },

    // Supabase configuration (replace with your project's public URL & anon key)
    SUPABASE: {
      URL: '', // e.g. 'https://your-project-id.supabase.co'
      ANON_KEY: '', // e.g. 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
      TABLE: 'leaderboard',
      TOP_LIMIT: 10
    },

    // Player settings
    PLAYER: {
      WIDTH: 60,
      HEIGHT: 68,
      SPEED: 370, // pixels per second
      GROUND_OFFSET: 52, // distance from bottom of canvas
      HITBOX_INSET_X: 10,
      HITBOX_INSET_Y: 8
    },

    // Core gameplay & balancing rules
    GAMEPLAY: {
      STARTING_LIVES: 3,
      MAX_ACTIVE_ITEMS: 6,
      BASE_FALL_SPEED: 155, // starting px/s
      MAX_FALL_SPEED: 430, // fair upper cap
      SPEED_PER_10_POINTS: 5.5, // gradual speed scaling with score
      BASE_SPAWN_INTERVAL: 1.15, // seconds between spawns at score 0
      MIN_SPAWN_INTERVAL: 0.44, // fastest fair spawn interval
      INTERVAL_REDUCTION_PER_10_POINTS: 0.018,
      MIN_HORIZONTAL_SEPARATION: 46, // prevents overlapping impossible clusters
      INVULN_FLASH_DURATION: 0.45
    },

    // Falling item definitions
    ITEMS: {
      // GOOD ITEMS
      pencil: {
        id: 'pencil',
        name: 'Pencil',
        category: 'good',
        points: 5,
        size: 42,
        speedMult: 0.95,
        weight: 34,
        color: '#fbbf24'
      },
      star: {
        id: 'star',
        name: 'Golden Star',
        category: 'good',
        points: 10,
        size: 44,
        speedMult: 1.02,
        weight: 28,
        color: '#f59e0b'
      },
      snack: {
        id: 'snack',
        name: 'Lunch Snack',
        category: 'good',
        points: 15,
        size: 44,
        speedMult: 1.06,
        weight: 20,
        color: '#fb7185'
      },
      report_card: {
        id: 'report_card',
        name: 'A+ Report Card',
        category: 'good',
        points: 20,
        size: 46,
        speedMult: 1.12,
        weight: 14,
        color: '#34d399'
      },

      // BAD ITEMS
      homework: {
        id: 'homework',
        name: 'Homework Book',
        category: 'bad',
        points: 0,
        size: 44,
        speedMult: 1.04,
        weight: 22,
        color: '#8b5cf6'
      },
      late_bell: {
        id: 'late_bell',
        name: 'Late Bell',
        category: 'bad',
        points: 0,
        size: 44,
        speedMult: 1.1,
        weight: 18,
        color: '#ef4444'
      },
      broken_test: {
        id: 'broken_test',
        name: 'Broken Test Paper',
        category: 'bad',
        points: 0,
        size: 44,
        speedMult: 1.0,
        weight: 18,
        color: '#f87171'
      }
    }
  };

  global.SchoolSurvival = global.SchoolSurvival || {};
  global.SchoolSurvival.CONFIG = CONFIG;
})(window);
