<template>
  <main>
    <div class="wrap-content" v-if=" ! loading">
      <Item v-for="(item, index) in floxItems"
            :item="item"
            :key="index"
            :genre="true"
            :date="true"
      ></Item>
      <Item v-for="(item, index) in tmdbItems"
            :item="item"
            :key="index"
            :genre="true"
            :date="true"
      ></Item>

      <span class="nothing-found" v-if=" ! floxItems.length && ! tmdbItems.length">{{ lang('nothing found') }}</span>
    </div>

    <span class="loader fullsize-loader" v-if="loading"><i></i></span>
  </main>
</template>

<script>
  import Item from './Item.vue';
  import MiscHelper from '../../helpers/misc';

  import http from '../../backend/http';
  import { notify } from '../../backend/error';

  import { mapState, mapMutations, mapActions } from 'vuex'

  export default {
    mixins: [MiscHelper],

    created() {
      this.initSearch();
    },

    data() {
      return {
        floxItems: [],
        tmdbItems: []
      }
    },

    computed: {
      ...mapState({
        searchTitle: state => state.searchTitle,
        loading: state => state.loading
      })
    },

    methods: {
      ...mapMutations([ 'SET_SEARCH_TITLE', 'SET_LOADING' ]),
      ...mapActions([ 'setPageTitle' ]),

      initSearch() {
        this.SET_SEARCH_TITLE(this.$route.query.q);
        this.SET_LOADING(true);
        this.setPageTitle(this.lang('search for') + ' ' + this.$route.query.q);
        this.tmdbItems = [];
        this.searchFlox().then(this.searchTMDB).then(() => {
          setTimeout(() => {
            this.SET_LOADING(false);
          }, 500);
        });
      },

      searchFlox() {
        return http(`${config.api}/search-items?q=${encodeURIComponent(this.searchTitle)}`).then(value => {
          this.floxItems = value.data;
        }, error => {
          console.log(error);
        });
      },

      async searchTMDB() {
        if(config.auth) {
          await http(`${config.api}/search-tmdb?q=${encodeURIComponent(this.searchTitle)}`).then(value => {
            const key = item => `${item.media_type}-${item.tmdb_id}`;
            const floxItems = this.floxItems.map(key);
            this.tmdbItems = value.data.filter(item => ! floxItems.includes(key(item)));
          }).catch(error => {
            notify(error.message);
          });
        }
      }
    },

    components: {
      Item
    },

    watch: {
      $route() {
        this.scrollToTop();
        this.initSearch();
      }
    }
  }
</script>