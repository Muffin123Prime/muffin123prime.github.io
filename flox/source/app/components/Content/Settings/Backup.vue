<template>

  <div class="settings-box" v-if=" ! loading">
    <button @click="exportMovies()" class="setting-btn">{{ lang('export button') }}</button>
    <span class="import-info">{{ lang('backup hint') }}</span>

    <form class="login-form" @submit.prevent="importMovies()">
      <span class="import-info">{{ lang('or divider') }}</span>
      <input type="file" accept=".json,application/json" @change="upload" class="file-btn" required>
      <span class="userdata-changed"><span v-if="uploadSuccess">{{ lang('success import') }}</span></span>
      <input type="submit" :value="lang('import button')">
    </form>
  </div>

</template>

<script>
  import { mapState, mapMutations } from 'vuex';
  import MiscHelper from '../../../helpers/misc';

  import http from '../../../backend/http';

  export default {
    mixins: [MiscHelper],

    data() {
      return {
        uploadSuccess: false,
        uploadedFile: null
      }
    },

    computed: {
      ...mapState({
        loading: state => state.loading
      })
    },

    methods: {
      ...mapMutations([ 'SET_LOADING' ]),

      upload(event) {
        this.uploadedFile = event.target.files[0];
      },

      exportMovies() {
        http(`${config.api}/export`).then(response => {
          const link = document.createElement('a');

          link.href = URL.createObjectURL(new Blob([JSON.stringify(response.data)], { type: 'application/json' }));
          link.download = `flox--${new Date().toISOString().slice(0, 10)}.json`;
          link.click();

          setTimeout(() => URL.revokeObjectURL(link.href), 10000);
        }, error => alert(error.message));
      },

      importMovies() {
        if(this.uploadedFile) {
          const confirm = window.confirm(this.lang('import warn'));

          if(confirm) {
            this.SET_LOADING(true);

            this.uploadedFile.text().then(content => http.post(`${config.api}/import`, content)).then(() => {
              this.SET_LOADING(false);
              this.uploadSuccess = true;
            }, error => {
              this.SET_LOADING(false);
              alert(error.message);
            });
          }
        }
      }
    }

  }
</script>
