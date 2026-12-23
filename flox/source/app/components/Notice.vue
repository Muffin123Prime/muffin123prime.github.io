<template>
  <div class="notices" role="status">
    <div class="notice" v-for="(text, index) in notices" :key="index">
      <span>{{ text }}</span>
      <button :aria-label="lang('close')" @click="notices.splice(index, 1)">&times;</button>
    </div>
  </div>
</template>

<script>
  import MiscHelper from '../helpers/misc';

  export default {
    mixins: [MiscHelper],

    data() {
      return {
        notices: []
      }
    },

    created() {
      window.addEventListener('flox-notice', ({ detail }) => {
        // Messages with the same label (e.g. a progress) replace each other.
        const label = detail.split(':')[0];
        const refresh = [this.lang('refresh'), this.lang('refresh done')];

        this.notices = this.notices.filter(text => {
          const other = text.split(':')[0];

          return other !== label && ! (refresh.includes(label) && refresh.includes(other));
        }).concat(detail);
      });
    }
  }
</script>
