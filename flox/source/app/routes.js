import Vue from 'vue';
import Router from 'vue-router';

import prefs from './backend/prefs';
import Setup from './components/Setup.vue';

import Content from './components/Content/Content.vue';
import SearchContent from './components/Content/SearchContent.vue';
import Settings from './components/Content/Settings/Index.vue';
import TMDBContent from './components/Content/TMDBContent.vue';
import Subpage from './components/Content/Subpage.vue';
import Calendar from './components/Content/Calendar.vue';

Vue.use(Router);

const router = new Router({
  // Hash urls also work after a reload on static hosting.
  mode: 'hash',
  routes: [
    { path: '/', component: Content, name: 'home' },

    // todo: use props for media type
    { path: '/movies', component: Content, name: 'movie' },
    { path: '/tv', component: Content, name: 'tv' },
    { path: '/watchlist/:type?', component: Content, name: 'watchlist' },
    
    { path: '/movies/:tmdbId/:slug?', component: Subpage, name: 'subpage-movie', props: {mediaType: 'movie'} },
    { path: '/tv/:tmdbId/:slug?', component: Subpage, name: 'subpage-tv', props: {mediaType: 'tv'} },

    { path: '/search', component: SearchContent, name: 'search' },
    { path: '/settings', component: Settings, name: 'settings' },
    { path: '/suggestions', component: TMDBContent, name: 'suggestions' },
    { path: '/trending', component: TMDBContent, name: 'trending' },
    { path: '/upcoming', component: TMDBContent, name: 'upcoming' },
    { path: '/now-playing', component: TMDBContent, name: 'now-playing' },
    { path: '/genre/:genre', component: TMDBContent, name: 'genre' },
    { path: '/calendar', component: Calendar, name: 'calendar' },

    { path: '/setup', component: Setup, name: 'setup' },

    { path: '*', redirect: '/' }
  ]
});

// Nothing works without a TMDb key. Only the settings (e.g. import of a backup) are always available.
router.beforeEach((to, from, next) => {
  if( ! prefs.tmdbKey && ! ['setup', 'settings'].includes(to.name)) {
    return next('/setup');
  }

  next();
});

export default router;
