import '../resources/sass/app.scss';
import './config';

import Vue from 'vue';
import { mapState, mapActions, mapMutations } from 'vuex'
import VueHotkey from 'v-hotkey';

import Checkbox from 'element-ui/lib/checkbox';

Vue.use(Checkbox);
Vue.use(VueHotkey);

import SiteHeader from './components/Header.vue';
import SiteFooter from './components/Footer.vue';
import Notice from './components/Notice.vue';
import { storage } from './backend/prefs';
import { startup } from './backend/startup';
import Modal from './components/Modal/Index.vue';

import router from './routes';
import store from './store';

const App = new Vue({
  store,
  router,

  created() {
    this.checkForUserColorScheme();
    this.checkForUserFilter();
    this.checkForUserSortDirection();

    // Close filter dropdown
    document.body.onclick = event => {
      const target = event.target;

      if(target !== document.querySelector('.current-filter') && this.showFilters) {
        this.SET_SHOW_FILTERS(false);
      }
    }
  },

  computed: {
    ...mapState({
      colorScheme: state => state.colorScheme,
      filters: state => state.filters,
      showFilters: state => state.showFilters
    })
  },

  components: {
    SiteHeader, SiteFooter, Notice, Modal
  },

  methods: {
    ...mapActions([ 'setColorScheme' ]),
    ...mapMutations([ 'SET_USER_FILTER', 'SET_SHOW_FILTERS', 'SET_USER_SORT_DIRECTION' ]),

    checkForUserColorScheme() {
      if( ! storage.get('color')) {
        storage.set('color', 'dark');
      }

      this.setColorScheme(storage.get('color'));
    },

    checkForUserFilter() {
      let filter = storage.get('filter');

      if( ! filter || ! this.filters.includes(filter)) {
        storage.set('filter', this.filters[0]);
      }

      this.SET_USER_FILTER(storage.get('filter'));
    },

    checkForUserSortDirection() {
      if( ! storage.get('sort-direction')) {
        storage.set('sort-direction', 'desc');
      }

      this.SET_USER_SORT_DIRECTION(storage.get('sort-direction'));
    }
  }
});

App.$mount('#app');

startup();
