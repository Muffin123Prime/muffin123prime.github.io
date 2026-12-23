<template>
  <form class="login-form access-form" @submit.prevent="save()">
    <label for="tmdb-key">{{ lang('tmdb key') }}</label>
    <input id="tmdb-key" type="text" v-model="tmdbKey" autocomplete="off" autocapitalize="off" spellcheck="false" required>
    <p>{{ lang('tmdb info') }} <a href="https://www.themoviedb.org/settings/api" target="_blank" rel="noopener">{{ lang('get tmdb key') }}</a></p>

    <label for="omdb-key">{{ lang('omdb key') }}</label>
    <input id="omdb-key" type="text" v-model="omdbKey" autocomplete="off" autocapitalize="off" spellcheck="false">
    <p>{{ lang('omdb info') }} <a href="https://www.omdbapi.com/apikey.aspx" target="_blank" rel="noopener">omdbapi.com</a></p>

    <label for="language">{{ lang('language') }}</label>
    <select id="language" v-model="language">
      <option v-for="(entry, code) in languages" :key="code" :value="code">{{ entry.name }}</option>
    </select>

    <p>{{ lang('key info') }}</p>
    <span class="login-error"><span v-if="error">{{ error }}</span></span>
    <input type="submit" :disabled="checking" :value="checking ? lang('checking') : lang(button)">
  </form>
</template>

<script>
  import prefs, { LANGUAGES } from '../backend/prefs';
  import { request } from '../backend/tmdb';
  import MiscHelper from '../helpers/misc';

  export default {
    mixins: [MiscHelper],

    props: ['button'],

    data() {
      return {
        languages: LANGUAGES,
        tmdbKey: prefs.tmdbKey,
        omdbKey: prefs.omdbKey,
        language: prefs.language,
        checking: false,
        error: ''
      }
    },

    methods: {
      save() {
        const key = this.tmdbKey.trim();

        this.error = '';
        this.checking = true;

        request('/configuration', {}, key).then(() => {
          prefs.tmdbKey = key;
          prefs.omdbKey = this.omdbKey;
          prefs.language = this.language;

          // Start fresh, so every text uses the chosen language.
          window.location.hash = '#/trending';
          window.location.reload();
        }, error => {
          this.checking = false;
          this.error = error.message;
        });
      }
    }
  }
</script>
