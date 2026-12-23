<template>

  <div class="settings-box element-ui-checkbox no-select" v-if=" ! loading">
    <span class="update-check">{{ lang('reminders info') }}</span>

    <div class="setting-box">
      <el-checkbox v-model="daily" @change="updateReminders">{{ lang('daily reminder') }}</el-checkbox>
    </div>
    <div class="setting-box">
      <el-checkbox v-model="weekly" @change="updateReminders">{{ lang('weekly reminder') }}</el-checkbox>
    </div>
  </div>

</template>

<script>
  import { mapState, mapMutations } from 'vuex';
  import MiscHelper from '../../../helpers/misc';

  import http from '../../../backend/http';

  export default {
    mixins: [MiscHelper],

    created() {
      this.fetchOptions();
    },

    data() {
      return {
        daily: false,
        weekly: false,
      }
    },

    computed: {
      ...mapState({
        loading: state => state.loading
      })
    },

    methods: {
      ...mapMutations([ 'SET_LOADING' ]),

      fetchOptions() {
        this.SET_LOADING(true);

        http(`${config.api}/settings`).then(response => {
          const data = response.data;

          this.daily = data.daily;
          this.weekly = data.weekly;

          this.SET_LOADING(false);
        });
      },

      updateReminders() {
        this.SET_LOADING(true);

        const daily = this.daily;
        const weekly = this.weekly;

        http.patch(`${config.api}/settings/reminder-options`, {daily, weekly}).then(() => {
          this.SET_LOADING(false);
        }, error => {
          alert(error.message);
        })
      }
    }
  }
</script>
