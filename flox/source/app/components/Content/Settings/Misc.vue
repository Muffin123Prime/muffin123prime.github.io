<template>

  <div class="settings-box">
    <div class="version-wrap">
      <span class="current-version">{{ lang('current version') }} <span>2.1.0 (Web)</span></span>
      <span class="update-check">{{ lang('based on') }} <a href="https://github.com/devfake/flox" target="_blank">devfake/flox</a> (<a href="./LICENSE.md" target="_blank">MIT</a>)</span>
      <span class="update-check">{{ lang('storage info') }}</span>
    </div>
  </div>

</template>

<script>
  import MiscHelper from '../../../helpers/misc';

  export default {
    mixins: [MiscHelper]
  }
</script>
