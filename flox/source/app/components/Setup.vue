<template>
  <main class="setup">
    <span class="top-bar"></span>
    <div class="login-wrap">
      <img src="./assets/img/logo-login.png" class="logo-login" alt="Flox" width="108" height="32">
      <h1>{{ lang('setup title') }}</h1>
      <p>{{ lang('setup text') }}</p>
      <access-form button="start button"></access-form>
    </div>
  </main>
</template>

<script>
  import { mapActions } from 'vuex';
  import AccessForm from './AccessForm.vue';
  import MiscHelper from '../helpers/misc';

  export default {
    mixins: [MiscHelper],

    created() {
      this.setPageTitle(this.lang('setup title'));
    },

    methods: {
      ...mapActions([ 'setPageTitle' ])
    },

    components: {
      AccessForm
    }
  }
</script>
