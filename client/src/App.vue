<template>
  <div id="app">
    <el-container v-if="isLoggedIn">
      <el-header>
        <div class="header-content">
          <span class="logo">AWSomeShop</span>
          <div class="header-right">
            <points-badge v-if="!isAdmin" />
            <language-switch />
            <el-button type="text" @click="handleLogout">{{ $t('nav.logout') }}</el-button>
          </div>
        </div>
      </el-header>
      <el-main>
        <router-view />
      </el-main>
    </el-container>
    <router-view v-else />
  </div>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'
import PointsBadge from './components/PointsBadge.vue'
import LanguageSwitch from './components/LanguageSwitch.vue'

export default {
  name: 'App',
  components: { PointsBadge, LanguageSwitch },
  computed: {
    ...mapGetters('auth', ['isLoggedIn', 'isAdmin']),
  },
  methods: {
    ...mapActions('auth', ['logout']),
    async handleLogout() {
      await this.logout()
      this.$router.push('/login')
    },
  },
}
</script>

<style>
.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 100%;
}
.logo {
  font-size: 20px;
  font-weight: bold;
  color: #409eff;
}
.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}
</style>
